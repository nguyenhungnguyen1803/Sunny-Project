"""
Sunny AI Service - Test Phase 2
Script kiểm tra nhanh các endpoints Recommendation & Sentiment Analysis
Chạy: python test_phase2.py (khi service đang chạy trên localhost:8000)
"""

import httpx
import json

BASE_URL = "http://localhost:8000"


def print_section(title: str):
    print(f"\n{'=' * 60}")
    print(f"  {title}")
    print('=' * 60)


def print_result(label: str, data: dict):
    print(f"\n[{label}]")
    print(json.dumps(data, ensure_ascii=False, indent=2))


# ─────────────────────────────────────────────
# 1. RECOMMENDATION TESTS
# ─────────────────────────────────────────────

def test_recommendation():
    print_section("🛍️  RECOMMENDATION SYSTEM")

    with httpx.Client(timeout=30) as client:
        # Kiểm tra trạng thái model
        r = client.get(f"{BASE_URL}/api/recommend/status")
        print_result("Model Status", r.json())

        # Train model
        print("\n⏳ Đang train model (có thể mất vài giây)...")
        r = client.post(f"{BASE_URL}/api/recommend/train")
        print_result("Train Result", r.json())

        # Gợi ý theo user (user_id=1)
        r = client.get(f"{BASE_URL}/api/recommend/user/1?top_n=5")
        data = r.json()
        print(f"\n[Gợi ý cho User #1] - Total: {data.get('total', 0)}")
        for p in data.get("recommendations", [])[:3]:
            print(f"  → [{p['product_id']}] {p['name']} | Giá: {p['price']:,.0f}đ | Reason: {p['reason']}")

        # Sản phẩm tương tự (product_id=1)
        r = client.get(f"{BASE_URL}/api/recommend/similar/1?top_n=5")
        data = r.json()
        print(f"\n[Sản phẩm tương tự Product #1] - Total: {data.get('total', 0)}")
        for p in data.get("recommendations", [])[:3]:
            print(f"  → [{p['product_id']}] {p['name']} | Giá: {p['price']:,.0f}đ")

        # Popular products
        r = client.get(f"{BASE_URL}/api/recommend/popular?top_n=5")
        data = r.json()
        print(f"\n[Popular Products] - Total: {data.get('total', 0)}")
        for p in data.get("recommendations", [])[:3]:
            print(f"  → [{p['product_id']}] {p['name']}")


# ─────────────────────────────────────────────
# 2. SENTIMENT ANALYSIS TESTS
# ─────────────────────────────────────────────

def test_sentiment():
    print_section("💬  SENTIMENT ANALYSIS")

    test_cases = [
        {"text": "Sản phẩm rất đẹp, chất lượng tốt, giao hàng nhanh!", "rating": 5},
        {"text": "Hàng bị lỗi, giao hàng chậm, không hài lòng chút nào", "rating": 1},
        {"text": "Sản phẩm tạm được, bình thường", "rating": 3},
        {"text": "Không đẹp như hình, chất lượng kém hơn mong đợi", "rating": 2},
        {"text": "Tuyệt vời! Mình rất thích, sẽ mua lại lần sau ❤️", "rating": 5},
        {"text": "Cũng được, không có gì đặc biệt", "rating": 3},
    ]

    with httpx.Client(timeout=30) as client:
        # Kiểm tra trạng thái
        r = client.get(f"{BASE_URL}/api/sentiment/status")
        print_result("Sentiment Status", r.json())

        # Phân tích từng test case
        print("\n[Single Analysis Tests]")
        for case in test_cases:
            r = client.post(f"{BASE_URL}/api/sentiment/analyze", json=case)
            result = r.json()
            label = result["label"]
            score = result["score"]
            method = result["method"]
            emoji = "✅" if label == "POSITIVE" else ("❌" if label == "NEGATIVE" else "➖")
            print(f"  {emoji} [{label:8s}|{score:.2f}|{method}] \"{case['text'][:50]}\"")

        # Batch analysis
        print("\n[Batch Analysis]")
        batch_payload = {
            "reviews": [
                {"review_id": i + 1, "text": c["text"], "rating": c["rating"]}
                for i, c in enumerate(test_cases)
            ]
        }
        r = client.post(f"{BASE_URL}/api/sentiment/analyze/batch", json=batch_payload)
        data = r.json()
        print(f"  Total: {data['total']}")
        print(f"  Summary: {data['summary']}")

        # Product sentiment summary (product_id=1)
        print("\n[Product Sentiment Summary - Product #1]")
        r = client.get(f"{BASE_URL}/api/sentiment/product/1")
        data = r.json()
        if data.get("total_reviews", 0) > 0:
            print(f"  Total reviews: {data['total_reviews']}")
            print(f"  Avg rating: {data['avg_rating']}")
            print(f"  Overall: {data['overall_sentiment']} (score: {data['score']})")
            print(f"  Distribution: {data['sentiment_distribution']}")
        else:
            print("  Chưa có reviews cho sản phẩm này.")

        # Quick sentiment
        r = client.get(f"{BASE_URL}/api/sentiment/product/1/quick")
        print_result("Quick Sentiment - Product #1", r.json())


# ─────────────────────────────────────────────
# 3. INFO ENDPOINTS
# ─────────────────────────────────────────────

def test_info():
    print_section("ℹ️  INFO & ROADMAP")

    with httpx.Client(timeout=10) as client:
        r = client.get(f"{BASE_URL}/api/info/features")
        data = r.json()
        print(f"\n[Features] Phase: {data.get('phase')}")
        for f in data.get("features", []):
            status_icon = "✅" if f["status"] == "active" else ("🔜" if f["status"] == "planned" else "📋")
            print(f"  {status_icon} {f['name']} — {f['status']}")

        r = client.get(f"{BASE_URL}/api/info/roadmap")
        data = r.json()
        print("\n[Roadmap]")
        for phase in data.get("roadmap", []):
            print(f"  Phase {phase['phase']}: {phase['name']} — {phase['status']}")


# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────

if __name__ == "__main__":
    print("\n🌟 Sunny AI Service - Phase 2 Integration Test")
    print(f"   Target: {BASE_URL}")

    try:
        # Health check trước
        r = httpx.get(f"{BASE_URL}/api/health/", timeout=5)
        if r.status_code != 200:
            print("❌ Service chưa chạy! Hãy chạy: python main.py")
            exit(1)
        print("✅ Service đang chạy\n")
    except Exception:
        print("❌ Không kết nối được service!")
        print("   → Hãy chạy: python main.py")
        exit(1)

    try:
        test_info()
        test_recommendation()
        test_sentiment()
        print("\n" + "=" * 60)
        print("✅ Tất cả tests hoàn thành!")
        print(f"📖 Swagger UI: {BASE_URL}/docs")
        print("=" * 60)
    except Exception as e:
        print(f"\n❌ Lỗi khi test: {e}")
        raise
