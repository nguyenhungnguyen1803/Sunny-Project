<template>
  <div class="tracking-page">
    <!-- Hero Search Section -->
    <div class="tracking-hero">
      <div class="hero-bg-pattern"></div>
      <div class="container py-5">
        <div class="row justify-content-center">
          <div class="col-lg-7 text-center">
            <div class="tracking-icon-wrap mx-auto mb-4">
              <i class="bi bi-truck"></i>
            </div>
            <h1 class="tracking-title mb-2">TRA CỨU ĐƠN HÀNG</h1>
            <p class="tracking-subtitle mb-5">Nhập mã đơn hàng để xem trạng thái và chi tiết giao hàng</p>

            <!-- Search Form -->
            <form class="tracking-search-form" @submit.prevent="trackOrder" id="trackingSearchForm">
              <div class="search-input-group">
                <i class="bi bi-search search-prefix-icon"></i>
                <input
                  id="orderNumberInput"
                  v-model="searchCode"
                  type="text"
                  class="tracking-search-input"
                  placeholder="Nhập mã đơn hàng (VD: SUN-00000000000000-XXXXXX)"
                  autocomplete="off"
                  @keyup.enter="trackOrder"
                />
                <button
                  id="trackOrderBtn"
                  type="submit"
                  class="tracking-search-btn"
                  :disabled="loading || !searchCode.trim()"
                >
                  <span v-if="!loading">Tra Cứu</span>
                  <span v-else><i class="bi bi-arrow-repeat spin-icon me-1"></i>Đang tìm...</span>
                </button>
              </div>
              <p v-if="error" class="error-msg mt-3 mb-0">
                <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Section -->
    <div class="container py-5" v-if="order">
      <div class="row justify-content-center">
        <div class="col-lg-9">

          <!-- Order Header Card -->
          <div class="order-header-card mb-4 animate-up">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div class="order-number-label mb-1">Mã đơn hàng</div>
                <div class="order-number-value">#{{ order.orderNumber }}</div>
                <div class="order-date mt-2">
                  <i class="bi bi-calendar3 me-1 text-muted"></i>
                  <span class="text-muted small">Đặt ngày {{ formatDate(order.createdAt) }}</span>
                </div>
              </div>
              <div class="text-end">
                <span class="status-badge-lg" :class="statusClass(order.status)">
                  <i :class="statusIcon(order.status)" class="me-2"></i>
                  {{ statusLabel(order.status) }}
                </span>
                <div class="mt-2">
                  <span class="payment-badge" :class="paymentStatusClass(order.paymentStatus)">
                    <i class="bi bi-credit-card me-1"></i>
                    {{ paymentStatusLabel(order.paymentStatus) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Progress Timeline -->
          <div class="timeline-card mb-4 animate-up" style="animation-delay:0.1s">
            <h6 class="section-label mb-4">
              <i class="bi bi-diagram-3 me-2"></i>TIẾN TRÌNH ĐƠN HÀNG
            </h6>
            <div class="order-timeline">
              <div
                v-for="(step, i) in timelineSteps"
                :key="i"
                class="timeline-step"
                :class="{ active: step.active, done: step.done, current: step.current }"
              >
                <div class="step-icon-wrap">
                  <i :class="step.icon"></i>
                </div>
                <div class="step-line" v-if="i < timelineSteps.length - 1"></div>
                <div class="step-label">{{ step.label }}</div>
              </div>
            </div>
          </div>

          <div class="row g-4">
            <!-- Shipping Info -->
            <div class="col-md-6">
              <div class="info-card animate-up" style="animation-delay:0.15s">
                <h6 class="section-label mb-3">
                  <i class="bi bi-geo-alt me-2"></i>THÔNG TIN GIAO HÀNG
                </h6>
                <div class="info-row">
                  <span class="info-label">Người nhận</span>
                  <span class="info-value fw-bold">{{ order.shippingName }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Số điện thoại</span>
                  <span class="info-value">{{ order.shippingPhone }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Địa chỉ</span>
                  <span class="info-value">{{ order.shippingAddressText }}</span>
                </div>
                <div class="info-row" v-if="order.note">
                  <span class="info-label">Ghi chú</span>
                  <span class="info-value fst-italic text-muted">{{ order.note }}</span>
                </div>
              </div>
            </div>

            <!-- Payment Summary -->
            <div class="col-md-6">
              <div class="info-card animate-up" style="animation-delay:0.2s">
                <h6 class="section-label mb-3">
                  <i class="bi bi-receipt me-2"></i>THANH TOÁN
                </h6>
                <div class="info-row">
                  <span class="info-label">Phương thức</span>
                  <span class="info-value">{{ paymentMethodLabel(order.paymentMethod) }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Tạm tính</span>
                  <span class="info-value">{{ formatPrice(order.subtotal) }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Phí vận chuyển</span>
                  <span class="info-value">{{ formatPrice(order.shippingFee) }}</span>
                </div>
                <div class="info-row" v-if="order.discountAmount > 0">
                  <span class="info-label">Giảm giá</span>
                  <span class="info-value text-danger">-{{ formatPrice(order.discountAmount) }}</span>
                </div>
                <div class="info-row total-row mt-2 pt-2">
                  <span class="info-label fw-bold">Tổng cộng</span>
                  <span class="info-value total-amount">{{ formatPrice(order.totalAmount) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Items -->
          <div class="items-card mt-4 animate-up" style="animation-delay:0.25s">
            <h6 class="section-label mb-4">
              <i class="bi bi-box-seam me-2"></i>SẢN PHẨM ({{ order.items?.length || 0 }} sản phẩm)
            </h6>
            <div class="order-items-list">
              <div
                v-for="(item, index) in order.items"
                :key="index"
                class="order-item-row"
              >
                <div class="item-img-wrap">
                  <img
                    v-if="item.imageUrl"
                    :src="item.imageUrl"
                    :alt="item.productName"
                    class="item-img"
                  />
                  <div v-else class="item-img-placeholder">
                    <i class="bi bi-image"></i>
                  </div>
                </div>
                <div class="item-info flex-grow-1">
                  <div class="item-name">{{ item.productName }}</div>
                  <div class="item-meta">
                    <span v-if="item.size" class="item-tag">Size: {{ item.size }}</span>
                    <span v-if="item.color" class="item-tag">Màu: {{ item.color }}</span>
                    <span class="item-tag muted">x{{ item.quantity }}</span>
                  </div>
                </div>
                <div class="item-price-col text-end">
                  <div class="item-total">{{ formatPrice(item.totalPrice) }}</div>
                  <div class="item-unit-price text-muted small">{{ formatPrice(item.price) }} / cái</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="text-center mt-5 animate-up" style="animation-delay:0.3s">
            <button class="btn-track-again me-3" @click="resetSearch">
              <i class="bi bi-arrow-left me-2"></i>Tra cứu đơn khác
            </button>
            <router-link to="/products" class="btn-continue-shop">
              Tiếp tục mua hàng <i class="bi bi-arrow-right ms-2"></i>
            </router-link>
          </div>

        </div>
      </div>
    </div>

    <!-- Empty state when searched but nothing found -->
    <div class="container py-5" v-if="searched && !order && !loading">
      <div class="row justify-content-center">
        <div class="col-lg-6 text-center">
          <div class="empty-state animate-up">
            <div class="empty-icon-wrap mx-auto mb-4">
              <i class="bi bi-search"></i>
            </div>
            <h4 class="fw-bold mb-2">Không tìm thấy đơn hàng</h4>
            <p class="text-muted mb-4">Vui lòng kiểm tra lại mã đơn hàng. Mã đơn hàng được gửi trong email xác nhận đặt hàng.</p>
            <button class="btn-track-again" @click="resetSearch">Thử lại</button>
          </div>
        </div>
      </div>
    </div>

    <!-- How it works section (shown when no search yet) -->
    <div class="container py-5" v-if="!searched && !order">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="how-it-works">
            <h5 class="text-center fw-800 ls-wide text-uppercase mb-5" style="color:#1a1a1a; letter-spacing:0.1em;">Hướng dẫn tra cứu</h5>
            <div class="row g-4 text-center">
              <div class="col-md-4">
                <div class="how-step">
                  <div class="how-icon-wrap">
                    <i class="bi bi-envelope-open"></i>
                  </div>
                  <h6 class="fw-bold mt-3 mb-2">1. Kiểm tra email</h6>
                  <p class="text-muted small">Mở email xác nhận đặt hàng từ Sunny để lấy mã đơn hàng</p>
                </div>
              </div>
              <div class="col-md-4">
                <div class="how-step">
                  <div class="how-icon-wrap">
                    <i class="bi bi-input-cursor-text"></i>
                  </div>
                  <h6 class="fw-bold mt-3 mb-2">2. Nhập mã đơn</h6>
                  <p class="text-muted small">Điền mã đơn hàng vào ô tìm kiếm phía trên và nhấn Tra Cứu</p>
                </div>
              </div>
              <div class="col-md-4">
                <div class="how-step">
                  <div class="how-icon-wrap">
                    <i class="bi bi-truck"></i>
                  </div>
                  <h6 class="fw-bold mt-3 mb-2">3. Xem trạng thái</h6>
                  <p class="text-muted small">Thông tin chi tiết đơn hàng và trạng thái giao hàng sẽ hiện ra</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import api from '../../services/axios';

const route = useRoute();
const searchCode = ref(route.query.order || '');
const order = ref(null);
const loading = ref(false);
const error = ref('');
const searched = ref(false);

const trackOrder = async () => {
  if (!searchCode.value.trim()) return;
  loading.value = true;
  error.value = '';
  order.value = null;
  searched.value = false;

  try {
    const res = await api.get(`/public/orders/${encodeURIComponent(searchCode.value.trim())}`);
    if (res.data.success) {
      order.value = res.data.order;
    } else {
      error.value = res.data.message || 'Không tìm thấy đơn hàng!';
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'Không tìm thấy đơn hàng! Vui lòng kiểm tra lại mã đơn hàng.';
  } finally {
    loading.value = false;
    searched.value = true;
  }
};

const resetSearch = () => {
  order.value = null;
  searched.value = false;
  error.value = '';
  searchCode.value = '';
};

// Auto-search if query param present
if (searchCode.value) {
  trackOrder();
}

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const STATUS_MAP = {
  PENDING:    { label: 'Chờ xác nhận',   icon: 'bi bi-hourglass-split', cls: 'status-pending' },
  CONFIRMED:  { label: 'Đã xác nhận',    icon: 'bi bi-check-circle',    cls: 'status-confirmed' },
  PROCESSING: { label: 'Đang xử lý',     icon: 'bi bi-gear',            cls: 'status-processing' },
  SHIPPING:   { label: 'Đang giao hàng', icon: 'bi bi-truck',           cls: 'status-shipping' },
  DELIVERED:  { label: 'Đã giao hàng',   icon: 'bi bi-check2-all',      cls: 'status-delivered' },
  CANCELLED:  { label: 'Đã hủy',         icon: 'bi bi-x-circle',        cls: 'status-cancelled' },
  RETURNED:   { label: 'Đã hoàn hàng',   icon: 'bi bi-arrow-return-left', cls: 'status-returned' },
};

const PAYMENT_STATUS_MAP = {
  PENDING:    { label: 'Chờ thanh toán', cls: 'pay-pending' },
  PAID:       { label: 'Đã thanh toán',  cls: 'pay-paid' },
  FAILED:     { label: 'Thanh toán lỗi', cls: 'pay-failed' },
  REFUNDED:   { label: 'Đã hoàn tiền',   cls: 'pay-refunded' },
};

const PAYMENT_METHOD_MAP = {
  COD:     'Thanh toán khi nhận hàng (COD)',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng',
  VNPAY:   'Thanh toán VNPay',
  MOMO:    'Ví MoMo',
  ZALOPAY: 'ZaloPay',
};

const statusLabel  = (s) => STATUS_MAP[s]?.label || s;
const statusIcon   = (s) => STATUS_MAP[s]?.icon  || 'bi bi-circle';
const statusClass  = (s) => STATUS_MAP[s]?.cls   || '';
const paymentStatusLabel = (s) => PAYMENT_STATUS_MAP[s]?.label || s;
const paymentStatusClass = (s) => PAYMENT_STATUS_MAP[s]?.cls   || '';
const paymentMethodLabel = (m) => PAYMENT_METHOD_MAP[m] || m;

const TIMELINE_ORDER = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED'];

const timelineSteps = computed(() => {
  if (!order.value) return [];
  const current = order.value.status;
  const isCancelled = current === 'CANCELLED' || current === 'RETURNED';

  if (isCancelled) {
    return [
      { label: 'Đặt hàng',   icon: 'bi bi-bag-check',   done: true,  active: false, current: false },
      { label: 'Đã hủy',     icon: 'bi bi-x-circle',    done: false, active: true,  current: true  },
    ];
  }

  const currentIdx = TIMELINE_ORDER.indexOf(current);
  return [
    { label: 'Đặt hàng',       icon: 'bi bi-bag-check',     done: currentIdx > 0,  active: currentIdx >= 0, current: currentIdx === 0 },
    { label: 'Xác nhận',       icon: 'bi bi-check-circle',  done: currentIdx > 1,  active: currentIdx >= 1, current: currentIdx === 1 },
    { label: 'Xử lý',          icon: 'bi bi-gear',           done: currentIdx > 2,  active: currentIdx >= 2, current: currentIdx === 2 },
    { label: 'Đang giao',      icon: 'bi bi-truck',          done: currentIdx > 3,  active: currentIdx >= 3, current: currentIdx === 3 },
    { label: 'Hoàn thành',     icon: 'bi bi-check2-all',     done: false,           active: currentIdx >= 4, current: currentIdx === 4 },
  ];
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

* { font-family: 'Plus Jakarta Sans', sans-serif; }

.tracking-page {
  background: #f7f8fa;
  min-height: 100vh;
}

/* ── Hero ── */
.tracking-hero {
  background: linear-gradient(135deg, #0f0f0f 0%, #1a2a1a 50%, #0d1f0d 100%);
  position: relative;
  overflow: hidden;
  padding: 60px 0 70px;
}

.hero-bg-pattern {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 20% 50%, rgba(40,167,69,0.12) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(40,167,69,0.08) 0%, transparent 40%),
    radial-gradient(circle at 60% 80%, rgba(255,255,255,0.03) 0%, transparent 40%);
  pointer-events: none;
}

.tracking-icon-wrap {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #28a745, #20c997);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: white;
  box-shadow: 0 15px 40px rgba(40,167,69,0.4);
  animation: floatIcon 3s ease-in-out infinite;
}

@keyframes floatIcon {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}

.tracking-title {
  font-size: clamp(1.6rem, 4vw, 2.5rem);
  font-weight: 800;
  color: white;
  letter-spacing: 0.15em;
}

.tracking-subtitle {
  color: rgba(255,255,255,0.6);
  font-size: 1rem;
}

/* ── Search Form ── */
.search-input-group {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 100px;
  padding: 6px 6px 6px 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
  transition: box-shadow 0.3s;
}

.search-input-group:focus-within {
  box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 0 3px rgba(40,167,69,0.3);
}

.search-prefix-icon {
  color: #aaa;
  font-size: 1rem;
  margin-right: 12px;
  flex-shrink: 0;
}

.tracking-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.95rem;
  font-weight: 500;
  color: #1a1a1a;
  font-family: 'Plus Jakarta Sans', sans-serif;
  min-width: 0;
  background: transparent;
  letter-spacing: 0.05em;
}

.tracking-search-input::placeholder { color: #bbb; font-weight: 400; }

.tracking-search-btn {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
  border: none;
  border-radius: 100px;
  padding: 12px 32px;
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  white-space: nowrap;
  transition: all 0.3s;
  cursor: pointer;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.tracking-search-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #218838, #17a2b8);
  transform: translateX(3px);
  box-shadow: 0 4px 20px rgba(40,167,69,0.4);
}

.tracking-search-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.error-msg {
  color: #ff6b6b;
  font-size: 0.85rem;
  font-weight: 600;
}

.spin-icon { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Cards ── */
.order-header-card,
.timeline-card,
.info-card,
.items-card {
  background: white;
  border-radius: 20px;
  padding: 28px 32px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  border: 1px solid rgba(0,0,0,0.04);
}

.order-number-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: #999;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.order-number-value {
  font-size: 1.6rem;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: 0.05em;
}

/* Status badges */
.status-badge-lg {
  display: inline-flex;
  align-items: center;
  padding: 8px 20px;
  border-radius: 100px;
  font-weight: 700;
  font-size: 0.85rem;
}

.status-pending    { background: #fff3cd; color: #856404; }
.status-confirmed  { background: #cce5ff; color: #004085; }
.status-processing { background: #e2d9f3; color: #4a2c82; }
.status-shipping   { background: #d1ecf1; color: #0c5460; }
.status-delivered  { background: #d4edda; color: #155724; }
.status-cancelled  { background: #f8d7da; color: #721c24; }
.status-returned   { background: #ffeaa7; color: #6c5ce7; }

.payment-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 100px;
}
.pay-pending  { background: #fff3cd; color: #856404; }
.pay-paid     { background: #d4edda; color: #155724; }
.pay-failed   { background: #f8d7da; color: #721c24; }
.pay-refunded { background: #cce5ff; color: #004085; }

/* ── Timeline ── */
.section-label {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  color: #999;
  text-transform: uppercase;
}

.order-timeline {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  position: relative;
  padding: 0 10px;
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  z-index: 1;
}

.step-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  background: #f0f0f0;
  color: #ccc;
  border: 3px solid #eee;
  transition: all 0.4s;
  position: relative;
  z-index: 2;
}

.timeline-step.done .step-icon-wrap {
  background: #d4edda;
  color: #28a745;
  border-color: #28a745;
}

.timeline-step.current .step-icon-wrap {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
  border-color: #28a745;
  box-shadow: 0 0 0 5px rgba(40,167,69,0.15);
  animation: pulseGreen 2s infinite;
}

@keyframes pulseGreen {
  0%, 100% { box-shadow: 0 0 0 5px rgba(40,167,69,0.15); }
  50%       { box-shadow: 0 0 0 10px rgba(40,167,69,0.05); }
}

.step-line {
  position: absolute;
  top: 22px;
  left: 55%;
  right: -55%;
  height: 3px;
  background: #eee;
  z-index: 0;
}

.timeline-step.done .step-line {
  background: linear-gradient(to right, #28a745, #28a745);
}

.step-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #bbb;
  margin-top: 10px;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.timeline-step.done .step-label,
.timeline-step.current .step-label {
  color: #28a745;
}

/* ── Info rows ── */
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}
.info-row:last-child { border-bottom: none; }
.info-label { font-size: 0.82rem; color: #999; font-weight: 600; white-space: nowrap; }
.info-value { font-size: 0.88rem; color: #1a1a1a; font-weight: 500; text-align: right; }
.total-row { border-top: 2px solid #f0f0f0 !important; margin-top: 8px; padding-top: 12px !important; }
.total-amount { font-size: 1.1rem; font-weight: 800; color: #28a745; }

/* ── Order Items ── */
.order-item-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #f5f5f5;
}
.order-item-row:last-child { border-bottom: none; }

.item-img-wrap { flex-shrink: 0; }
.item-img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
  border: 1px solid #f0f0f0;
}

.item-img-placeholder {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  font-size: 1.5rem;
}

.item-name { font-weight: 700; color: #1a1a1a; font-size: 0.9rem; margin-bottom: 6px; }
.item-meta { display: flex; flex-wrap: wrap; gap: 6px; }
.item-tag {
  background: #f5f5f5;
  color: #666;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 100px;
}
.item-tag.muted { color: #999; }
.item-total { font-weight: 800; color: #1a1a1a; font-size: 0.95rem; }
.item-price-col { min-width: 100px; }

/* ── Buttons ── */
.btn-track-again {
  background: white;
  color: #1a1a1a;
  border: 2px solid #1a1a1a;
  border-radius: 100px;
  padding: 12px 30px;
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.3s;
  font-family: 'Plus Jakarta Sans', sans-serif;
  text-decoration: none;
  display: inline-block;
}
.btn-track-again:hover {
  background: #1a1a1a;
  color: white;
  transform: translateY(-2px);
}

.btn-continue-shop {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
  border: none;
  border-radius: 100px;
  padding: 12px 30px;
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-block;
}
.btn-continue-shop:hover {
  background: linear-gradient(135deg, #218838, #17a2b8);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(40,167,69,0.35);
  color: white;
}

/* ── Empty State ── */
.empty-state { padding: 40px 20px; }
.empty-icon-wrap {
  width: 90px;
  height: 90px;
  background: #f5f5f5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: #ccc;
}

/* ── How it works ── */
.how-step { padding: 20px; }
.how-icon-wrap {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, rgba(40,167,69,0.1), rgba(32,201,151,0.1));
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  color: #28a745;
  margin: 0 auto;
}

/* ── Animations ── */
.animate-up {
  animation: fadeInUp 0.5s ease-out forwards;
  opacity: 0;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Responsive ── */
@media (max-width: 576px) {
  .order-header-card,
  .timeline-card,
  .info-card,
  .items-card    { padding: 20px 18px; border-radius: 16px; }
  .timeline-step .step-label { font-size: 0.62rem; }
  .step-icon-wrap { width: 36px; height: 36px; font-size: 0.9rem; }
  .search-input-group { padding: 6px 6px 6px 16px; flex-wrap: wrap; gap: 8px; border-radius: 16px; }
  .tracking-search-btn { width: 100%; border-radius: 12px; }
}
</style>
