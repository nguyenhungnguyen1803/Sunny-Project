<template>
  <footer class="luxury-footer py-5 mt-5">
    <div class="container py-4">
      <div class="row g-5">
        <!-- Brand & About -->
        <div class="col-lg-4 col-md-6">
          <div class="footer-brand mb-4">
            <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="footer-logo">
          </div>
          <p class="footer-desc mb-4">
            {{ systemConfig.store.slogan || 'Kiến tạo phong cách thời trang hiện đại và tinh tế. Sunny tự hào là điểm đến tin cậy của những tín đồ thời trang yêu thích sự khác biệt và đẳng cấp.' }}
          </p>
          <div class="social-links-lux d-flex gap-3">
            <a href="#" class="social-btn-lux"><i class="bi bi-facebook"></i></a>
            <a href="#" class="social-btn-lux"><i class="bi bi-instagram"></i></a>
            <a href="#" class="social-btn-lux"><i class="bi bi-tiktok"></i></a>
            <a href="#" class="social-btn-lux"><i class="bi bi-youtube"></i></a>
          </div>
        </div>

        <!-- Links Column 1: Explore -->
        <div class="col-lg-2 col-md-6 col-6">
          <h5 class="footer-title">KHÁM PHÁ</h5>
          <ul class="footer-menu list-unstyled mt-4">
            <li><router-link to="/products" class="footer-link">Sản phẩm mới</router-link></li>
            <li><router-link to="/products?sale=true" class="footer-link">Bộ sưu tập Sale</router-link></li>
            <li><router-link to="/about" class="footer-link">Về Sunny</router-link></li>
            <li><router-link to="/blog" class="footer-link">Tạp chí thời trang</router-link></li>
          </ul>
        </div>

        <!-- Links Column 2: Support -->
        <div class="col-lg-2 col-md-6 col-6">
          <h5 class="footer-title">HỖ TRỢ</h5>
          <ul class="footer-menu list-unstyled mt-4">
            <li><router-link to="/size-guide" class="footer-link">Hướng dẫn chọn size</router-link></li>
            <li><a href="#" class="footer-link">Chính sách đổi trả</a></li>
            <li><router-link to="/order-tracking" class="footer-link">Tra cứu đơn hàng</router-link></li>
            <li><a href="#" class="footer-link">Liên hệ hỗ trợ</a></li>
          </ul>
        </div>

        <!-- Contact & Newsletter -->
        <div class="col-lg-4 col-md-6">
          <h5 class="footer-title">LIÊN HỆ</h5>
          <div class="contact-info-lux mt-4 mb-4">
            <p v-if="!systemConfig.store.onlineOnly && systemConfig.store.address" class="mb-2 d-flex align-items-center gap-2">
              <i class="bi bi-geo-alt"></i> {{ systemConfig.store.address }}
            </p>
            <p v-if="systemConfig.store.phone" class="mb-2 d-flex align-items-center gap-2">
              <i class="bi bi-telephone"></i> {{ systemConfig.store.phone }}
            </p>
            <p v-if="systemConfig.store.email" class="mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-envelope"></i> {{ systemConfig.store.email }}
            </p>
          </div>
          <div class="newsletter-footer mt-4">
            <h6 class="small fw-800 ls-wide text-white mb-3 text-uppercase">NHẬN ƯU ĐÃI ĐẶC QUYỀN</h6>
            <div class="lux-footer-newsletter-wrap">
              <input type="email" placeholder="Email của bạn" class="lux-footer-input">
              <button class="lux-footer-submit"><i class="bi bi-arrow-right"></i></button>
            </div>
          </div>
        </div>
      </div>

      <!-- Divider & Bottom -->
      <div class="footer-bottom mt-5 pt-4 border-top border-secondary-subtle d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        <div class="copyright text-muted smaller">
          &copy; {{ new Date().getFullYear() }} {{ systemConfig.store.name.toUpperCase() }}. All Rights Reserved.
        </div>
        <div class="payment-methods d-flex gap-3 opacity-50">
          <i class="bi bi-credit-card fs-4"></i>
          <i class="bi bi-wallet2 fs-4"></i>
          <i class="bi bi-cash-stack fs-4"></i>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import useStore from '../store/index';
const { systemConfig } = useStore();
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.luxury-footer {
  background: #111;
  color: white;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.footer-logo {
  height: 60px;
  filter: brightness(0) invert(1);
}

.footer-desc {
  color: #888;
  font-size: 0.9rem;
  line-height: 1.8;
  max-width: 320px;
}

.social-btn-lux {
  width: 38px;
  height: 38px;
  background: rgba(255,255,255,0.05);
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 0.3s ease;
}

.social-btn-lux:hover {
  background: white;
  color: black;
  transform: translateY(-5px);
}

.footer-title {
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  color: white;
  position: relative;
  padding-bottom: 12px;
}

.footer-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 2px;
  background: var(--sunny-primary, #28a745);
}

.footer-link {
  color: #888;
  text-decoration: none;
  font-size: 0.9rem;
  padding: 6px 0;
  display: block;
  transition: all 0.2s ease;
}

.footer-link:hover {
  color: white;
  transform: translateX(8px);
}

.contact-info-lux p {
  color: #888;
  font-size: 0.9rem;
}

.contact-info-lux i {
  color: var(--sunny-primary, #28a745);
}

.lux-footer-newsletter-wrap {
  display: flex;
  background: rgba(255,255,255,0.05);
  border-radius: 100px;
  padding: 4px 4px 4px 20px;
  transition: all 0.3s ease;
}

.lux-footer-newsletter-wrap:focus-within {
  background: rgba(255,255,255,0.1);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.2);
}

.lux-footer-input {
  background: transparent;
  border: none;
  color: white;
  outline: none;
  flex: 1;
  font-size: 0.85rem;
}

.lux-footer-submit {
  width: 36px;
  height: 36px;
  background: var(--sunny-primary, #28a745);
  color: white;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.lux-footer-submit:hover {
  background: #218838;
  transform: translateX(3px);
}

.border-secondary-subtle {
  border-color: rgba(255,255,255,0.1) !important;
}

.ls-wide { letter-spacing: 0.1em; }
.fw-800 { font-weight: 800; }
.smaller { font-size: 0.75rem; }

@media (max-width: 767px) {
  .footer-title { margin-top: 20px; }
  .footer-desc { max-width: 100%; }
}
</style>
