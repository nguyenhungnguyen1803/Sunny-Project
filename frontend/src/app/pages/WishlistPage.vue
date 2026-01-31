<template>
  <div class="wishlist-lux-page">
    <!-- Luxury Header -->
    <section class="wishlist-hero py-5">
      <div class="container py-4">
        <div class="row align-items-center">
          <div class="col-md-7 animate-fade-in">
            <span class="text-uppercase ls-widest fw-bold text-accent mb-2 d-block small">BỘ SƯU TẬP CỦA BẠN</span>
            <h1 class="display-4 fw-800 text-main mb-1">Mục Yêu Thích</h1>
            <p class="text-muted lead-lux mb-0">Những thiết kế tinh tế đang chờ đón bạn</p>
          </div>
          <div class="col-md-5 text-md-end mt-4 mt-md-0">
            <div class="stats-badge-lux glass-effect">
              <span class="fw-800 text-main h4 mb-0 me-2">{{ wishlist.length }}</span>
              <span class="text-uppercase ls-wide smaller text-muted">SẢN PHẨM</span>
            </div>
          </div>
        </div>
        <div class="divider-gold mt-4"></div>
      </div>
    </section>

    <!-- Main Content -->
    <div class="container pb-5">
      <!-- Empty State -->
      <div v-if="wishlist.length === 0" class="empty-wishlist-lux animate-fade-in">
        <div class="empty-box-lux glass-effect text-center p-5 rounded-5">
          <div class="empty-icon-lux mb-4">
            <i class="bi bi-heart"></i>
          </div>
          <h2 class="fw-800 text-main mb-3">Danh Sách Trống</h2>
          <p class="text-muted mb-5 max-w-400 mx-auto">Hãy bắt đầu hành trình tìm kiếm phong cách riêng của bạn bằng cách thêm những sản phẩm yêu thích.</p>
          <router-link to="/products" class="btn-luxury-gold px-5 py-3 text-decoration-none">
            KHÁM PHÁ NGAY
          </router-link>
        </div>
      </div>

      <!-- Wishlist Grid -->
      <div v-else class="wishlist-grid animate-grid-in">
        <div class="row g-4">
          <div 
            v-for="product in wishlist" 
            :key="product.id" 
            class="col-12 col-sm-6 col-lg-4 col-xl-3"
          >
            <div class="wish-card-wrapper position-relative">
              <!-- Using redesigned ProductCard -->
              <ProductCard :product="product" />
              
              <!-- Quick Remove Action (Overlay-like) -->
              <button 
                @click="handleRemoveFromWishlist(product.id)"
                class="remove-wish-lux"
                title="Xóa khỏi yêu thích"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Bottom Actions -->
        <div class="bottom-actions-lux mt-5 p-4 rounded-4 glass-effect d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
          <div class="info-text-lux d-flex align-items-center gap-3">
            <div class="pulse-icon"><i class="bi bi-lightning-charge-fill text-accent"></i></div>
            <span class="text-main fw-600">Bạn đã sẵn sàng để sở hữu những tuyệt tác này?</span>
          </div>
          <div class="action-btns-lux d-flex gap-3">
            <router-link to="/products" class="btn-luxury-outline px-4 py-2">TIẾP TỤC XEM</router-link>
            <router-link to="/cart" class="btn-luxury-gold px-4 py-2 text-decoration-none">XEM GIỎ HÀNG</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useToast } from 'vue-toastification';
import useStore from '../store/index';
import ProductCard from '../components/ProductCard.vue';

const toast = useToast();
const { wishlist, removeFromWishlist } = useStore();

const handleRemoveFromWishlist = (productId) => {
  removeFromWishlist(productId);
  toast.success('Đã xóa khỏi danh sách yêu thích', {
    timeout: 2000,
    closeOnClick: true,
    pauseOnFocusLoss: false,
    pauseOnHover: false,
    draggable: true,
    showCloseButtonOnHover: false,
    hideProgressBar: true,
    closeButton: "static",
    icon: "✨",
    rtl: false
  });
};

const formatPrice = (price) => {
  if (!price) return '0đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.wishlist-lux-page {
  --accent: #28a745;
  --gold: #d4af37;
  --text-main: #1a1a1a;
  --bg-soft: #fcfcfc;
  --transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  font-family: 'Plus Jakarta Sans', sans-serif;
  min-height: 100vh;
  background-color: var(--bg-soft);
}

.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.1em; }
.smaller { font-size: 0.75rem; }

/* Hero Section */
.wishlist-hero {
  background: white;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.lead-lux {
  font-size: 1.1rem;
  opacity: 0.7;
}

.divider-gold {
  width: 60px;
  height: 3px;
  background: var(--gold);
}

.stats-badge-lux {
  display: inline-flex;
  align-items: center;
  padding: 15px 30px;
  border-radius: 100px;
  background: white;
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
}

/* Empty State */
.empty-wishlist-lux {
  padding: 100px 0;
  display: flex;
  justify-content: center;
}

.empty-box-lux {
  background: white;
  max-width: 600px;
  width: 100%;
  border: 1px solid rgba(0,0,0,0.03);
  box-shadow: 0 30px 60px rgba(0,0,0,0.05);
}

.empty-icon-lux {
  font-size: 4rem;
  color: var(--gold);
  animation: heartPulse 2s infinite;
}

@keyframes heartPulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

/* Wishlist Grid */
.wish-card-wrapper {
  transition: var(--transition);
}

.remove-wish-lux {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 10;
  width: 36px;
  height: 36px;
  background: white;
  border: none;
  border-radius: 50%;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  color: #888;
  opacity: 0;
  transform: translateY(-5px);
  transition: var(--transition);
}

.wish-card-wrapper:hover .remove-wish-lux {
  opacity: 1;
  transform: translateY(0);
}

.remove-wish-lux:hover {
  background: #dc3545;
  color: white;
}

/* Bottom Actions */
.bottom-actions-lux {
  border: 1px solid rgba(0,0,0,0.05);
}

.pulse-icon {
  width: 45px;
  height: 45px;
  background: rgba(40, 167, 69, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

/* Generic Luxury Elements */
.btn-luxury-gold {
  background: var(--gold);
  color: white;
  border: none;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.15em;
  border-radius: 100px;
  transition: var(--transition);
}

.btn-luxury-gold:hover {
  background: #b8962d;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(212, 175, 55, 0.3);
}

.btn-luxury-outline {
  background: transparent;
  border: 1.5px solid var(--text-main);
  color: var(--text-main);
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.15em;
  border-radius: 100px;
  text-decoration: none;
  transition: var(--transition);
}

.btn-luxury-outline:hover {
  background: var(--text-main);
  color: white;
}

.glass-effect {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.animate-fade-in { animation: fadeIn 0.8s ease-out; }
.animate-grid-in { animation: fadeIn 1s ease-out; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 767px) {
  .stats-badge-lux { width: 100%; justify-content: center; }
  .bottom-actions-lux { text-align: center; }
}
</style>
