"""
Sunny AI Service - Chatbot Service (v2)
- Tích hợp Google Gemini API (google-genai SDK mới)
- RAG: tải toàn bộ nội dung shop từ DB vào context khi khởi động
- Phát hiện ý định → truy vấn DB realtime cho products/orders/vouchers
"""

import logging
from typing import Optional
from datetime import datetime

from google import genai
from google.genai import types
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.config import settings

logger = logging.getLogger(__name__)


# =============================================
# Khung System Prompt tĩnh (thông tin cố định)
# =============================================
SYSTEM_PROMPT_BASE = """Bạn là **Sunny Assistant** 🌟 - trợ lý AI thân thiện của cửa hàng thời trang **Sunny**.

## Nhiệm vụ:
- Tư vấn sản phẩm, giải đáp thắc mắc về shop
- Tra cứu đơn hàng, voucher (dựa trên dữ liệu được cung cấp)
- Hướng dẫn chọn size, màu sắc, phối đồ

## Quy tắc trả lời:
1. **Luôn dùng tiếng Việt** thân thiện, nhiệt tình, có emoji phù hợp
2. **Ưu tiên dữ liệu thực tế** trong [SHOP DATA] và [CONTEXT] được cung cấp
3. **Không bịa** thông tin nếu không có trong dữ liệu
4. **Khi không biết** → "Em chưa có thông tin này, bạn vui lòng liên hệ hotline nhé!"
5. Luôn kết thúc bằng cách hỏi thêm 😊

## Bảng tư vấn size:
| Size | Cân nặng  | Chiều cao  |
|------|-----------|------------|
| XS   | < 45kg    | < 1m55     |
| S    | 45-52kg   | 1m55-1m60  |
| M    | 52-60kg   | 1m60-1m65  |
| L    | 60-68kg   | 1m65-1m72  |
| XL   | 68-75kg   | 1m72-1m78  |
| XXL  | > 75kg    | > 1m78     |

{shop_data}
"""


def build_system_prompt(shop_data: str = "") -> str:
    """Tạo system prompt với dữ liệu shop thực tế."""
    return SYSTEM_PROMPT_BASE.format(shop_data=shop_data)


class ChatbotService:
    """
    Chatbot AI sử dụng Google Gemini.
    - Tải dữ liệu shop từ DB khi khởi động (shop_context)
    - Với mỗi câu hỏi: tự động truy vấn thêm nếu cần (products/orders/vouchers)
    - Lưu lịch sử hội thoại theo session_id trong bộ nhớ
    """

    def __init__(self):
        self._sessions: dict[str, list] = {}
        self._client = None
        self._initialized = False
        self._use_openrouter = False
        self._shop_context = ""   # Dữ liệu shop load từ DB lúc startup

    # ─────────────────────────────────────────────
    # Khởi tạo
    # ─────────────────────────────────────────────

    def _init_gemini(self):
        """Khởi tạo AI backend client (lazy init)."""
        if self._initialized:
            return

        openrouter_api_key = settings.OPENROUTER_API_KEY
        if openrouter_api_key and openrouter_api_key.strip():
            self._use_openrouter = True
            self._initialized = True
            logger.info(f"✅ OpenRouter Chatbot khởi tạo thành công | model: {settings.OPENROUTER_MODEL}")
            return

        self._use_openrouter = False
        api_key = settings.GEMINI_API_KEY
        if not api_key or api_key == "your_gemini_api_key_here":
            logger.warning(
                "⚠️  GEMINI_API_KEY hoặc OPENROUTER_API_KEY chưa được cấu hình!\n"
                "   → Lấy key OpenRouter tại: https://openrouter.ai/keys\n"
                "   → Hoặc lấy key Gemini tại: https://aistudio.google.com/apikey\n"
                "   → Điền vào file ai-service/.env"
            )
            return

        try:
            self._client = genai.Client(api_key=api_key)
            self._initialized = True
            logger.info(f"✅ Gemini Chatbot khởi tạo thành công | model: {settings.CHATBOT_MODEL}")
        except Exception as e:
            logger.error(f"❌ Không thể khởi tạo Gemini Client: {e}")

    def load_shop_data(self, db: Session):
        """
        Tải toàn bộ dữ liệu shop từ DB vào context.
        Gọi 1 lần khi service startup. AI sẽ biết nội dung shop.
        """
        # Khởi tạo Gemini ngay khi load shop data (không chờ request đầu tiên)
        self._init_gemini()

        logger.info("📚 Đang tải dữ liệu shop vào chatbot context...")
        parts = []

        # 1. Danh mục sản phẩm
        try:
            rows = db.execute(text(
                "SELECT name, description FROM categories WHERE is_active = TRUE ORDER BY name"
            )).fetchall()
            if rows:
                cat_lines = ["## Danh mục sản phẩm của shop:"]
                for r in rows:
                    desc = f" - {r.description}" if r.description else ""
                    cat_lines.append(f"- {r.name}{desc}")
                parts.append("\n".join(cat_lines))
        except Exception as e:
            logger.warning(f"Không thể tải categories: {e}")

        # 2. Tất cả sản phẩm đang bán
        try:
            rows = db.execute(text("""
                SELECT p.name, p.price, p.sale_price, p.brand,
                       p.stock_quantity, p.is_featured, p.is_new,
                       p.material_and_care,
                       GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ') as categories,
                       GROUP_CONCAT(DISTINCT pv.size ORDER BY pv.size SEPARATOR '/') as sizes,
                       GROUP_CONCAT(DISTINCT pv.color ORDER BY pv.color SEPARATOR ', ') as colors
                FROM products p
                LEFT JOIN product_category_assignment pca ON p.id = pca.product_id
                LEFT JOIN categories c ON pca.category_id = c.id
                LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.is_active = TRUE
                WHERE p.is_active = TRUE
                GROUP BY p.id
                ORDER BY p.is_featured DESC, p.created_at DESC
                LIMIT 50
            """)).fetchall()

            if rows:
                prod_lines = ["## Danh sách sản phẩm đang bán:"]
                for r in rows:
                    price = f"{int(r.price):,}đ"
                    sale = f" | **Sale: {int(r.sale_price):,}đ**" if r.sale_price else ""
                    stock = "✅ Còn hàng" if r.stock_quantity > 0 else "❌ Hết hàng"
                    brand = f" | Thương hiệu: {r.brand}" if r.brand else ""
                    cats = f" | [{r.categories}]" if r.categories else ""
                    sizes = f" | Size: {r.sizes}" if r.sizes else ""
                    colors = f" | Màu: {r.colors}" if r.colors else ""
                    tags = []
                    if r.is_featured:
                        tags.append("⭐ Nổi bật")
                    if r.is_new:
                        tags.append("🆕 Mới")
                    tag_str = f" | {', '.join(tags)}" if tags else ""
                    prod_lines.append(
                        f"- **{r.name}**: {price}{sale}{brand}{cats}{sizes}{colors} | {stock}{tag_str}"
                    )
                parts.append("\n".join(prod_lines))
        except Exception as e:
            logger.warning(f"Không thể tải products: {e}")

        # 3. Chính sách shop (từ system_configs nếu có)
        try:
            rows = db.execute(text(
                "SELECT cfg_key, config_value FROM system_configs WHERE cfg_group = 'SHOP'"
            )).fetchall()
            if rows:
                policy_lines = ["## Thông tin & Chính sách shop:"]
                for r in rows:
                    policy_lines.append(f"- **{r.cfg_key}**: {r.config_value}")
                parts.append("\n".join(policy_lines))
        except Exception as e:
            logger.debug(f"Không có system_configs: {e}")

        # 4. Thống kê nhanh
        try:
            total_products = db.execute(text(
                "SELECT COUNT(*) FROM products WHERE is_active = TRUE"
            )).scalar()
            total_categories = db.execute(text(
                "SELECT COUNT(*) FROM categories WHERE is_active = TRUE"
            )).scalar()
            parts.insert(0,
                f"## Tổng quan shop Sunny:\n"
                f"- Tổng sản phẩm đang bán: **{total_products} sản phẩm**\n"
                f"- Số danh mục: **{total_categories} danh mục**\n"
                f"- Chính sách đổi trả: **7 ngày** kể từ ngày nhận hàng\n"
                f"- Giao hàng: **Toàn quốc**, phí ship 20.000đ - 40.000đ\n"
                f"- Thanh toán: **COD** hoặc **Chuyển khoản ngân hàng**\n"
                f"- Hotline: **1900-xxxx** | Email: **sunny@example.com**"
            )
        except Exception as e:
            logger.warning(f"Không thể tải stats: {e}")

        self._shop_context = "\n\n".join(parts) if parts else ""

        if self._shop_context:
            logger.info(
                f"✅ Đã tải dữ liệu shop vào chatbot context "
                f"({len(self._shop_context)} ký tự)"
            )
        else:
            logger.warning("⚠️ Không có dữ liệu shop (DB rỗng hoặc lỗi kết nối)")

    # ─────────────────────────────────────────────
    # DB Query Helpers (realtime cho từng câu hỏi)
    # ─────────────────────────────────────────────

    def _search_products(self, db: Session, keyword: str, limit: int = 8) -> str:
        """Tìm kiếm sản phẩm theo keyword (realtime)."""
        try:
            rows = db.execute(text("""
                SELECT p.name, p.price, p.sale_price, p.stock_quantity, p.brand,
                       GROUP_CONCAT(DISTINCT pv.size ORDER BY pv.size SEPARATOR '/') as sizes,
                       GROUP_CONCAT(DISTINCT pv.color ORDER BY pv.color SEPARATOR ', ') as colors
                FROM products p
                LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.is_active = TRUE
                WHERE p.is_active = TRUE
                  AND (p.name LIKE :kw OR p.description LIKE :kw OR p.brand LIKE :kw)
                GROUP BY p.id
                ORDER BY p.is_featured DESC, p.stock_quantity DESC
                LIMIT :limit
            """), {"kw": f"%{keyword}%", "limit": limit}).fetchall()

            if not rows:
                return f'Không tìm thấy sản phẩm nào phù hợp với "{keyword}".'

            lines = [f'🔍 **Tìm kiếm "{keyword}" - {len(rows)} kết quả:**']
            for r in rows:
                price = f"{int(r.price):,}đ"
                sale = f" (sale: **{int(r.sale_price):,}đ**)" if r.sale_price else ""
                stock = "✅ Còn" if r.stock_quantity > 0 else "❌ Hết"
                sizes = f" | Size: {r.sizes}" if r.sizes else ""
                colors = f" | Màu: {r.colors}" if r.colors else ""
                lines.append(f"- **{r.name}**: {price}{sale}{sizes}{colors} | {stock}")
            return "\n".join(lines)
        except Exception as e:
            logger.error(f"Lỗi search products: {e}")
            return ""

    def _get_order_context(self, db: Session, user_id: int) -> str:
        """Lấy lịch sử đơn hàng của user (realtime)."""
        try:
            rows = db.execute(text("""
                SELECT o.order_number, o.total_amount, o.status,
                       o.payment_status, o.payment_method, o.created_at,
                       GROUP_CONCAT(oi.product_name ORDER BY oi.id SEPARATOR ', ') as items
                FROM orders o
                LEFT JOIN order_items oi ON o.id = oi.order_id
                WHERE o.user_id = :uid
                GROUP BY o.id
                ORDER BY o.created_at DESC
                LIMIT 5
            """), {"uid": user_id}).fetchall()

            if not rows:
                return "Bạn chưa có đơn hàng nào."

            status_map = {
                "PENDING": "⏳ Chờ xác nhận",
                "PROCESSING": "🔄 Đang xử lý",
                "SHIPPING": "🚚 Đang giao",
                "DELIVERED": "✅ Đã giao",
                "CANCELLED": "❌ Đã hủy",
                "RETURNED": "↩️ Đã trả hàng",
            }
            lines = [f"📋 **{len(rows)} đơn hàng gần nhất:**"]
            for r in rows:
                status = status_map.get(r.status, r.status)
                date = r.created_at.strftime("%d/%m/%Y") if r.created_at else "N/A"
                items_str = f" | Sản phẩm: {r.items}" if r.items else ""
                lines.append(
                    f"- **#{r.order_number}** | {int(r.total_amount):,}đ | {status} | {date}{items_str}"
                )
            return "\n".join(lines)
        except Exception as e:
            logger.error(f"Lỗi query orders: {e}")
            return ""

    def _get_vouchers_context(self, db: Session) -> str:
        """Lấy voucher đang hoạt động (realtime)."""
        try:
            rows = db.execute(text("""
                SELECT code, description, discount_type, discount_value,
                       min_order_amount, max_discount_amount, end_date, usage_limit, usage_count
                FROM vouchers
                WHERE is_active = TRUE AND end_date >= :now AND start_date <= :now
                ORDER BY discount_value DESC
                LIMIT 8
            """), {"now": datetime.now()}).fetchall()

            if not rows:
                return "Hiện tại không có voucher nào đang hoạt động."

            lines = ["🎫 **Voucher đang có hiệu lực:**"]
            for r in rows:
                discount = (
                    f"Giảm {int(r.discount_value)}%"
                    if r.discount_type == "PERCENTAGE"
                    else f"Giảm {int(r.discount_value):,}đ"
                )
                if r.max_discount_amount and r.discount_type == "PERCENTAGE":
                    discount += f" (tối đa {int(r.max_discount_amount):,}đ)"
                min_order = (
                    f" | Đơn tối thiểu: {int(r.min_order_amount):,}đ"
                    if r.min_order_amount else ""
                )
                expire = r.end_date.strftime("%d/%m/%Y") if r.end_date else ""
                remain = ""
                if r.usage_limit:
                    remain = f" | Còn {r.usage_limit - r.usage_count} lượt"
                desc = f" - {r.description}" if r.description else ""
                lines.append(
                    f"- **{r.code}**: {discount}{min_order} | HSD: {expire}{remain}{desc}"
                )
            return "\n".join(lines)
        except Exception as e:
            logger.error(f"Lỗi query vouchers: {e}")
            return ""

    # ─────────────────────────────────────────────
    # Phát hiện ý định người dùng
    # ─────────────────────────────────────────────

    def _detect_intent(self, message: str) -> dict:
        """Phân tích câu hỏi để biết cần query thêm gì từ DB."""
        msg = message.lower()

        intent = {
            "search_product": "",      # keyword tìm sản phẩm
            "query_orders": False,
            "query_vouchers": False,
        }

        # Từ khoá sản phẩm
        product_triggers = [
            "sản phẩm", "áo", "quần", "váy", "đầm", "hoodie", "thun", "jean",
            "sơ mi", "polo", "khoác", "jacket", "mua", "tìm", "giá bao nhiêu",
            "còn hàng", "hết hàng", "bán", "có không", "màu", "size", "outfit"
        ]
        if any(t in msg for t in product_triggers):
            # Lấy keyword tìm kiếm từ câu hỏi
            search_kws = [
                "áo thun", "áo hoodie", "áo sơ mi", "áo polo", "áo khoác",
                "quần jean", "quần tây", "quần short", "quần jogger",
                "váy", "đầm", "chân váy", "đồ thể thao", "pyjama",
            ]
            for kw in search_kws:
                if kw in msg:
                    intent["search_product"] = kw
                    break
            if not intent["search_product"]:
                # Tìm kiếm chung - lấy từ câu hỏi
                for word in msg.split():
                    if len(word) >= 3 and word not in [
                        "shop", "bán", "có", "không", "cho", "tôi", "mình",
                        "bạn", "hàng", "giá", "mua"
                    ]:
                        intent["search_product"] = word
                        break

        # Đơn hàng
        if any(t in msg for t in [
            "đơn hàng", "đơn của", "order", "theo dõi", "tracking",
            "giao hàng", "đã đặt", "chờ xác nhận", "tôi đặt"
        ]):
            intent["query_orders"] = True

        # Voucher
        if any(t in msg for t in [
            "voucher", "mã giảm", "khuyến mãi", "discount", "coupon",
            "ưu đãi", "giảm giá", "mã code", "mã khuyến mãi", "có mã không"
        ]):
            intent["query_vouchers"] = True

        return intent

    # ─────────────────────────────────────────────
    # Hàm chính: Chat
    # ─────────────────────────────────────────────

    def chat(
        self,
        session_id: str,
        message: str,
        db: Optional[Session] = None,
        user_id: Optional[int] = None
    ) -> dict:
        """Xử lý tin nhắn, trả về phản hồi từ Gemini."""
        self._init_gemini()

        if not self._initialized:
            return {
                "reply": (
                    "⚠️ Chatbot chưa được cấu hình API key.\n\n"
                    "**Hướng dẫn cho admin:**\n"
                    "1. Cấu hình `OPENROUTER_API_KEY` (khuyên dùng) hoặc `GEMINI_API_KEY` trong file `ai-service/.env`\n"
                    "2. Restart lại AI service"
                ),
                "session_id": session_id,
                "message_count": 0,
            }

        # Lấy / khởi tạo lịch sử
        if session_id not in self._sessions:
            self._sessions[session_id] = []
        history = self._sessions[session_id]

        # ─── Build realtime context từ DB ───
        realtime_context_parts = []
        if db:
            intent = self._detect_intent(message)

            if intent["search_product"]:
                result = self._search_products(db, intent["search_product"])
                if result:
                    realtime_context_parts.append(result)

            if intent["query_orders"] and user_id:
                result = self._get_order_context(db, user_id)
                if result:
                    realtime_context_parts.append(result)

            if intent["query_vouchers"]:
                result = self._get_vouchers_context(db)
                if result:
                    realtime_context_parts.append(result)

        # ─── Ghép context vào message ───
        full_message = message
        if realtime_context_parts:
            ctx = "\n\n".join(realtime_context_parts)
            full_message = (
                f"{message}\n\n"
                f"[CONTEXT - Dữ liệu thực tế từ hệ thống:\n{ctx}]"
            )

        # ─── Gọi Gemini API ───
        try:
            # System prompt đã có dữ liệu shop (được load lúc startup)
            system_prompt = build_system_prompt(
                shop_data=f"\n## Dữ liệu shop Sunny (cập nhật từ DB):\n{self._shop_context}"
                if self._shop_context else ""
            )

            if self._use_openrouter:
                import httpx
                
                # Chuyển đổi lịch sử sang chuẩn OpenAI
                messages = [{"role": "system", "content": system_prompt}]
                for msg in history:
                    role = "user" if msg["role"] == "user" else "assistant"
                    messages.append({"role": role, "content": msg["parts"][0]})
                messages.append({"role": "user", "content": full_message})
                
                payload = {
                    "model": settings.OPENROUTER_MODEL,
                    "messages": messages,
                    "temperature": 0.75,
                    "max_tokens": 1200
                }
                
                headers = {
                    "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "Sunny Assistant",
                    "Content-Type": "application/json"
                }
                
                response = httpx.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    json=payload,
                    headers=headers,
                    timeout=60.0
                )
                
                if response.status_code != 200:
                    raise Exception(f"OpenRouter API error: {response.status_code} - {response.text}")
                    
                res_data = response.json()
                reply = res_data["choices"][0]["message"]["content"]
            else:
                # Build history
                history_contents = []
                for msg in history:
                    history_contents.append(
                        types.Content(
                            role=msg["role"],
                            parts=[types.Part(text=msg["parts"][0])]
                        )
                    )

                response = self._client.models.generate_content(
                    model=settings.CHATBOT_MODEL,
                    contents=history_contents + [
                        types.Content(role="user", parts=[types.Part(text=full_message)])
                    ],
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        temperature=0.75,
                        max_output_tokens=1200,
                    )
                )
                reply = response.text

            # Lưu lịch sử (chỉ lưu tin gốc, không lưu context DB)
            history.append({"role": "user",  "parts": [message]})
            history.append({"role": "model", "parts": [reply]})

            # Trim lịch sử
            max_turns = settings.CHATBOT_MAX_HISTORY * 2
            if len(history) > max_turns:
                self._sessions[session_id] = history[-max_turns:]

            return {
                "reply": reply,
                "session_id": session_id,
                "message_count": len(self._sessions[session_id]) // 2,
            }

        except Exception as e:
            logger.error(f"❌ Lỗi Chatbot API: {type(e).__name__}: {e}")
            # Trả về lỗi chi tiết để debug dễ hơn
            error_hint = str(e)
            if "API_KEY" in error_hint.upper() or "invalid" in error_hint.lower():
                user_msg = "❌ API key không hợp lệ. Admin vui lòng kiểm tra GEMINI_API_KEY hoặc OPENROUTER_API_KEY trong file .env"
            elif "quota" in error_hint.lower() or "429" in error_hint:
                user_msg = "⏳ Chatbot đang bận, vui lòng thử lại sau 1 phút!"
            else:
                user_msg = f"😔 Xin lỗi, em gặp lỗi kỹ thuật. Bạn thử lại nhé! (Lỗi: {type(e).__name__})"
            return {
                "reply": user_msg,
                "session_id": session_id,
                "message_count": len(history) // 2,
            }

    # ─────────────────────────────────────────────
    # Utilities
    # ─────────────────────────────────────────────

    def get_history(self, session_id: str) -> list[dict]:
        history = self._sessions.get(session_id, [])
        return [
            {"role": "user" if m["role"] == "user" else "assistant",
             "content": m["parts"][0] if m["parts"] else ""}
            for m in history
        ]

    def clear_session(self, session_id: str) -> bool:
        if session_id in self._sessions:
            del self._sessions[session_id]
            return True
        return False

    def get_stats(self) -> dict:
        return {
            "active_sessions": len(self._sessions),
            "model": settings.OPENROUTER_MODEL if self._use_openrouter else settings.CHATBOT_MODEL,
            "backend": "OpenRouter" if self._use_openrouter else "Gemini",
            "initialized": self._initialized,
            "shop_data_loaded": bool(self._shop_context),
            "shop_data_size": len(self._shop_context),
            "max_history_per_session": settings.CHATBOT_MAX_HISTORY,
        }


# Singleton
chatbot_service = ChatbotService()
