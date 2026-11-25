"""
Sunny AI Service - Chatbot API Router
Endpoints xử lý hội thoại AI
"""

from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.db.database import get_db
from app.services.chatbot_service import chatbot_service

router = APIRouter(prefix="/api/chatbot", tags=["🤖 Chatbot AI"])


# ─────────────────────────────────────────────
# Schemas (Request / Response)
# ─────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    session_id: str
    user_id: Optional[int] = None  # None nếu chưa đăng nhập

    class Config:
        json_schema_extra = {
            "example": {
                "message": "Shop có áo hoodie màu đen không?",
                "session_id": "abc123-uuid",
                "user_id": None
            }
        }


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    message_count: int


class HistoryMessage(BaseModel):
    role: str   # "user" hoặc "assistant"
    content: str


class HistoryResponse(BaseModel):
    session_id: str
    messages: list[HistoryMessage]
    total: int


class ClearResponse(BaseModel):
    success: bool
    message: str


# ─────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────

@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="Gửi tin nhắn đến chatbot",
    description="""
**Giao tiếp với Sunny AI Assistant**

Chatbot sẽ tự động:
- Tra cứu sản phẩm thực tế từ DB khi bạn hỏi về sản phẩm
- Xem đơn hàng của bạn nếu cung cấp `user_id`
- Kiểm tra voucher đang có hiệu lực
- Nhớ ngữ cảnh hội thoại trong cùng một `session_id`

**Lưu ý:** `session_id` phải là UUID duy nhất cho mỗi phiên trình duyệt.
    """
)
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Tin nhắn không được để trống.")

    if len(request.message) > 2000:
        raise HTTPException(status_code=400, detail="Tin nhắn quá dài (tối đa 2000 ký tự).")

    result = chatbot_service.chat(
        session_id=request.session_id,
        message=request.message.strip(),
        db=db,
        user_id=request.user_id
    )

    return ChatResponse(**result)


@router.get(
    "/history/{session_id}",
    response_model=HistoryResponse,
    summary="Lấy lịch sử hội thoại",
    description="Trả về toàn bộ lịch sử tin nhắn của một session."
)
def get_history(session_id: str):
    messages = chatbot_service.get_history(session_id)
    return HistoryResponse(
        session_id=session_id,
        messages=[HistoryMessage(**m) for m in messages],
        total=len(messages)
    )


@router.delete(
    "/history/{session_id}",
    response_model=ClearResponse,
    summary="Xóa lịch sử hội thoại",
    description="Xóa toàn bộ lịch sử chat của một session (bắt đầu cuộc trò chuyện mới)."
)
def clear_history(session_id: str):
    cleared = chatbot_service.clear_session(session_id)
    if cleared:
        return ClearResponse(success=True, message=f"Đã xóa lịch sử session '{session_id}'.")
    return ClearResponse(success=False, message=f"Session '{session_id}' không tồn tại.")


@router.get(
    "/status",
    summary="Trạng thái Chatbot Service",
    description="Kiểm tra chatbot đã được cấu hình và hoạt động chưa."
)
def chatbot_status():
    stats = chatbot_service.get_stats()
    status = "ready" if stats["initialized"] else "not_configured"
    
    if stats["initialized"]:
        backend = stats.get("backend", "Gemini")
        message = f"✅ Chatbot sẵn sàng! (Sử dụng backend: {backend})"
    else:
        message = "⚠️ Chưa cấu hình GEMINI_API_KEY hoặc OPENROUTER_API_KEY trong file .env"
        
    return {
        **stats,
        "status": status,
        "message": message
    }


@router.post(
    "/reload-shop-data",
    summary="Reload dữ liệu shop vào AI context",
    description="Khi có sản phẩm/voucher mới, gọi endpoint này để chatbot cập nhật ngay mà không cần restart service."
)
def reload_shop_data(db: Session = Depends(get_db)):
    """Load lại toàn bộ dữ liệu shop từ DB vào chatbot context."""
    try:
        chatbot_service.load_shop_data(db)
        stats = chatbot_service.get_stats()
        return {
            "success": True,
            "shop_data_size": stats["shop_data_size"],
            "message": f"✅ Đã reload dữ liệu shop ({stats['shop_data_size']} ký tự)"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi reload: {str(e)}")

