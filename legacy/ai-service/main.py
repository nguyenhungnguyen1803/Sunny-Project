"""
Sunny AI Service - Main Application Entry Point
FastAPI app được cấu hình đầy đủ, sẵn sàng tích hợp AI cho Sunny E-commerce
"""

import logging
import uvicorn
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.db.database import check_db_connection, SessionLocal
from app.routers import health, info, recommend, sentiment, chatbot
from app.services.chatbot_service import chatbot_service

# =============================================
# Cấu hình Logging
# =============================================
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
logger = logging.getLogger("sunny-ai-service")


# =============================================
# Lifecycle Events (Startup / Shutdown)
# =============================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Chạy khi service khởi động và khi tắt.
    Dùng để kiểm tra kết nối DB và khởi tạo models AI.
    """
    # --- STARTUP ---
    logger.info("=" * 60)
    logger.info("🚀 Sunny AI Service đang khởi động...")
    logger.info(f"   Host: {settings.AI_HOST}:{settings.AI_PORT}")
    logger.info(f"   Database: {settings.DB_NAME}@{settings.DB_HOST}")
    logger.info("=" * 60)

    # Kiểm tra kết nối database
    db_ok = check_db_connection()
    if db_ok:
        logger.info("✅ Database connection: OK")

        # 🧠 Load dữ liệu shop vào Chatbot context
        try:
            db = SessionLocal()
            chatbot_service.load_shop_data(db)
            db.close()
        except Exception as e:
            logger.warning(f"⚠️  Không thể load shop data cho chatbot: {e}")
    else:
        logger.warning("⚠️  Database chưa kết nối được. Một số tính năng sẽ không hoạt động.")
        logger.warning("   Hãy kiểm tra file .env và đảm bảo MySQL đang chạy.")

    logger.info("✅ AI Service đã sẵn sàng nhận request!")
    logger.info(f"📖 Swagger UI: http://localhost:{settings.AI_PORT}/docs")
    logger.info(f"📚 ReDoc: http://localhost:{settings.AI_PORT}/redoc")

    yield  # Service đang chạy

    # --- SHUTDOWN ---
    logger.info("🛑 Sunny AI Service đang tắt...")


# =============================================
# Khởi tạo FastAPI Application
# =============================================
app = FastAPI(
    title="🌟 Sunny AI Service",
    description="""
## Dịch vụ AI cho Sunny E-commerce

**AI Service** cung cấp các tính năng trí tuệ nhân tạo cho hệ thống thương mại điện tử Sunny.

### Các tính năng AI:

| Tính năng | Mô tả | Trạng thái |
|-----------|-------|------------|
| 🛍️ **Gợi ý sản phẩm** | Collaborative Filtering (User & Item Based) | ✅ Hoàn thành |
| 💬 **Phân tích Review** | Rule-based + PhoBERT NLP tiếng Việt | ✅ Hoàn thành |
| 📈 **Dự báo Doanh thu** | Time-series forecasting tồn kho | 🔜 Giai đoạn 3 |
| 🤖 **Chatbot AI** | Tư vấn sản phẩm tự động | 📋 Kế hoạch |

### Kiến trúc hệ thống:
```
Vue.js (Frontend) <---> Spring Boot (Backend) <---> FastAPI (AI Service) <---> MySQL
```

### Nhóm API:
- `/api/health/*` — Health check
- `/api/recommend/*` — Gợi ý sản phẩm (Collaborative Filtering)
- `/api/sentiment/*` — Phân tích cảm xúc Review tiếng Việt
    """,
    version="1.0.0",
    contact={
        "name": "Sunny E-commerce Team",
        "url": "https://github.com/your-repo/Sunny-Project"
    },
    lifespan=lifespan
)

# =============================================
# CORS Middleware - Cho phép Spring Boot và Vue.js gọi API
# =============================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# =============================================
# Đăng ký Routers
# =============================================
app.include_router(health.router)
app.include_router(info.router)
app.include_router(recommend.router)   # ✅ Giai đoạn 2: Gợi ý sản phẩm
app.include_router(sentiment.router)   # ✅ Giai đoạn 2: Phân tích cảm xúc
app.include_router(chatbot.router)     # ✅ Giai đoạn 3: Chatbot AI


# =============================================
# Root Endpoint
# =============================================
@app.get("/", tags=["Root"], summary="Trang chủ AI Service")
def root():
    return {
        "message": "🌟 Chào mừng đến với Sunny AI Service!",
        "docs": "/docs",
        "health": "/api/health",
        "features": "/api/info/features"
    }


# =============================================
# Chạy trực tiếp (dùng khi dev)
# =============================================
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.AI_HOST,
        port=settings.AI_PORT,
        reload=True,           # Auto-reload khi thay đổi code
        log_level=settings.LOG_LEVEL.lower()
    )
