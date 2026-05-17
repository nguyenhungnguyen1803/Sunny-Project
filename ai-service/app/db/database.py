"""
Sunny AI Service - Database Connection Module
Kết nối đến MySQL database sunny_db (dùng chung với Spring Boot)
"""

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

# Tạo connection string cho MySQL
DATABASE_URL = (
    f"mysql+pymysql://{settings.DB_USER}:{settings.DB_PASSWORD}"
    f"@{settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}"
    f"?charset=utf8mb4"
)

# Tạo SQLAlchemy engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,       # Kiểm tra connection trước khi dùng
    pool_recycle=3600,        # Tái sử dụng connection sau 1 giờ
    pool_size=10,             # Số connection tối đa trong pool
    max_overflow=20,          # Số connection tăng thêm khi pool đầy
    echo=False                # Tắt SQL logging (bật = True khi debug)
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Dependency injection cho FastAPI endpoints.
    Tự động đóng session sau khi request hoàn thành.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_connection() -> bool:
    """Kiểm tra kết nối database, dùng khi khởi động service."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("✅ Kết nối MySQL thành công!")
        return True
    except Exception as e:
        logger.error(f"❌ Không thể kết nối MySQL: {e}")
        return False
