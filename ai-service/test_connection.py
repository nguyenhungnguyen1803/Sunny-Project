"""
Sunny AI Service - Test Connection Script
Chạy script này để kiểm tra kết nối Database trước khi start service
"""

import sys
import os

# Thêm thư mục gốc vào path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings
from app.db.database import check_db_connection, engine
from sqlalchemy import text


def test_connection():
    print("=" * 55)
    print("🧪 Sunny AI Service - Kiểm tra kết nối")
    print("=" * 55)
    print(f"   Database: {settings.DB_NAME}")
    print(f"   Host: {settings.DB_HOST}:{settings.DB_PORT}")
    print(f"   User: {settings.DB_USER}")
    print("=" * 55)

    # Test kết nối cơ bản
    connected = check_db_connection()
    if not connected:
        print("\n❌ THẤT BẠI: Không thể kết nối DB.")
        print("   Hãy kiểm tra:")
        print("   1. MySQL đang chạy chưa?")
        print("   2. File .env đã điền đúng DB_PASSWORD chưa?")
        print("   3. Database sunny_db đã được tạo chưa?")
        sys.exit(1)

    # Test đọc dữ liệu từ các bảng chính
    print("\n📊 Kiểm tra dữ liệu trong Database:")
    tables_to_check = [
        ("users", "Người dùng"),
        ("products", "Sản phẩm"),
        ("orders", "Đơn hàng"),
        ("reviews", "Đánh giá"),
        ("categories", "Danh mục"),
    ]

    with engine.connect() as conn:
        for table, label in tables_to_check:
            try:
                result = conn.execute(text(f"SELECT COUNT(*) as count FROM {table}"))
                count = result.fetchone()[0]
                print(f"   ✅ {label} ({table}): {count} bản ghi")
            except Exception as e:
                print(f"   ❌ {label} ({table}): Lỗi - {e}")

    print("\n" + "=" * 55)
    print("🎉 Kết nối thành công! AI Service sẵn sàng.")
    print(f"   Chạy: python main.py")
    print(f"   Swagger UI: http://localhost:{settings.AI_PORT}/docs")
    print("=" * 55)


if __name__ == "__main__":
    test_connection()
