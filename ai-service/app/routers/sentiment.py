"""
Sunny AI Service - Sentiment Analysis API Router
Endpoints phân tích cảm xúc Review tiếng Việt
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional

from app.db.database import get_db
from app.services.sentiment_service import sentiment_service

router = APIRouter(prefix="/api/sentiment", tags=["💬 Phân tích cảm xúc"])


# ─────────────────────────────────────────────
# Schemas
# ─────────────────────────────────────────────

class SentimentRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000, description="Nội dung review cần phân tích")
    rating: Optional[int] = Field(None, ge=1, le=5, description="Số sao (1-5), không bắt buộc")

    model_config = {
        "json_schema_extra": {
            "example": {
                "text": "Sản phẩm rất đẹp, giao hàng nhanh, mình rất hài lòng!",
                "rating": 5
            }
        }
    }


class SentimentResult(BaseModel):
    label: str           # POSITIVE | NEGATIVE | NEUTRAL
    score: float         # 0.0 – 1.0
    method: str          # rule_based | transformer | rating_fallback
    details: dict


class BatchSentimentRequest(BaseModel):
    reviews: list[dict] = Field(
        ...,
        description="Danh sách reviews: [{'text': str, 'rating': int, 'review_id': int}]"
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "reviews": [
                    {"review_id": 1, "text": "Hàng đẹp, chất lượng tốt", "rating": 5},
                    {"review_id": 2, "text": "Giao hàng chậm, hàng bị lỗi", "rating": 2},
                    {"review_id": 3, "text": "Bình thường, tạm được", "rating": 3},
                ]
            }
        }
    }


class ProductSentimentSummary(BaseModel):
    product_id: int
    total_reviews: int
    avg_rating: Optional[float]
    sentiment_distribution: dict
    overall_sentiment: str
    score: float
    highlights: dict


# ─────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────

@router.post(
    "/analyze",
    response_model=SentimentResult,
    summary="Phân tích cảm xúc một review",
    description="""
**Phân tích cảm xúc văn bản tiếng Việt.**

Hệ thống dùng 2 lớp phân tích:
1. **Rule-based** (luôn chạy): Từ điển cảm xúc tiếng Việt, xử lý phủ định và cường độ
2. **PhoBERT** (tùy chọn): Load khi cần độ chính xác cao hơn

**Output label:**
- `POSITIVE` - Nhận xét tích cực
- `NEGATIVE` - Nhận xét tiêu cực
- `NEUTRAL` - Trung lập / không rõ ràng
    """
)
def analyze_sentiment(request: SentimentRequest):
    try:
        result = sentiment_service.analyze(
            text=request.text,
            rating=request.rating
        )
        return SentimentResult(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sentiment analysis error: {str(e)}")


@router.post(
    "/analyze/batch",
    summary="Phân tích hàng loạt reviews",
    description="""
Phân tích cảm xúc nhiều reviews cùng lúc.
Giới hạn tối đa **100 reviews** mỗi request.
    """
)
def analyze_batch(request: BatchSentimentRequest):
    if len(request.reviews) > 100:
        raise HTTPException(
            status_code=400,
            detail="Tối đa 100 reviews mỗi batch request."
        )
    try:
        results = sentiment_service.analyze_batch(request.reviews)
        return {
            "total": len(results),
            "results": results,
            "summary": {
                "POSITIVE": sum(1 for r in results if r["label"] == "POSITIVE"),
                "NEGATIVE": sum(1 for r in results if r["label"] == "NEGATIVE"),
                "NEUTRAL":  sum(1 for r in results if r["label"] == "NEUTRAL"),
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch analysis error: {str(e)}")


@router.get(
    "/product/{product_id}",
    response_model=ProductSentimentSummary,
    summary="Tổng hợp cảm xúc reviews của sản phẩm",
    description="""
Lấy **tất cả reviews** của một sản phẩm từ DB rồi phân tích cảm xúc.

Trả về:
- Phân phối cảm xúc (POSITIVE / NEGATIVE / NEUTRAL)
- Cảm xúc tổng thể
- Highlights: Top 3 nhận xét tích cực & tiêu cực
    """
)
def product_sentiment(
    product_id: int,
    db: Session = Depends(get_db)
):
    try:
        result = sentiment_service.get_product_sentiment_summary(
            product_id=product_id, db=db
        )
        return ProductSentimentSummary(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Product sentiment error: {str(e)}")


@router.get(
    "/product/{product_id}/quick",
    summary="Tổng hợp nhanh cảm xúc (không cần DB phức tạp)",
    description="Phân tích nhanh dựa trên avg_rating và phân phối sao của sản phẩm."
)
def quick_product_sentiment(
    product_id: int,
    db: Session = Depends(get_db)
):
    from sqlalchemy import text
    query = text("""
        SELECT
            COUNT(*)                    AS total,
            AVG(rating)                 AS avg_rating,
            SUM(CASE WHEN rating >= 4 THEN 1 ELSE 0 END) AS positive_count,
            SUM(CASE WHEN rating = 3  THEN 1 ELSE 0 END) AS neutral_count,
            SUM(CASE WHEN rating <= 2 THEN 1 ELSE 0 END) AS negative_count
        FROM reviews
        WHERE product_id = :pid
    """)
    row = db.execute(query, {"pid": product_id}).mappings().first()

    if not row or row["total"] == 0:
        return {
            "product_id": product_id,
            "total_reviews": 0,
            "avg_rating": None,
            "overall_sentiment": "NEUTRAL",
            "positive_ratio": 0.0,
            "negative_ratio": 0.0,
        }

    total = int(row["total"])
    avg = float(row["avg_rating"] or 0)
    pos_ratio = int(row["positive_count"]) / total
    neg_ratio = int(row["negative_count"]) / total

    if pos_ratio >= 0.6:
        overall = "POSITIVE"
    elif neg_ratio >= 0.4:
        overall = "NEGATIVE"
    else:
        overall = "NEUTRAL"

    return {
        "product_id": product_id,
        "total_reviews": total,
        "avg_rating": round(avg, 2),
        "overall_sentiment": overall,
        "positive_ratio": round(pos_ratio, 4),
        "negative_ratio": round(neg_ratio, 4),
        "neutral_ratio": round(int(row["neutral_count"]) / total, 4),
        "distribution": {
            "POSITIVE": int(row["positive_count"]),
            "NEUTRAL":  int(row["neutral_count"]),
            "NEGATIVE": int(row["negative_count"]),
        }
    }


@router.post(
    "/load-transformer",
    summary="Load PhoBERT Transformer Model",
    description="""
Load model **PhoBERT** (`wonrax/phobert-base-vietnamese-sentiment`) từ HuggingFace.

⚠️ **Lưu ý**: Yêu cầu `transformers` và `torch` đã cài. Model ~500MB, load lần đầu có thể mất vài phút.
    """
)
def load_transformer(
    model_name: str = Query(
        default="wonrax/phobert-base-vietnamese-sentiment",
        description="HuggingFace model ID"
    )
):
    try:
        sentiment_service.load_transformer(model_name)
        return {
            "status": "success" if sentiment_service._use_transformer else "failed",
            "model": model_name,
            "message": (
                "✅ PhoBERT loaded! Các request phân tích cảm xúc sẽ dùng transformer."
                if sentiment_service._use_transformer
                else "❌ Load thất bại. Kiểm tra thư viện transformers/torch."
            )
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/status",
    summary="Trạng thái Sentiment Service"
)
def sentiment_status():
    return {
        "rule_based": True,
        "transformer_loaded": sentiment_service._use_transformer,
        "method": "transformer" if sentiment_service._use_transformer else "rule_based",
        "supported_languages": ["vi"],
        "labels": ["POSITIVE", "NEGATIVE", "NEUTRAL"],
        "message": (
            "🤖 Dùng PhoBERT transformer"
            if sentiment_service._use_transformer
            else "📖 Dùng rule-based (từ điển tiếng Việt)"
        )
    }
