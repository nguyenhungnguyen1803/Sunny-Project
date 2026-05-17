# Sunny AI Service

Microservice Python FastAPI cung cấp các tính năng **Trí tuệ nhân tạo (AI)** cho hệ thống thương mại điện tử **Sunny**.

---

## 🏗️ Cấu trúc thư mục

```
ai-service/
├── main.py                  # FastAPI app chính, entry point
├── requirements.txt         # Thư viện Python cần cài
├── .env.example             # Mẫu file cấu hình (copy thành .env)
├── test_connection.py       # Script kiểm tra kết nối DB
├── test_phase2.py           # ✅ Script test Giai đoạn 2 (recommend + sentiment)
├── models/                  # Thư mục lưu file model đã train (.pkl)
│   └── .gitkeep
├── notebooks/
│   └── phase2_analysis.ipynb  # ✅ Jupyter Notebook thử nghiệm AI
└── app/
    ├── __init__.py
    ├── core/
    │   ├── __init__.py
    │   └── config.py        # Cấu hình (đọc từ .env)
    ├── db/
    │   ├── __init__.py
    │   └── database.py      # Kết nối SQLAlchemy MySQL
    ├── routers/
    │   ├── __init__.py
    │   ├── health.py        # ✅ Health check endpoints
    │   ├── info.py          # ✅ Thông tin AI features + Roadmap
    │   ├── recommend.py     # ✅ Gợi ý sản phẩm (Collaborative Filtering)
    │   └── sentiment.py     # ✅ Phân tích cảm xúc Review tiếng Việt
    └── services/
        ├── __init__.py
        ├── recommendation_service.py  # ✅ Engine gợi ý (User & Item Based)
        └── sentiment_service.py       # ✅ Engine phân tích cảm xúc
```

---

## 🚀 Hướng dẫn cài đặt

### Bước 1: Tạo môi trường ảo Python
```powershell
cd ai-service
python -m venv venv
venv\Scripts\activate
```

### Bước 2: Cài đặt thư viện
```powershell
pip install -r requirements.txt
```

### Bước 3: Tạo file .env
```powershell
copy .env.example .env
```
Mở file `.env` và điền mật khẩu MySQL vào `DB_PASSWORD`.

### Bước 4: Kiểm tra kết nối database
```powershell
python test_connection.py
```

### Bước 5: Khởi chạy AI Service
```powershell
python main.py
```

### Bước 6: Mở Swagger UI để test API
Truy cập: [http://localhost:8000/docs](http://localhost:8000/docs)

### Bước 7: Chạy test Giai đoạn 2
```powershell
python test_phase2.py
```

---

## 📡 API Endpoints

### Health & Info
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/` | Trang chủ AI Service |
| GET | `/api/health/` | Kiểm tra service sống |
| GET | `/api/health/db` | Kiểm tra kết nối MySQL |
| GET | `/api/info/features` | Danh sách tính năng AI |
| GET | `/api/info/roadmap` | Lộ trình phát triển |

### 🛍️ Gợi ý sản phẩm (Recommendation)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/recommend/user/{user_id}` | Gợi ý sản phẩm cho người dùng |
| GET | `/api/recommend/similar/{product_id}` | Sản phẩm tương tự |
| GET | `/api/recommend/popular` | Sản phẩm phổ biến (bán chạy) |
| POST | `/api/recommend/train` | Train / re-train model |
| GET | `/api/recommend/status` | Trạng thái model |

### 💬 Phân tích cảm xúc (Sentiment Analysis)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/sentiment/analyze` | Phân tích cảm xúc một review |
| POST | `/api/sentiment/analyze/batch` | Phân tích hàng loạt (tối đa 100) |
| GET | `/api/sentiment/product/{product_id}` | Tổng hợp cảm xúc theo sản phẩm |
| GET | `/api/sentiment/product/{product_id}/quick` | Tổng hợp nhanh theo rating |
| POST | `/api/sentiment/load-transformer` | Load PhoBERT model (optional) |
| GET | `/api/sentiment/status` | Trạng thái service |

---

## 🧠 Thuật toán AI

### 1. Gợi ý sản phẩm — Collaborative Filtering

**Input:** Lịch sử mua hàng (`orders` + `order_items`) & Đánh giá (`reviews`)

**Workflow:**
1. Xây dựng **User-Item Matrix** (kết hợp implicit + explicit feedback)
2. Tính **Cosine Similarity** giữa users/items
3. Gợi ý sản phẩm chưa mua từ users tương tự

**Xử lý Cold-Start:** Nếu user mới chưa có lịch sử → trả về sản phẩm **bán chạy nhất**

**Model Persistence:** Lưu/load file `.pkl` tại `./models/recommendation_model.pkl`

### 2. Phân tích cảm xúc — Vietnamese Sentiment Analysis

**Chiến lược 2 lớp:**
- **Layer 1 (Fast):** Rule-based với từ điển cảm xúc tiếng Việt (~100 từ), xử lý phủ định (`không`, `chưa`...) và cường độ (`rất`, `cực kỳ`...)
- **Layer 2 (Accurate):** PhoBERT transformer (`wonrax/phobert-base-vietnamese-sentiment`) — chỉ load khi gọi `/load-transformer`

**Output:** `POSITIVE` | `NEGATIVE` | `NEUTRAL` + confidence score

---

## 🗺️ Lộ trình phát triển

| Giai đoạn | Nội dung | Trạng thái |
|-----------|----------|------------|
| 1 | Nền tảng FastAPI + MySQL + Health check | ✅ Hoàn thành |
| 2 | Gợi ý sản phẩm + Phân tích cảm xúc | ✅ Hoàn thành |
| 3 | Spring Boot tích hợp AI qua HTTP | 🔜 Tiếp theo |
| 4 | Vue.js hiển thị kết quả AI | 📋 Kế hoạch |
