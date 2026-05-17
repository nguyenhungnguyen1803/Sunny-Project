"""
Sunny AI Service - Recommendation Engine
Gợi ý sản phẩm sử dụng Collaborative Filtering (User-Based)
Dựa trên:
  - Lịch sử đơn hàng (order_items)
  - Đánh giá sản phẩm (reviews)
"""

import logging
import pickle
import os
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from sqlalchemy import text

logger = logging.getLogger(__name__)


class RecommendationService:
    """
    User-Based Collaborative Filtering Recommendation Engine.

    Workflow:
      1. Load dữ liệu từ DB (orders + reviews)
      2. Xây dựng User-Item matrix
      3. Tính Cosine Similarity giữa các users
      4. Gợi ý sản phẩm chưa mua của những users tương tự
    """

    MODEL_PATH = Path("./models/recommendation_model.pkl")

    def __init__(self):
        self.user_item_matrix: Optional[pd.DataFrame] = None
        self.similarity_matrix: Optional[np.ndarray] = None
        self.product_info: Optional[pd.DataFrame] = None
        self.is_trained = False

    # ─────────────────────────────────────────────
    # DATA LOADING
    # ─────────────────────────────────────────────

    def _load_data(self, db: Session) -> tuple[pd.DataFrame, pd.DataFrame]:
        """
        Lấy dữ liệu tương tác user-product từ 2 nguồn:
        - Orders (implicit feedback, weight = quantity)
        - Reviews (explicit feedback, weight = rating)
        """
        # 1) Interaction data từ order_items (đã mua → score mặc định 3)
        order_query = text("""
            SELECT
                o.user_id,
                oi.product_id,
                SUM(oi.quantity)          AS buy_count
            FROM orders o
            JOIN order_items oi ON o.id = oi.order_id
            WHERE o.status NOT IN ('CANCELLED', 'RETURNED')
              AND oi.product_id IS NOT NULL
            GROUP BY o.user_id, oi.product_id
        """)
        orders_df = pd.read_sql(order_query, db.bind)

        # 2) Review data (explicit rating)
        review_query = text("""
            SELECT
                user_id,
                product_id,
                AVG(rating) AS avg_rating
            FROM reviews
            GROUP BY user_id, product_id
        """)
        reviews_df = pd.read_sql(review_query, db.bind)

        # 3) Thông tin sản phẩm (dùng để trả về kết quả)
        product_query = text("""
            SELECT
                p.id          AS product_id,
                p.name,
                p.slug,
                p.price,
                p.sale_price,
                p.is_active,
                (SELECT pi.image_url
                 FROM product_images pi
                 WHERE pi.product_id = p.id AND pi.is_primary = TRUE
                 LIMIT 1)     AS image_url
            FROM products p
            WHERE p.is_active = TRUE
        """)
        products_df = pd.read_sql(product_query, db.bind)

        return orders_df, reviews_df, products_df

    # ─────────────────────────────────────────────
    # MODEL BUILDING
    # ─────────────────────────────────────────────

    def _build_user_item_matrix(
        self,
        orders_df: pd.DataFrame,
        reviews_df: pd.DataFrame
    ) -> pd.DataFrame:
        """
        Kết hợp implicit (orders) và explicit (reviews) feedback thành
        một ma trận User × Product với score 1-5.
        """
        records = []

        # Implicit từ orders: buy_count → score clamp 1-4
        for _, row in orders_df.iterrows():
            score = min(4, max(1, int(row["buy_count"])))
            records.append({
                "user_id": int(row["user_id"]),
                "product_id": int(row["product_id"]),
                "score": float(score)
            })

        # Explicit từ reviews: avg_rating (1-5) override nếu cao hơn
        for _, row in reviews_df.iterrows():
            records.append({
                "user_id": int(row["user_id"]),
                "product_id": int(row["product_id"]),
                "score": float(row["avg_rating"])
            })

        if not records:
            return pd.DataFrame()

        interactions = pd.DataFrame(records)

        # Nếu cùng user-product có cả order lẫn review, lấy max score
        interactions = (
            interactions.groupby(["user_id", "product_id"])["score"]
            .max()
            .reset_index()
        )

        # Pivot thành ma trận User × Product, fill NaN = 0
        matrix = interactions.pivot_table(
            index="user_id",
            columns="product_id",
            values="score",
            aggfunc="max",
            fill_value=0
        )
        return matrix

    def train(self, db: Session) -> dict:
        """
        Train / re-train recommendation model rồi lưu vào disk.
        Trả về thống kê: số users, số sản phẩm đã training.
        """
        logger.info("🎯 Bắt đầu training Recommendation Model...")

        orders_df, reviews_df, products_df = self._load_data(db)
        self.product_info = products_df

        if orders_df.empty and reviews_df.empty:
            logger.warning("⚠️  Không có dữ liệu tương tác để train.")
            return {"status": "no_data", "users": 0, "products": 0}

        # Xây dựng ma trận
        matrix = self._build_user_item_matrix(orders_df, reviews_df)

        if matrix.empty:
            return {"status": "no_data", "users": 0, "products": 0}

        self.user_item_matrix = matrix

        # Tính cosine similarity giữa các users
        self.similarity_matrix = cosine_similarity(matrix.values)
        self.is_trained = True

        # Lưu model
        self._save_model()

        stats = {
            "status": "success",
            "users": int(matrix.shape[0]),
            "products": int(matrix.shape[1]),
            "total_interactions": int((matrix > 0).sum().sum()),
        }
        logger.info(f"✅ Training hoàn thành: {stats}")
        return stats

    # ─────────────────────────────────────────────
    # INFERENCE
    # ─────────────────────────────────────────────

    def recommend_for_user(
        self,
        user_id: int,
        db: Session,
        top_n: int = 8
    ) -> list[dict]:
        """
        Gợi ý top_n sản phẩm cho user_id.
        - Nếu model chưa train → auto-train.
        - Nếu user chưa có lịch sử → trả về sản phẩm phổ biến (cold start).
        """
        # Auto-train nếu cần
        if not self.is_trained:
            self._try_load_model()
            if not self.is_trained:
                self.train(db)

        if not self.is_trained:
            return self._popular_products(db, top_n)

        # Cập nhật product_info mỗi request (đảm bảo mới nhất)
        if self.product_info is None or self.product_info.empty:
            _, _, self.product_info = self._load_data(db)

        matrix = self.user_item_matrix

        # Cold-start: user chưa có lịch sử
        if user_id not in matrix.index:
            logger.info(f"👤 User {user_id} chưa có lịch sử → trả về popular products")
            return self._popular_products(db, top_n)

        user_idx = matrix.index.get_loc(user_id)
        sim_scores = self.similarity_matrix[user_idx]  # shape: (n_users,)

        # Lấy top-K users tương tự (loại bỏ chính user)
        top_k = 20
        similar_idxs = np.argsort(sim_scores)[::-1][1: top_k + 1]
        similar_users = matrix.index[similar_idxs]
        similar_sims = sim_scores[similar_idxs]

        # Sản phẩm user đã tương tác
        user_interacted = set(matrix.columns[matrix.loc[user_id] > 0])

        # Tổng hợp score cho các sản phẩm chưa tương tác
        product_scores: dict[int, float] = {}
        for sim_user, sim_val in zip(similar_users, similar_sims):
            if sim_val <= 0:
                continue
            sim_user_row = matrix.loc[sim_user]
            for product_id, score in sim_user_row.items():
                if score > 0 and product_id not in user_interacted:
                    product_scores[product_id] = (
                        product_scores.get(product_id, 0) + sim_val * score
                    )

        if not product_scores:
            return self._popular_products(db, top_n)

        # Sắp xếp và lấy top_n
        recommended_ids = sorted(
            product_scores, key=product_scores.get, reverse=True
        )[:top_n]

        return self._enrich_products(recommended_ids, product_scores, db)

    def recommend_similar(
        self,
        product_id: int,
        db: Session,
        top_n: int = 8
    ) -> list[dict]:
        """
        Gợi ý sản phẩm tương tự với product_id (Item-Based).
        Dùng cột của ma trận để tính similarity giữa các products.
        """
        if not self.is_trained:
            self._try_load_model()
            if not self.is_trained:
                self.train(db)

        if not self.is_trained or self.user_item_matrix is None:
            return self._popular_products(db, top_n)

        matrix = self.user_item_matrix

        if product_id not in matrix.columns:
            return self._popular_products(db, top_n)

        # Item-Item similarity (transpose: product là rows)
        item_matrix = matrix.T  # shape: (n_products, n_users)
        item_sim = cosine_similarity(item_matrix.values)
        item_idx = list(matrix.columns).index(product_id)

        sim_scores = item_sim[item_idx]
        similar_idxs = np.argsort(sim_scores)[::-1][1: top_n + 1]
        similar_product_ids = [int(matrix.columns[i]) for i in similar_idxs]

        scores = {pid: float(sim_scores[i]) for i, pid in zip(similar_idxs, similar_product_ids)}
        return self._enrich_products(similar_product_ids, scores, db)

    # ─────────────────────────────────────────────
    # HELPERS
    # ─────────────────────────────────────────────

    def _popular_products(self, db: Session, top_n: int) -> list[dict]:
        """Cold-start fallback: trả sản phẩm bán chạy nhất."""
        query = text("""
            SELECT
                p.id AS product_id,
                p.name,
                p.slug,
                p.price,
                p.sale_price,
                COALESCE(SUM(oi.quantity), 0) AS total_sold,
                (SELECT pi.image_url
                 FROM product_images pi
                 WHERE pi.product_id = p.id AND pi.is_primary = TRUE
                 LIMIT 1) AS image_url
            FROM products p
            LEFT JOIN order_items oi ON p.id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.id
                AND o.status NOT IN ('CANCELLED', 'RETURNED')
            WHERE p.is_active = TRUE
            GROUP BY p.id, p.name, p.slug, p.price, p.sale_price
            ORDER BY total_sold DESC
            LIMIT :top_n
        """)
        rows = db.execute(query, {"top_n": top_n}).mappings().all()
        return [
            {
                "product_id": r["product_id"],
                "name": r["name"],
                "slug": r["slug"],
                "price": float(r["price"]),
                "sale_price": float(r["sale_price"]) if r["sale_price"] else None,
                "image_url": r["image_url"],
                "score": None,
                "reason": "Sản phẩm bán chạy",
            }
            for r in rows
        ]

    def _enrich_products(
        self,
        product_ids: list[int],
        scores: dict[int, float],
        db: Session,
    ) -> list[dict]:
        """Nối product_ids với thông tin từ DB."""
        if not product_ids:
            return []

        query = text("""
            SELECT
                p.id AS product_id,
                p.name,
                p.slug,
                p.price,
                p.sale_price,
                (SELECT pi.image_url
                 FROM product_images pi
                 WHERE pi.product_id = p.id AND pi.is_primary = TRUE
                 LIMIT 1) AS image_url
            FROM products p
            WHERE p.id IN :ids AND p.is_active = TRUE
        """)
        rows = db.execute(query, {"ids": tuple(product_ids)}).mappings().all()
        row_map = {r["product_id"]: r for r in rows}

        result = []
        for pid in product_ids:
            if pid not in row_map:
                continue
            r = row_map[pid]
            result.append({
                "product_id": int(pid),
                "name": r["name"],
                "slug": r["slug"],
                "price": float(r["price"]),
                "sale_price": float(r["sale_price"]) if r["sale_price"] else None,
                "image_url": r["image_url"],
                "score": round(float(scores.get(pid, 0)), 4),
                "reason": "Gợi ý dựa trên sở thích",
            })
        return result

    # ─────────────────────────────────────────────
    # MODEL PERSISTENCE
    # ─────────────────────────────────────────────

    def _save_model(self):
        """Lưu model ra file .pkl."""
        self.MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "user_item_matrix": self.user_item_matrix,
            "similarity_matrix": self.similarity_matrix,
        }
        with open(self.MODEL_PATH, "wb") as f:
            pickle.dump(payload, f)
        logger.info(f"💾 Model saved → {self.MODEL_PATH}")

    def _try_load_model(self):
        """Load model từ file nếu tồn tại."""
        if not self.MODEL_PATH.exists():
            return
        try:
            with open(self.MODEL_PATH, "rb") as f:
                payload = pickle.load(f)
            self.user_item_matrix = payload["user_item_matrix"]
            self.similarity_matrix = payload["similarity_matrix"]
            self.is_trained = True
            logger.info(f"📂 Model loaded ← {self.MODEL_PATH}")
        except Exception as e:
            logger.error(f"❌ Load model thất bại: {e}")


# Singleton
recommendation_service = RecommendationService()
