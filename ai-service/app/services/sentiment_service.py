"""
Sunny AI Service - Sentiment Analysis Service
Phân tích cảm xúc cho Review tiếng Việt

Chiến lược 2 lớp:
  Layer 1 (Fast): Rule-based với từ điển cảm xúc tiếng Việt
  Layer 2 (Accurate): PhoBERT transformer model (optional, load khi cần)

Lý do dùng rule-based trước:
  - Không cần GPU, chạy nhanh, không tốn RAM
  - PhoBERT (500MB+) chỉ load khi môi trường đủ tài nguyên
"""

import logging
import re
from typing import Optional
from collections import Counter

from sqlalchemy.orm import Session
from sqlalchemy import text

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────
# Từ điển cảm xúc tiếng Việt
# ─────────────────────────────────────────────────────────────

POSITIVE_WORDS = {
    # Chất lượng
    "tốt", "tuyệt", "tuyệt vời", "xuất sắc", "hoàn hảo", "chất lượng", "đẹp",
    "bền", "chắc", "ổn", "ổn định", "đỉnh", "xịn", "ngon", "chuẩn",
    "hài lòng", "thích", "yêu", "mê", "thỏa mãn", "ưng", "ưng ý", "vừa ý",
    # Giao hàng
    "nhanh", "đúng hạn", "đúng giờ", "kịp thời",
    # Giá cả
    "rẻ", "hợp lý", "phải chăng", "xứng đáng", "đáng tiền",
    # Dịch vụ
    "nhiệt tình", "thân thiện", "chuyên nghiệp", "tốt bụng", "chu đáo",
    "hỗ trợ tốt", "phục vụ tốt",
    # Emoji tích cực (unicode)
    "❤️", "😍", "👍", "⭐", "🌟", "✨", "😊", "🥰",
}

NEGATIVE_WORDS = {
    # Chất lượng
    "tệ", "kém", "xấu", "tồi", "dở", "hỏng", "lỗi", "lỏng", "rách",
    "nhạt", "phai", "ẩu", "cẩu thả", "thất vọng", "không ổn",
    "không tốt", "không đẹp", "không bền", "kém chất lượng",
    # Giao hàng
    "chậm", "trễ", "muộn", "bị delay", "mất hàng",
    # Giá cả
    "đắt", "mắc", "không xứng", "không đáng",
    # Dịch vụ
    "thô lỗ", "lừa đảo", "fake", "giả", "hàng nhái", "không hỗ trợ",
    "bỏ mặc", "phản hồi chậm",
    # Emoji tiêu cực
    "👎", "😡", "😤", "💔", "🤮",
}

NEGATION_WORDS = {
    "không", "chưa", "chẳng", "chả", "chả", "đừng",
    "ko", "k", "hổng", "hong", "hem"
}

INTENSIFIER_WORDS = {
    "rất", "quá", "siêu", "cực", "lắm", "hết sức",
    "cực kỳ", "vô cùng", "thật sự", "thực sự"
}


# ─────────────────────────────────────────────────────────────
# Sentiment Service
# ─────────────────────────────────────────────────────────────

class SentimentService:
    """
    Service phân tích cảm xúc Review tiếng Việt.

    Output label:
      - POSITIVE  (tích cực)
      - NEGATIVE  (tiêu cực)
      - NEUTRAL   (trung lập / không rõ)
    """

    def __init__(self):
        self._transformer_model = None
        self._transformer_tokenizer = None
        self._use_transformer = False

    # ─────────────────────────────────────────────
    # PUBLIC API
    # ─────────────────────────────────────────────

    def analyze(self, text: str, rating: Optional[int] = None) -> dict:
        """
        Phân tích cảm xúc một đoạn văn bản.

        Args:
            text: Nội dung review
            rating: Số sao (1-5) nếu có, dùng để tăng độ chính xác

        Returns:
            {
                "label": "POSITIVE" | "NEGATIVE" | "NEUTRAL",
                "score": 0.0 - 1.0,   # Độ tin cậy
                "method": "rule_based" | "transformer",
                "details": { ... }
            }
        """
        if not text or not text.strip():
            label = self._rating_to_label(rating) if rating else "NEUTRAL"
            return {
                "label": label,
                "score": 0.5,
                "method": "rating_fallback",
                "details": {"reason": "Không có nội dung review"}
            }

        # Layer 1: Rule-based (luôn chạy)
        rule_result = self._rule_based_analyze(text, rating)

        # Layer 2: Transformer (chỉ khi đã load)
        if self._use_transformer and self._transformer_model is not None:
            try:
                return self._transformer_analyze(text, rule_result)
            except Exception as e:
                logger.warning(f"Transformer failed, fallback to rule-based: {e}")

        return rule_result

    def analyze_batch(self, reviews: list[dict]) -> list[dict]:
        """
        Phân tích hàng loạt reviews.

        Args:
            reviews: List of {"text": str, "rating": int, "review_id": int}

        Returns:
            List of sentiment results
        """
        results = []
        for review in reviews:
            result = self.analyze(
                text=review.get("text", ""),
                rating=review.get("rating")
            )
            result["review_id"] = review.get("review_id")
            results.append(result)
        return results

    def get_product_sentiment_summary(
        self, product_id: int, db: Session
    ) -> dict:
        """
        Tổng hợp cảm xúc của tất cả reviews cho một sản phẩm.

        Returns:
            {
                "product_id": int,
                "total_reviews": int,
                "avg_rating": float,
                "sentiment_distribution": {"POSITIVE": int, "NEGATIVE": int, "NEUTRAL": int},
                "overall_sentiment": str,
                "score": float,
                "highlights": {"positive": [...], "negative": [...]}
            }
        """
        query = text("""
            SELECT id, rating, comment
            FROM reviews
            WHERE product_id = :product_id
            ORDER BY created_at DESC
            LIMIT 200
        """)
        rows = db.execute(query, {"product_id": product_id}).mappings().all()

        if not rows:
            return {
                "product_id": product_id,
                "total_reviews": 0,
                "avg_rating": None,
                "sentiment_distribution": {"POSITIVE": 0, "NEGATIVE": 0, "NEUTRAL": 0},
                "overall_sentiment": "NEUTRAL",
                "score": 0.5,
                "highlights": {"positive": [], "negative": []}
            }

        # Phân tích từng review
        sentiments = []
        positive_highlights = []
        negative_highlights = []

        for row in rows:
            result = self.analyze(
                text=row["comment"] or "",
                rating=row["rating"]
            )
            sentiments.append(result["label"])

            if result["label"] == "POSITIVE" and row["comment"]:
                positive_highlights.append({
                    "text": row["comment"][:200],
                    "rating": row["rating"],
                    "score": result["score"]
                })
            elif result["label"] == "NEGATIVE" and row["comment"]:
                negative_highlights.append({
                    "text": row["comment"][:200],
                    "rating": row["rating"],
                    "score": result["score"]
                })

        # Tổng hợp
        dist = Counter(sentiments)
        total = len(sentiments)
        avg_rating = sum(r["rating"] for r in rows) / total

        pos_ratio = dist.get("POSITIVE", 0) / total
        neg_ratio = dist.get("NEGATIVE", 0) / total

        if pos_ratio >= 0.6:
            overall = "POSITIVE"
            score = pos_ratio
        elif neg_ratio >= 0.4:
            overall = "NEGATIVE"
            score = neg_ratio
        else:
            overall = "NEUTRAL"
            score = 0.5

        return {
            "product_id": product_id,
            "total_reviews": total,
            "avg_rating": round(avg_rating, 2),
            "sentiment_distribution": {
                "POSITIVE": dist.get("POSITIVE", 0),
                "NEGATIVE": dist.get("NEGATIVE", 0),
                "NEUTRAL": dist.get("NEUTRAL", 0),
            },
            "overall_sentiment": overall,
            "score": round(score, 4),
            "highlights": {
                # Top 3 nhận xét tích cực / tiêu cực
                "positive": sorted(positive_highlights, key=lambda x: -x["score"])[:3],
                "negative": sorted(negative_highlights, key=lambda x: -x["score"])[:3],
            }
        }

    # ─────────────────────────────────────────────
    # RULE-BASED ENGINE
    # ─────────────────────────────────────────────

    def _rule_based_analyze(self, text: str, rating: Optional[int] = None) -> dict:
        """Phân tích bằng từ điển + rating."""
        normalized = text.lower().strip()
        tokens = re.split(r"\s+", normalized)

        pos_score = 0.0
        neg_score = 0.0
        matched_pos = []
        matched_neg = []

        # Duyệt từng token, kiểm tra phủ định và cường độ
        i = 0
        while i < len(tokens):
            token = tokens[i]
            window = " ".join(tokens[max(0, i - 1): i + 1])

            # Kiểm tra phủ định trước token
            is_negated = (i > 0 and tokens[i - 1] in NEGATION_WORDS)
            is_intensified = (i > 0 and tokens[i - 1] in INTENSIFIER_WORDS)

            multiplier = 1.5 if is_intensified else 1.0

            if token in POSITIVE_WORDS or window in POSITIVE_WORDS:
                if is_negated:
                    neg_score += 1.0 * multiplier
                    matched_neg.append(f"không {token}")
                else:
                    pos_score += 1.0 * multiplier
                    matched_pos.append(token)

            elif token in NEGATIVE_WORDS or window in NEGATIVE_WORDS:
                if is_negated:
                    pos_score += 1.0 * multiplier
                    matched_pos.append(f"không {token}")
                else:
                    neg_score += 1.0 * multiplier
                    matched_neg.append(token)

            i += 1

        # Kết hợp với rating (nếu có)
        if rating:
            rating_contribution = (rating - 3) * 0.5  # -1.0 đến +1.0
            if rating_contribution > 0:
                pos_score += rating_contribution
            else:
                neg_score += abs(rating_contribution)

        # Quyết định label
        total = pos_score + neg_score
        if total == 0:
            label = self._rating_to_label(rating) if rating else "NEUTRAL"
            confidence = 0.5
        elif pos_score > neg_score:
            label = "POSITIVE"
            confidence = pos_score / total
        elif neg_score > pos_score:
            label = "NEGATIVE"
            confidence = neg_score / total
        else:
            label = "NEUTRAL"
            confidence = 0.5

        return {
            "label": label,
            "score": round(min(confidence, 1.0), 4),
            "method": "rule_based",
            "details": {
                "positive_words": matched_pos[:5],
                "negative_words": matched_neg[:5],
                "pos_score": round(pos_score, 2),
                "neg_score": round(neg_score, 2),
                "rating_used": rating,
            }
        }

    # ─────────────────────────────────────────────
    # TRANSFORMER ENGINE (Optional)
    # ─────────────────────────────────────────────

    def load_transformer(self, model_name: str = "wonrax/phobert-base-vietnamese-sentiment"):
        """
        Load PhoBERT model. Gọi thủ công khi cần độ chính xác cao hơn.
        Yêu cầu: pip install transformers torch
        """
        try:
            from transformers import pipeline
            logger.info(f"🤖 Loading transformer model: {model_name}")
            self._transformer_model = pipeline(
                "text-classification",
                model=model_name,
                max_length=256,
                truncation=True
            )
            self._use_transformer = True
            logger.info("✅ Transformer model loaded!")
        except ImportError:
            logger.warning("⚠️  transformers/torch chưa cài → dùng rule-based")
        except Exception as e:
            logger.error(f"❌ Load transformer thất bại: {e}")

    def _transformer_analyze(self, text: str, rule_result: dict) -> dict:
        """Phân tích bằng PhoBERT."""
        result = self._transformer_model(text[:512])[0]
        # PhoBERT labels: NEG / NEU / POS
        label_map = {"NEG": "NEGATIVE", "NEU": "NEUTRAL", "POS": "POSITIVE"}
        label = label_map.get(result["label"].upper(), "NEUTRAL")

        return {
            "label": label,
            "score": round(float(result["score"]), 4),
            "method": "transformer",
            "details": {
                "raw_label": result["label"],
                "raw_score": result["score"],
                "rule_based_label": rule_result["label"],
            }
        }

    # ─────────────────────────────────────────────
    # HELPERS
    # ─────────────────────────────────────────────

    @staticmethod
    def _rating_to_label(rating: Optional[int]) -> str:
        """Suy luận label từ số sao."""
        if rating is None:
            return "NEUTRAL"
        if rating >= 4:
            return "POSITIVE"
        if rating <= 2:
            return "NEGATIVE"
        return "NEUTRAL"


# Singleton
sentiment_service = SentimentService()
