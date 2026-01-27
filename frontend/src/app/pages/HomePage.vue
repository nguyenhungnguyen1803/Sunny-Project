<template>
  <div class="bg-light">
    <!-- Banner -->
    <section class="banner-section d-flex align-items-center">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6 text-center text-lg-start z-1">
            <h1 class="display-3 fw-bold mb-4 text-white">Chào mừng đến với Sunny</h1>
            <p class="lead mb-4 text-white-50">Khám phá phong cách thời trang độc đáo của bạn với bộ sưu tập mới nhất mùa hè này. Mang đến sự tự tin và rạng rỡ cho mỗi ngày của bạn.</p>
            <div class="d-flex gap-3 justify-content-center justify-content-lg-start">
              <button class="btn btn-warning btn-lg rounded-pill px-5 fw-bold text-white shadow">Mua Ngay</button>
              <button class="btn btn-outline-light btn-lg rounded-pill px-5 fw-bold">Tìm Hiểu Thêm</button>
            </div>
          </div>
          <div class="col-lg-6 d-none d-lg-block text-center position-relative">
            <img 
              src="https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?q=80&w=1000&auto=format&fit=crop" 
              class="img-fluid rounded-4 shadow-lg banner-img" 
              alt="Sunny Men's Collection"
            >
          </div>
        </div>
      </div>
      <!-- Background overlay for better text contrast -->
      <div class="banner-overlay"></div>
    </section>

    <div class="container py-5">
      <!-- Categories Section -->
      <section class="mb-5">
        <div class="text-center mb-5">
          <h2 class="fw-bold mb-2">Danh Mục Sản Phẩm</h2>
          <p class="text-muted">Khám phá các danh mục thời trang phong phú</p>
        </div>

        <div class="row g-4">
          <!-- Áo -->
          <div class="col-md-4">
            <div class="card bg-dark text-white border-0 overflow-hidden h-100 category-card">
              <img src="https://images.unsplash.com/photo-1602810320073-1230c46d89d4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" class="card-img opacity-75 object-fit-cover h-100" alt="Áo">
              <div class="card-img-overlay d-flex flex-column justify-content-center align-items-center bg-dark-overlay">
                <h3 class="card-title fw-bold">Áo</h3>
                        <router-link to="/products?category=1" class="btn btn-outline-light btn-sm mt-2">Xem Ngay</router-link>
              </div>
            </div>
          </div>

          <!-- Quần -->
          <div class="col-md-4">
            <div class="card bg-dark text-white border-0 overflow-hidden h-100 category-card">
              <img src="https://images.unsplash.com/photo-1714729382668-7bc3bb261662?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" class="card-img opacity-75 object-fit-cover h-100" alt="Quần">
              <div class="card-img-overlay d-flex flex-column justify-content-center align-items-center bg-dark-overlay">
                <h3 class="card-title fw-bold">Quần</h3>
                <router-link to="/products?category=2" class="btn btn-outline-light btn-sm mt-2">Xem Ngay</router-link>
              </div>
            </div>
          </div>

          <!-- Phụ Kiện -->
          <div class="col-md-4">
            <div class="card bg-dark text-white border-0 overflow-hidden h-100 category-card">
              <img src="https://images.unsplash.com/photo-1569388330292-79cc1ec67270?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" class="card-img opacity-75 object-fit-cover h-100" alt="Phụ Kiện">
              <div class="card-img-overlay d-flex flex-column justify-content-center align-items-center bg-dark-overlay">
                <h3 class="card-title fw-bold">Phụ Kiện</h3>
                <router-link to="/products?category=3" class="btn btn-outline-light btn-sm mt-2">Xem Ngay</router-link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Products Section -->
      <section id="products" class="pb-5">
        <div class="text-center mb-5">
          <h2 class="fw-bold mb-2">Sản Phẩm Nổi Bật</h2>
          <p class="text-muted">Những sản phẩm được yêu thích nhất</p>
        </div>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-warning" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>

        <div v-else-if="error" class="text-center py-5 text-danger">
          {{ error }}
        </div>

        <div v-else class="row g-4">
          <div v-for="product in featuredProducts" :key="product.id" class="col-sm-6 col-lg-3">
            <ProductCard :product="product" @add-to-cart="addToCart" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from '../../utils/axios';
import ProductCard from '../components/ProductCard.vue';

const featuredProducts = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    const response = await axios.get('/products');
    featuredProducts.value = response.data;
  } catch (err) {
    console.error('Error fetching products:', err);
    error.value = 'Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.';
  } finally {
    loading.value = false;
  }
});

const addToCart = (product) => {
  console.log('Added to cart:', product);
  // Implement cart logic here
};
</script>

<style scoped>
.banner-section {
  position: relative;
  height: 100vh;
  min-height: 600px;
  background-image: url('https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=1920&auto=format&fit=crop');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  overflow: hidden;
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.2) 100%);
  z-index: 0;
}

.z-1 {
  position: relative;
  z-index: 1;
}

.banner-img {
  transition: transform 0.8s ease-out;
  max-height: 80vh;
  object-fit: contain;
}

.banner-section:hover .banner-img {
  transform: scale(1.05) translateY(-10px);
}

.category-card {
  transition: transform 0.3s ease;
  height: 250px;
}

.category-card:hover {
  transform: translateY(-5px);
}

.category-card:hover img {
  transform: scale(1.1);
  transition: transform 0.5s ease;
}

.bg-dark-overlay {
  background: rgba(0, 0, 0, 0.3);
  transition: background 0.3s ease;
}

.category-card:hover .bg-dark-overlay {
  background: rgba(0, 0, 0, 0.5);
}

.category-card router-link {
  text-decoration: none;
}

@media (max-width: 991.98px) {
  .banner-section {
    height: auto;
    padding: 100px 0;
  }
  .banner-overlay {
    background: rgba(0,0,0,0.7);
  }
}
</style>
