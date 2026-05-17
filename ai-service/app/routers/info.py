"""
Sunny AI Service - Info Router
Endpoint thông tin về các AI features đã được chuẩn bị cho dự án Sunny
"""

from fastapi import APIRouter

router = APIRouter(prefix="/api/info", tags=["ℹ️ AI Info"])


@router.get("/features", summary="Danh sách tính năng AI")
def get_ai_features():
    """
    Trả về danh sách tất cả tính năng AI và trạng thái triển khai.
    """
    return {
        "service": "Sunny AI Service",
        "version": "2.0.0",
        "phase": "Giai đoạn 2 - Hoàn thành",
        "features": [
            {
                "id": "recommendation",
                "name": "🛍️ Gợi ý sản phẩm",
                "description": "Gợi ý sản phẩm cá nhân hóa dựa trên lịch sử mua hàng (Collaborative Filtering)",
                "status": "active",
                "algorithm": "User-Based & Item-Based Collaborative Filtering",
                "endpoints": [
                    {"method": "GET",  "path": "/api/recommend/user/{user_id}",       "desc": "Gợi ý cho người dùng"},
                    {"method": "GET",  "path": "/api/recommend/similar/{product_id}", "desc": "Sản phẩm tương tự"},
                    {"method": "GET",  "path": "/api/recommend/popular",              "desc": "Sản phẩm phổ biến"},
                    {"method": "POST", "path": "/api/recommend/train",                "desc": "Train lại model"},
                    {"method": "GET",  "path": "/api/recommend/status",               "desc": "Trạng thái model"},
                ],
                "data_source": ["orders", "order_items", "reviews", "products"]
            },
            {
                "id": "sentiment",
                "name": "💬 Phân tích cảm xúc Review",
                "description": "Tự động phân loại review khách hàng: Tích cực / Tiêu cực / Trung lập",
                "status": "active",
                "algorithm": "Rule-based (từ điển tiếng Việt) + PhoBERT Transformer (optional)",
                "endpoints": [
                    {"method": "POST", "path": "/api/sentiment/analyze",                    "desc": "Phân tích một review"},
                    {"method": "POST", "path": "/api/sentiment/analyze/batch",              "desc": "Phân tích hàng loạt"},
                    {"method": "GET",  "path": "/api/sentiment/product/{product_id}",       "desc": "Tổng hợp theo sản phẩm"},
                    {"method": "GET",  "path": "/api/sentiment/product/{product_id}/quick", "desc": "Tổng hợp nhanh"},
                    {"method": "POST", "path": "/api/sentiment/load-transformer",           "desc": "Load PhoBERT model"},
                    {"method": "GET",  "path": "/api/sentiment/status",                     "desc": "Trạng thái service"},
                ],
                "data_source": ["reviews"]
            },
            {
                "id": "demand_forecast",
                "name": "📈 Dự báo doanh thu & Tồn kho",
                "description": "Dự báo sản phẩm bán chạy trong thời gian tới để tối ưu nhập hàng",
                "status": "planned",
                "algorithm": "Time-series (Prophet / ARIMA)",
                "endpoints": [
                    {"method": "GET", "path": "/api/forecast/demand", "desc": "Dự báo nhu cầu"},
                ],
                "data_source": ["orders", "order_items", "inventory_movements"]
            },
            {
                "id": "chatbot",
                "name": "🤖 Chatbot Tư vấn Sản phẩm",
                "description": "Chatbot AI hiểu tiếng Việt, tư vấn và tìm sản phẩm phù hợp",
                "status": "planned",
                "algorithm": "LLM + RAG (Retrieval-Augmented Generation)",
                "endpoints": [
                    {"method": "POST", "path": "/api/chat/message", "desc": "Gửi tin nhắn"},
                ],
                "data_source": ["products", "product_variants", "categories"]
            }
        ]
    }


@router.get("/roadmap", summary="Lộ trình phát triển AI")
def get_roadmap():
    """Trả về lộ trình phát triển theo từng giai đoạn."""
    return {
        "roadmap": [
            {
                "phase": 1,
                "name": "Nền tảng",
                "status": "✅ Hoàn thành",
                "items": [
                    "FastAPI app với CORS, logging, lifespan",
                    "Kết nối MySQL (SQLAlchemy)",
                    "Health check endpoints",
                ]
            },
            {
                "phase": 2,
                "name": "Tính năng AI cốt lõi",
                "status": "✅ Hoàn thành",
                "items": [
                    "Gợi ý sản phẩm - Collaborative Filtering (User & Item Based)",
                    "Phân tích cảm xúc Review - Rule-based + PhoBERT (optional)",
                ]
            },
            {
                "phase": 3,
                "name": "Tích hợp Spring Boot",
                "status": "🔜 Tiếp theo",
                "items": [
                    "Spring Boot gọi AI endpoints qua HTTP (RestTemplate / WebClient)",
                    "Cache kết quả gợi ý (Redis)",
                    "Dự báo tồn kho (Time-series)",
                ]
            },
            {
                "phase": 4,
                "name": "Hiển thị trên Vue.js",
                "status": "📋 Kế hoạch",
                "items": [
                    "Section 'Gợi ý cho bạn' trên trang chủ",
                    "Widget sentiment trên trang sản phẩm",
                    "Dashboard AI cho Admin",
                ]
            }
        ]
    }
