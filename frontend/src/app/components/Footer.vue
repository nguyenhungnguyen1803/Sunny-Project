<template>
  <footer class="bg-dark text-light mt-5 pt-5 pb-3">
    <div class="container">
      <div class="row g-4">
        <!-- Shop Info -->
        <div class="col-12 col-md-6 col-lg-3">
          <div class="d-flex align-items-center gap-2 mb-4">
            <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" height="100" class="logo-footer">
          </div>
          <p class="mb-4 text-white-50">
            Thời trang hiện đại, chất lượng cao cho mọi phong cách. Tỏa sáng cùng Sunny.
          </p>
          <div class="d-flex gap-2">
            <a href="#" class="btn btn-outline-light rounded-circle p-2 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;">
              <i class="bi bi-facebook"></i>
            </a>
            <a href="#" class="btn btn-outline-light rounded-circle p-2 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;">
              <i class="bi bi-instagram"></i>
            </a>
            <a href="#" class="btn btn-outline-light rounded-circle p-2 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;">
              <i class="bi bi-twitter-x"></i>
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="col-12 col-md-6 col-lg-3">
          <h5 class="fw-bold mb-4 text-white">Liên Kết</h5>
          <ul class="list-unstyled d-flex flex-column gap-2">
            <li><router-link to="/about" class="text-white-50 text-decoration-none hover-text-sunny">Về Chúng Tôi</router-link></li>
            <li><router-link to="/products" class="text-white-50 text-decoration-none hover-text-sunny">Sản Phẩm</router-link></li>
            <li><a href="#" class="text-white-50 text-decoration-none hover-text-sunny">Chính Sách</a></li>
            <li><a href="#" class="text-white-50 text-decoration-none hover-text-sunny">Liên Hệ</a></li>
          </ul>
        </div>

        <!-- Contact -->
        <div class="col-12 col-md-6 col-lg-3">
          <h5 class="fw-bold mb-4 text-white">Liên Hệ</h5>
          <ul class="list-unstyled d-flex flex-column gap-3">
            <li class="d-flex gap-2">
              <i class="bi bi-telephone-fill text-sunny mt-1"></i>
              <span class="text-white-50">0123 456 789</span>
            </li>
            <li class="d-flex gap-2">
              <i class="bi bi-envelope-fill text-sunny mt-1"></i>
              <span class="text-white-50">contact@sunny.vn</span>
            </li>
            <li class="d-flex gap-2">
              <i class="bi bi-geo-alt-fill text-sunny mt-1"></i>
              <span class="text-white-50">123 Đường ABC, Quận 1, TP.HCM</span>
            </li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div class="col-12 col-md-6 col-lg-3">
          <h5 class="fw-bold mb-4 text-white">Nhận Tin</h5>
          <p class="text-white-50 mb-4">
            Đăng ký để nhận thông tin về sản phẩm mới và ưu đãi.
          </p>
          <div class="d-flex gap-2">
            <input
              type="email"
              placeholder="Email của bạn"
              class="form-control bg-dark text-white border-secondary focus:border-sunny shadow-none"
            />
            <button class="btn btn-sunny">
              Gửi
            </button>
          </div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-top border-secondary mt-5 pt-4 text-center text-white-50 small">
        <p>&copy; 2026 Sunny Shop. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
// No script needed for static footer
</script>

<style scoped>
.focus\:border-sunny:focus {
  border-color: var(--sunny-primary) !important;
}
</style>
