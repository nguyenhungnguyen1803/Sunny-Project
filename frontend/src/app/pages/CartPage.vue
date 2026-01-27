<template>
  <div class="cart-page">
    <!-- Header with Gradient -->
    <div class="cart-header">
      <div class="container py-4">
        <div class="d-flex align-items-center">
          <div class="header-icon-wrapper me-3">
            <i class="bi bi-cart-fill"></i>
          </div>
          <div>
            <h1 class="mb-0 fw-bold text-white">Giỏ Hàng Của Bạn</h1>
            <p class="mb-0 text-white-50">
              <i class="bi bi-bag-check me-2"></i>{{ cartItems.length }} sản phẩm
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="container py-4">
      <div class="row g-4">
        <!-- Cart Items Section -->
        <div class="col-lg-8">
          <!-- Empty Cart State -->
          <div v-if="cartItems.length === 0" class="empty-cart-state">
            <div class="empty-icon-wrapper">
              <i class="bi bi-cart-x"></i>
            </div>
            <h3 class="mt-4 mb-2 fw-bold">Giỏ hàng trống</h3>
            <p class="text-muted mb-4">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
            <router-link to="/products" class="btn btn-sunny btn-lg px-5">
              <i class="bi bi-shop me-2"></i>Khám phá sản phẩm
            </router-link>
          </div>

          <!-- Cart Items -->
          <div v-else>
            <!-- Select All Bar -->
            <div class="select-all-bar">
              <div class="d-flex align-items-center">
                <div class="custom-checkbox-wrapper">
                  <input 
                    type="checkbox" 
                    class="custom-checkbox" 
                    id="selectAll"
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  >
                  <label for="selectAll" class="custom-checkbox-label">
                    <i class="bi bi-check-lg"></i>
                  </label>
                </div>
                <label for="selectAll" class="mb-0 fw-semibold ms-3" style="cursor: pointer;">
                  Chọn tất cả <span class="badge bg-sunny ms-2">{{ cartItems.length }}</span>
                </label>
                <button 
                  class="btn btn-sm btn-outline-danger ms-auto"
                  @click="removeSelected"
                  :disabled="selectedItems.length === 0"
                >
                  <i class="bi bi-trash3 me-1"></i>Xóa đã chọn ({{ selectedItems.length }})
                </button>
              </div>
            </div>

            <!-- Cart Items List -->
            <div class="cart-items-list">
              <div 
                v-for="(item, index) in cartItems" 
                :key="item.id"
                class="cart-item-card"
                :style="{ animationDelay: `${index * 0.1}s` }"
              >
                <div class="cart-item-inner">
                  <!-- Checkbox -->
                  <div class="item-checkbox">
                    <div class="custom-checkbox-wrapper">
                      <input 
                        type="checkbox" 
                        :id="`item-${item.id}`"
                        class="custom-checkbox" 
                        v-model="selectedItems"
                        :value="item.id"
                      >
                      <label :for="`item-${item.id}`" class="custom-checkbox-label">
                        <i class="bi bi-check-lg"></i>
                      </label>
                    </div>
                  </div>

                  <!-- Product Image -->
                  <div class="item-image">
                    <div class="image-wrapper">
                      <img 
                        :src="item.image" 
                        :alt="item.name"
                      >
                      <div class="image-overlay">
                        <i class="bi bi-zoom-in"></i>
                      </div>
                    </div>
                  </div>

                  <!-- Product Info -->
                  <div class="item-info">
                    <h5 class="item-name">{{ item.name }}</h5>
                    <div class="item-meta">
                      <span v-if="item.selectedSize" class="meta-badge">
                        <i class="bi bi-rulers me-1"></i>{{ item.selectedSize }}
                      </span>
                      <span v-if="item.selectedColor" class="meta-badge">
                        <i class="bi bi-palette me-1"></i>{{ item.selectedColor }}
                      </span>
                    </div>
                    <div class="item-price">
                      <span class="price-label">Đơn giá:</span>
                      <span class="price-value">{{ formatPrice(item.price) }}</span>
                    </div>
                  </div>

                  <!-- Quantity Controls -->
                  <div class="item-quantity">
                    <label class="quantity-label">Số lượng</label>
                    <div class="quantity-controls">
                      <button 
                        class="quantity-btn decrease"
                        @click="decreaseQuantity(item)"
                        :disabled="item.quantity <= 1"
                      >
                        <i class="bi bi-dash"></i>
                      </button>
                      <input 
                        type="number" 
                        class="quantity-input"
                        v-model.number="item.quantity"
                        @change="updateQuantity(item)"
                        min="1"
                      >
                      <button 
                        class="quantity-btn increase"
                        @click="increaseQuantity(item)"
                      >
                        <i class="bi bi-plus"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Item Total -->
                  <div class="item-total">
                    <label class="total-label">Thành tiền</label>
                    <div class="total-price">{{ formatPrice(item.price * item.quantity) }}</div>
                  </div>

                  <!-- Remove Button -->
                  <div class="item-actions">
                    <button 
                      class="btn-remove"
                      @click="removeItem(item.id)"
                      title="Xóa sản phẩm"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary Section -->
        <div class="col-lg-4">
          <div class="order-summary-sticky">
            <div class="order-summary-card">
              <div class="summary-header">
                <i class="bi bi-receipt-cutoff me-2"></i>
                <h4 class="mb-0">Tóm Tắt Đơn Hàng</h4>
              </div>

              <!-- Voucher Section -->
              <div class="voucher-section">
                <div class="voucher-header">
                  <i class="bi bi-ticket-perforated-fill me-2"></i>
                  <span>Mã giảm giá</span>
                </div>
                <div class="voucher-input-group">
                  <input 
                    type="text" 
                    class="voucher-input" 
                    v-model="voucherCode"
                    placeholder="Nhập mã voucher"
                    :disabled="voucherApplied"
                  >
                  <button 
                    class="voucher-btn apply" 
                    type="button"
                    @click="applyVoucher"
                    v-if="!voucherApplied"
                  >
                    <i class="bi bi-check-circle me-1"></i>Áp dụng
                  </button>
                  <button 
                    class="voucher-btn remove" 
                    type="button"
                    @click="removeVoucher"
                    v-else
                  >
                    <i class="bi bi-x-circle me-1"></i>Hủy
                  </button>
                </div>
                
                <!-- Voucher Messages -->
                <transition name="fade">
                  <div v-if="voucherError" class="voucher-message error">
                    <i class="bi bi-exclamation-circle me-2"></i>{{ voucherError }}
                  </div>
                </transition>
                <transition name="fade">
                  <div v-if="voucherApplied" class="voucher-message success">
                    <i class="bi bi-check-circle-fill me-2"></i>Mã giảm giá đã được áp dụng!
                  </div>
                </transition>

                <!-- Sample Vouchers -->
                <div class="sample-vouchers" v-if="!voucherApplied">
                  <p class="sample-title">Mã khuyến mãi có sẵn:</p>
                  <div class="voucher-chips">
                    <button 
                      class="voucher-chip"
                      v-for="(voucher, code) in validVouchers"
                      :key="code"
                      @click="voucherCode = code"
                    >
                      <i class="bi bi-tag-fill me-1"></i>{{ code }}
                    </button>
                  </div>
                </div>
              </div>

              <div class="summary-divider"></div>

              <!-- Price Breakdown -->
              <div class="price-breakdown">
                <div class="price-row">
                  <span class="price-label">Tạm tính</span>
                  <span class="price-value">{{ formatPrice(subtotal) }}</span>
                </div>
                <div class="price-row">
                  <span class="price-label">
                    <i class="bi bi-truck me-1"></i>Phí vận chuyển
                  </span>
                  <span class="price-value">{{ formatPrice(shippingFee) }}</span>
                </div>
                <div v-if="discount > 0" class="price-row discount">
                  <span class="price-label">
                    <i class="bi bi-ticket me-1"></i>Giảm giá
                  </span>
                  <span class="price-value">-{{ formatPrice(discount) }}</span>
                </div>
                
                <div class="summary-divider"></div>
                
                <div class="price-row total">
                  <span class="price-label">Tổng cộng</span>
                  <span class="price-value">{{ formatPrice(total) }}</span>
                </div>
              </div>

              <!-- Selected Items Info -->
              <transition name="fade">
                <div v-if="selectedItems.length > 0" class="selected-info">
                  <i class="bi bi-bag-check-fill me-2"></i>
                  Đã chọn <strong>{{ selectedItems.length }}</strong> sản phẩm
                </div>
              </transition>

              <!-- Checkout Button -->
              <button 
                class="checkout-btn"
                @click="checkout"
                :disabled="selectedItems.length === 0"
              >
                <i class="bi bi-credit-card me-2"></i>
                <span v-if="selectedItems.length > 0">
                  Thanh Toán ({{ selectedItems.length }} sản phẩm)
                </span>
                <span v-else>Chọn sản phẩm để thanh toán</span>
              </button>

              <router-link 
                to="/products" 
                class="continue-shopping-btn"
              >
                <i class="bi bi-arrow-left-circle me-2"></i>Tiếp tục mua sắm
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import useStore from '../store';

export default {
  name: 'CartPage',
  setup() {
    const { cart, removeFromCart } = useStore();
    return { cart, removeFromCart };
  },
  data() {
    return {
      selectedItems: [],
      selectAll: false,
      shippingFee: 30000,
      voucherCode: '',
      voucherApplied: false,
      discount: 0,
      voucherError: '',
      // Sample vouchers for demo
      validVouchers: {
        'SUNNY10': { type: 'percent', value: 10, description: 'Giảm 10%' },
        'SUNNY50K': { type: 'fixed', value: 50000, description: 'Giảm 50.000đ' },
        'FREESHIP': { type: 'fixed', value: 30000, description: 'Miễn phí ship' }
      }
    }
  },
  computed: {
    cartItems() {
      // Get cart items from store
      return this.cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.imageUrl || item.image || 'https://via.placeholder.com/200',
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor
      }));
    },
    subtotal() {
      return this.selectedItems.reduce((total, itemId) => {
        const item = this.cartItems.find(i => i.id === itemId);
        return total + (item ? item.price * item.quantity : 0);
      }, 0);
    },
    total() {
      return Math.max(0, this.subtotal + this.shippingFee - this.discount);
    }
  },
  methods: {
    formatPrice(price) {
      return price.toLocaleString('vi-VN') + 'đ';
    },
    toggleSelectAll() {
      if (this.selectAll) {
        this.selectedItems = this.cartItems.map(item => item.id);
      } else {
        this.selectedItems = [];
      }
    },
    increaseQuantity(item) {
      item.quantity++;
    },
    decreaseQuantity(item) {
      if (item.quantity > 1) {
        item.quantity--;
      }
    },
    updateQuantity(item) {
      if (item.quantity < 1) {
        item.quantity = 1;
      }
    },
    removeItem(itemId) {
      if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
        this.removeFromCart(itemId);
        this.selectedItems = this.selectedItems.filter(id => id !== itemId);
      }
    },
    removeSelected() {
      if (confirm(`Bạn có chắc muốn xóa ${this.selectedItems.length} sản phẩm đã chọn?`)) {
        this.selectedItems.forEach(itemId => {
          this.removeFromCart(itemId);
        });
        this.selectedItems = [];
        this.selectAll = false;
      }
    },
    applyVoucher() {
      this.voucherError = '';
      const code = this.voucherCode.toUpperCase().trim();
      
      if (!code) {
        this.voucherError = 'Vui lòng nhập mã voucher';
        return;
      }

      const voucher = this.validVouchers[code];
      
      if (!voucher) {
        this.voucherError = 'Mã voucher không hợp lệ';
        return;
      }

      if (this.selectedItems.length === 0) {
        this.voucherError = 'Vui lòng chọn sản phẩm trước khi áp dụng voucher';
        return;
      }

      // Calculate discount
      if (voucher.type === 'percent') {
        this.discount = Math.floor(this.subtotal * voucher.value / 100);
      } else {
        this.discount = voucher.value;
      }

      this.voucherApplied = true;
    },
    removeVoucher() {
      this.voucherCode = '';
      this.voucherApplied = false;
      this.discount = 0;
      this.voucherError = '';
    },
    checkout() {
      if (this.selectedItems.length === 0) {
        alert('Vui lòng chọn ít nhất 1 sản phẩm để mua hàng');
        return;
      }

      const selectedProducts = this.cartItems.filter(item => 
        this.selectedItems.includes(item.id)
      );

      // In real app, navigate to checkout page with selected items
      console.log('Checkout with items:', selectedProducts);
      console.log('Total:', this.total);
      console.log('Discount:', this.discount);
      
      alert(`Đang xử lý đơn hàng với ${this.selectedItems.length} sản phẩm.\nTổng tiền: ${this.formatPrice(this.total)}`);
      
      // You can navigate to checkout page here
      // this.$router.push({ name: 'Checkout', params: { items: selectedProducts, total: this.total } });
    }
  },
  watch: {
    selectedItems(newVal) {
      this.selectAll = newVal.length === this.cartItems.length && this.cartItems.length > 0;
    },
    cartItems: {
      deep: true,
      handler(newVal) {
        if (this.selectAll && newVal.length > 0) {
          this.selectedItems = newVal.map(item => item.id);
        }
      }
    }
  }
}
</script>

<style scoped>
/* ========================================
   CART PAGE - PREMIUM DESIGN
   ======================================== */

.cart-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #fff8f0 100%);
  position: relative;
}

/* ========================================
   HEADER SECTION
   ======================================== */

.cart-header {
  background: linear-gradient(135deg, #FFA726 0%, #FF9800 50%, #FB8C00 100%);
  box-shadow: 0 4px 20px rgba(255, 167, 38, 0.3);
  position: relative;
  overflow: hidden;
}

.cart-header::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  animation: float 6s ease-in-out infinite;
}

.cart-header::after {
  content: '';
  position: absolute;
  bottom: -30%;
  left: -5%;
  width: 200px;
  height: 200px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  animation: float 8s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translateY(0) translateX(0); }
  50% { transform: translateY(-20px) translateX(10px); }
}

.header-icon-wrapper {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.header-icon-wrapper i {
  font-size: 2rem;
  color: white;
}

/* ========================================
   EMPTY CART STATE
   ======================================== */

.empty-cart-state {
  background: white;
  border-radius: 24px;
  padding: 4rem 2rem;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  animation: slideUp 0.5s ease;
}

.empty-icon-wrapper {
  width: 120px;
  height: 120px;
  margin: 0 auto;
  background: linear-gradient(135deg, #FFE0B2 0%, #FFCC80 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s ease-in-out infinite;
}

.empty-icon-wrapper i {
  font-size: 4rem;
  color: #FB8C00;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 167, 38, 0.4); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 20px rgba(255, 167, 38, 0); }
}

/* ========================================
   SELECT ALL BAR
   ======================================== */

.select-all-bar {
  background: white;
  border-radius: 16px;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 2px solid #f5f5f5;
  transition: all 0.3s ease;
}

.select-all-bar:hover {
  border-color: #FFA726;
  box-shadow: 0 6px 24px rgba(255, 167, 38, 0.15);
}

/* Custom Checkbox */
.custom-checkbox-wrapper {
  position: relative;
  width: 24px;
  height: 24px;
}

.custom-checkbox {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.custom-checkbox-label {
  position: absolute;
  top: 0;
  left: 0;
  width: 24px;
  height: 24px;
  background: white;
  border: 2px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-checkbox-label i {
  color: white;
  font-size: 14px;
  transform: scale(0);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.custom-checkbox:checked + .custom-checkbox-label {
  background: linear-gradient(135deg, #FFA726, #FF9800);
  border-color: #FFA726;
  transform: scale(1.1);
}

.custom-checkbox:checked + .custom-checkbox-label i {
  transform: scale(1);
}

.custom-checkbox-label:hover {
  border-color: #FFA726;
  transform: scale(1.05);
}

.badge.bg-sunny {
  background: linear-gradient(135deg, #FFA726, #FF9800) !important;
  padding: 0.35rem 0.65rem;
  border-radius: 8px;
  font-weight: 600;
}

/* ========================================
   CART ITEMS LIST
   ======================================== */

.cart-items-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item-card {
  background: white;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 2px solid transparent;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  animation: slideUp 0.5s ease forwards;
  position: relative;
  overflow: hidden;
}

.cart-item-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(251, 140, 0, 0.05), transparent);
  transition: left 0.5s ease;
}

.cart-item-card:hover {
  border-color: #FFA726;
  box-shadow: 0 8px 32px rgba(255, 167, 38, 0.15);
  transform: translateY(-4px);
}

.cart-item-card:hover::before {
  left: 100%;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.cart-item-inner {
  display: grid;
  grid-template-columns: auto 100px 1fr auto auto auto;
  gap: 1.5rem;
  align-items: center;
}

@media (max-width: 992px) {
  .cart-item-inner {
    grid-template-columns: auto 80px 1fr;
    gap: 1rem;
  }
  
  .item-quantity,
  .item-total,
  .item-actions {
    grid-column: 3;
  }
}

/* Item Image */
.item-image {
  position: relative;
}

.image-wrapper {
  width: 100px;
  height: 100px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 167, 38, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-overlay i {
  color: white;
  font-size: 1.5rem;
}

.image-wrapper:hover img {
  transform: scale(1.1);
}

.image-wrapper:hover .image-overlay {
  opacity: 1;
}

/* Item Info */
.item-info {
  min-width: 0;
}

.item-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.5rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.item-meta {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.meta-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-radius: 8px;
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 600;
}

.item-price {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.price-label {
  font-size: 0.85rem;
  color: #6c757d;
}

.price-value {
  font-size: 1.1rem;
  font-weight: 700;
  background: linear-gradient(135deg, #FFA726, #FF9800);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Quantity Controls */
.item-quantity {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.quantity-label {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 600;
  margin-bottom: 0;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 0.25rem;
}

.quantity-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #FFA726;
  font-weight: bold;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
}

.quantity-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #FFA726, #FF9800);
  color: white;
  transform: scale(1.15);
  box-shadow: 0 4px 12px rgba(255, 167, 38, 0.3);
}

.quantity-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.quantity-input {
  width: 50px;
  height: 32px;
  text-align: center;
  border: none;
  background: white;
  border-radius: 8px;
  font-weight: 700;
  color: #2c3e50;
  font-size: 0.95rem;
}

.quantity-input:focus {
  outline: 2px solid #FFA726;
}

/* Remove input spinners */
.quantity-input::-webkit-outer-spin-button,
.quantity-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Item Total */
.item-total {
  text-align: right;
  min-width: 120px;
}

.total-label {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 600;
  margin-bottom: 0.25rem;
  display: block;
}

.total-price {
  font-size: 1.3rem;
  font-weight: 800;
  background: linear-gradient(135deg, #FFA726, #FF9800);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Remove Button */
.btn-remove {
  width: 40px;
  height: 40px;
  border: none;
  background: linear-gradient(135deg, #fee, #fdd);
  border-radius: 12px;
  color: #dc3545;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

.btn-remove:hover {
  background: linear-gradient(135deg, #dc3545, #c82333);
  color: white;
  transform: scale(1.1) rotate(10deg);
  box-shadow: 0 4px 16px rgba(220, 53, 69, 0.3);
}

/* ========================================
   ORDER SUMMARY
   ======================================== */

.order-summary-sticky {
  position: sticky;
  top: 20px;
}

.order-summary-card {
  background: white;
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  border: 2px solid #f5f5f5;
  background: linear-gradient(135deg, #ffffff 0%, #fff8f0 100%);
  overflow: hidden;
  position: relative;
}

.order-summary-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255, 167, 38, 0.1), transparent);
  border-radius: 50%;
  transform: translate(50%, -50%);
}

.summary-header {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.summary-header i {
  font-size: 1.5rem;
  color: #FB8C00;
}

.summary-header h4 {
  font-weight: 800;
  color: #2c3e50;
}

/* Voucher Section */
.voucher-section {
  background: linear-gradient(135deg, #fff8f0, #ffe8c4);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 2px dashed #FFA726;
}

.voucher-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
  font-weight: 700;
  color: #FFA726;
  font-size: 1.05rem;
}

.voucher-header i {
  font-size: 1.3rem;
}

.voucher-input-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.voucher-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
  text-transform: uppercase;
}

.voucher-input:focus {
  outline: none;
  border-color: #FFA726;
  box-shadow: 0 0 0 4px rgba(255, 167, 38, 0.1);
}

.voucher-input:disabled {
  background: #f5f5f5;
  color: #999;
}

.voucher-btn {
  padding: 0.75rem 1.25rem;
  border: none;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  display: flex;
  align-items: center;
}

.voucher-btn.apply {
  background: linear-gradient(135deg, #FFA726, #FF9800);
  color: white;
}

.voucher-btn.apply:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 167, 38, 0.4);
}

.voucher-btn.remove {
  background: linear-gradient(135deg, #dc3545, #c82333);
  color: white;
}

.voucher-btn.remove:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(220, 53, 69, 0.4);
}

/* Voucher Messages */
.voucher-message {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  margin-top: 0.75rem;
}

.voucher-message.error {
  background: #ffe5e5;
  color: #dc3545;
  border: 1px solid #ffcccc;
}

.voucher-message.success {
  background: #e8f5e9;
  color: #28a745;
  border: 1px solid #c3e6cb;
}

.fade-enter-active, .fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Sample Vouchers */
.sample-vouchers {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px dashed rgba(255, 167, 38, 0.3);
}

.sample-title {
  font-size: 0.85rem;
  color: #6c757d;
  margin-bottom: 0.75rem;
  font-weight: 600;
}

.voucher-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.voucher-chip {
  padding: 0.5rem 1rem;
  background: white;
  border: 2px solid #FFA726;
  border-radius: 20px;
  color: #FFA726;
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
}

.voucher-chip:hover {
  background: linear-gradient(135deg, #FFA726, #FF9800);
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(255, 167, 38, 0.3);
}

/* Summary Divider */
.summary-divider {
  height: 2px;
  background: linear-gradient(90deg, transparent, #e0e0e0, transparent);
  margin: 1.25rem 0;
}

/* Price Breakdown */
.price-breakdown {
  margin-bottom: 1.5rem;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  font-size: 0.95rem;
}

.price-row .price-label {
  color: #6c757d;
  font-weight: 500;
}

.price-row .price-value {
  color: #2c3e50;
  font-weight: 700;
}

.price-row.discount .price-label,
.price-row.discount .price-value {
  color: #28a745;
}

.price-row.total {
  padding-top: 1rem;
  font-size: 1.2rem;
}

.price-row.total .price-label {
  color: #2c3e50;
  font-weight: 800;
}

.price-row.total .price-value {
  font-size: 1.5rem;
  font-weight: 900;
  background: linear-gradient(135deg, #FFA726, #FF9800);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Selected Info */
.selected-info {
  background: linear-gradient(135deg, #e3f2fd, #bbdefb);
  color: #1976d2;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.25rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  border: 2px solid #90caf9;
}

.selected-info i {
  font-size: 1.2rem;
}

/* Checkout Button */
.checkout-btn {
  width: 100%;
  padding: 1.25rem 2rem;
  background: linear-gradient(135deg, #FFA726, #FF9800);
  border: none;
  border-radius: 16px;
  color: white;
  font-size: 1.1rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 20px rgba(255, 167, 38, 0.3);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.checkout-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s ease, height 0.6s ease;
}

.checkout-btn:hover::before {
  width: 300px;
  height: 300px;
}

.checkout-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(255, 167, 38, 0.5);
}

.checkout-btn:active {
  transform: translateY(-2px);
}

.checkout-btn:disabled {
  background: linear-gradient(135deg, #ccc, #999);
  cursor: not-allowed;
  box-shadow: none;
}

.checkout-btn:disabled:hover {
  transform: none;
}

/* Continue Shopping Button */
.continue-shopping-btn {
  width: 100%;
  padding: 1rem 2rem;
  background: white;
  border: 2px solid #FFA726;
  border-radius: 14px;
  color: #FFA726;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.continue-shopping-btn:hover {
  background: linear-gradient(135deg, #fff8f0, #ffe8c4);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(255, 167, 38, 0.2);
  color: #FFA726;
}

/* Responsive Design */
@media (max-width: 768px) {
  .cart-header {
    padding: 1.5rem 0;
  }
  
  .header-icon-wrapper {
    width: 50px;
    height: 50px;
  }
  
  .header-icon-wrapper i {
    font-size: 1.5rem;
  }
  
  .cart-item-inner {
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto auto;
    gap: 1rem;
  }
  
  .item-checkbox {
    grid-row: 1;
  }
  
  .item-image {
    grid-row: 1;
  }
  
  .item-info {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  
  .item-quantity,
  .item-total {
    grid-row: 3;
  }
  
  .item-actions {
    position: absolute;
    top: 1rem;
    right: 1rem;
  }
  
  .order-summary-sticky {
    position: static;
  }
}
</style>
