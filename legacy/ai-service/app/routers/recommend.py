"""
Sunny AI Service - Recommendation API Router
Endpoints gợi ý sản phẩm
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.db.database import get_db
from app.services.recommendation_service import recommendation_service

router = APIRouter(prefix="/api/recommend", tags=["🛍️ Gợi ý sản phẩm"])


# ─────────────────────────────────────────────
# Schemas
# ─────────────────────────────────────────────

class ProductRecommendation(BaseModel):
    product_id: int
    name: str
    slug: str
    price: float
    sale_price: Optional[float]
    image_url: Optional[str]
    score: Optional[float]
    reason: str


class RecommendResponse(BaseModel):
    user_id: Optional[int]
    product_id: Optional[int]
    recommendations: list[ProductRecommendation]
    total: int
    algorithm: str


class TrainResponse(BaseModel):
    status: str
    users: int
    products: int
    message: str


# ─────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────

@router.get(
    "/user/{user_id}",
    response_model=RecommendResponse,
    summary="Gợi ý sản phẩm cho người dùng",
    description="""
**User-Based Collaborative Filtering**

Gợi ý sản phẩm dựa trên lịch sử mua hàng và đánh giá của những người dùng có sở thích tương tự.

- Nếu người dùng chưa có lịch sử → trả về sản phẩm **bán chạy nhất** (Cold Start)
- Sản phẩm đã mua sẽ **không** xuất hiện trong gợi ý
    """
)
def recommend_for_user(
    user_id: int,
    top_n: int = Query(default=8, ge=1, le=20, description="Số sản phẩm gợi ý"),
    db: Session = Depends(get_db)
):
    try:
        results = recommendation_service.recommend_for_user(
            user_id=user_id, db=db, top_n=top_n
        )
        return RecommendResponse(
            user_id=user_id,
            product_id=None,
            recommendations=results,
            total=len(results),
            algorithm="user_based_collaborative_filtering"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")


@router.get(
    "/similar/{product_id}",
    response_model=RecommendResponse,
    summary="Sản phẩm tương tự",
    description="""
**Item-Based Collaborative Filtering**

Tìm các sản phẩm tương tự dựa trên pattern mua hàng của người dùng khác.
Dùng trên trang chi tiết sản phẩm ("Sản phẩm tương tự").
    """
)
def recommend_similar(
    product_id: int,
    top_n: int = Query(default=8, ge=1, le=20, description="Số sản phẩm gợi ý"),
    db: Session = Depends(get_db)
):
    try:
        results = recommendation_service.recommend_similar(
            product_id=product_id, db=db, top_n=top_n
        )
        return RecommendResponse(
            user_id=None,
            product_id=product_id,
            recommendations=results,
            total=len(results),
            algorithm="item_based_collaborative_filtering"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")


@router.get(
    "/popular",
    response_model=RecommendResponse,
    summary="Sản phẩm phổ biến",
    description="Trả về sản phẩm bán chạy nhất. Dùng cho trang chủ hoặc guest users."
)
def popular_products(
    top_n: int = Query(default=8, ge=1, le=20),
    db: Session = Depends(get_db)
):
    try:
        results = recommendation_service._popular_products(db=db, top_n=top_n)
        return RecommendResponse(
            user_id=None,
            product_id=None,
            recommendations=results,
            total=len(results),
            algorithm="popularity_based"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.post(
    "/train",
    response_model=TrainResponse,
    summary="Train lại Recommendation Model",
    description="""
Re-train toàn bộ model từ dữ liệu DB hiện tại.
Nên gọi định kỳ (ví dụ mỗi đêm) hoặc sau khi có nhiều đơn hàng mới.
    """
)
def train_model(db: Session = Depends(get_db)):
    try:
        stats = recommendation_service.train(db=db)
        if stats["status"] == "no_data":
            return TrainResponse(
                status="no_data",
                users=0,
                products=0,
                message="⚠️ Không đủ dữ liệu để train. Hệ thống sẽ dùng popularity-based."
            )
        return TrainResponse(
            status="success",
            users=stats["users"],
            products=stats["products"],
            message=f"✅ Đã train xong với {stats['users']} users và {stats['products']} sản phẩm."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training error: {str(e)}")


@router.get(
    "/status",
    summary="Trạng thái Recommendation Model",
)
def model_status():
    """Kiểm tra model đã được train chưa."""
    svc = recommendation_service
    if not svc.is_trained:
        return {
            "is_trained": False,
            "users": 0,
            "products": 0,
            "message": "Model chưa được train. Gọi POST /api/recommend/train trước."
        }
    matrix = svc.user_item_matrix
    return {
        "is_trained": True,
        "users": int(matrix.shape[0]) if matrix is not None else 0,
        "products": int(matrix.shape[1]) if matrix is not None else 0,
        "model_file_exists": svc.MODEL_PATH.exists(),
        "message": "Model sẵn sàng."
    }
