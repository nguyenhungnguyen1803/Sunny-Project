"""
Sunny AI Service - Health Check Router
Endpoint kiểm tra trạng thái hoạt động của AI Service và kết nối DB
"""

from fastapi import APIRouter
from datetime import datetime
from app.db.database import check_db_connection

router = APIRouter(prefix="/api/health", tags=["Health Check"])


@router.get("/", summary="Kiểm tra trạng thái AI Service")
def health_check():
    """
    Endpoint cơ bản, trả về thông tin service đang hoạt động.
    Spring Boot sẽ ping endpoint này để xác nhận AI Service sẵn sàng.
    """
    return {
        "status": "ok",
        "service": "Sunny AI Service",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "message": "🤖 AI Service đang hoạt động bình thường!"
    }


@router.get("/db", summary="Kiểm tra kết nối Database")
def database_health_check():
    """
    Kiểm tra xem AI Service có thể kết nối đến MySQL không.
    """
    db_connected = check_db_connection()
    status = "ok" if db_connected else "error"
    http_status = 200 if db_connected else 503

    return {
        "status": status,
        "database": "MySQL - sunny_db",
        "connected": db_connected,
        "timestamp": datetime.now().isoformat(),
        "message": "✅ Kết nối DB thành công" if db_connected else "❌ Không thể kết nối DB"
    }
