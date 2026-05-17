<template>
  <div class="home-page bg-white">
    <!-- Premium Luxury Banner -->
    <section class="hero-banner-premium">
      <div class="hero-bg-overlay"></div>
      <div class="container h-100">
        <div class="row h-100 align-items-center">
          <div class="col-lg-7 text-white z-2 animate-fade-in">
            <span class="text-uppercase ls-widest fw-bold text-accent mb-3 d-block">CHÀO MỪNG ĐẾN VỚI SUNNY</span>
            <h1 class="display-2 fw-800 mb-4 lh-tight">Định Nghĩa<br><span class="text-italic-gold">Phong Cách</span> Riêng</h1>
            <p class="lead mb-5 max-w-500 opacity-80">Khám phá những thiết kế thời trang tinh tế, mang đến sự tự tin và rạng rỡ cho mỗi ngày của bạn.</p>
            <div class="d-flex gap-4">
              <router-link to="/products" class="btn-luxury-gold px-5 py-3 text-decoration-none">MUA NGAY</router-link>
              <button class="btn-luxury-outline-white px-5 py-3">KHÁM PHÁ</button>
            </div>
          </div>
        </div>
      </div>
      <!-- Decorative Element -->
      <div class="scroll-indicator">
        <div class="mouse"></div>
      </div>
    </section>

    <!-- Refined Categories -->
    <section class="py-5 bg-soft-gray category-section">
      <div class="container py-5">
        <div class="section-header text-center mb-5 animate-on-scroll">
          <h2 class="display-6 fw-800 text-main">Dòng Sản Phẩm</h2>
          <div class="divider-gold mx-auto my-3"></div>
          <p class="text-muted">Lựa chọn phong cách phù hợp nhất với bạn</p>
        </div>

        <div class="row g-4">
          <div v-for="cat in homeCategories" :key="cat.id" class="col-md-4">
            <div class="luxury-category-card" @click="$router.push(`/products?category=${cat.id}`)">
              <div class="card-img-wrap">
                <img :src="cat.imageUrl || fallbackCategoryImage" :alt="cat.name">
                <div class="card-overlay-mix"></div>
              </div>
              <div class="card-content-abs">
                <h3 class="fw-800 mb-0 text-white">{{ cat.name }}</h3>
                <span class="shop-now-text text-white-50">XEM CHI TIẾT <i class="bi bi-arrow-right"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- New Arrivals Section -->
    <section class="py-5 product-showcase-section">
      <div class="container py-5">
        <div class="d-flex justify-content-between align-items-end mb-5">
          <div class="section-title-left">
            <h2 class="fw-800 text-main mb-0">THIẾT KẾ MỚI NHẤT</h2>
            <p class="text-muted mb-0 mt-2">Khám phá bộ sưu tập thiết kế mới nhất từ Sunny</p>
          </div>
          <div class="pagination-minimal d-flex gap-2">
            <button @click="prevNewPage" :disabled="currentNewPage === 1" class="btn-arrow-lux"><i class="bi bi-chevron-left"></i></button>
            <button @click="nextNewPage" :disabled="currentNewPage >= totalNewPages" class="btn-arrow-lux"><i class="bi bi-chevron-right"></i></button>
          </div>
        </div>

        <div v-if="loading" class="luxury-loading-stage py-5">
          <div class="loader-wave"><span></span><span></span><span></span></div>
        </div>
        <div v-else class="row g-4 animate-grid-in">
          <div v-for="product in paginatedNewProducts" :key="product.id" class="col-sm-6 col-lg-3">
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </section>

    <!-- AI Recommendation Section -->
    <section v-if="recommendedProducts.length > 0" class="py-5 bg-light product-showcase-section">
      <div class="container py-5">
        <div class="d-flex justify-content-between align-items-end mb-5">
          <div class="section-title-left">
            <span class="text-accent text-uppercase fw-bold ls-widest small d-block mb-1">GỢI Ý TỪ TRÍ TUỆ NHÂN TẠO</span>
            <h2 class="fw-800 text-main mb-0">Dành Riêng Cho Bạn</h2>
            <p class="text-muted mb-0 mt-2">Tuyển chọn các thiết kế dựa trên phong cách của bạn</p>
          </div>
        </div>

        <div v-if="aiLoading" class="luxury-loading-stage py-5">
          <div class="loader-wave"><span></span><span></span><span></span></div>
        </div>
        <div v-else class="row g-4 animate-grid-in">
          <div v-for="product in recommendedProducts.slice(0, 4)" :key="product.id" class="col-sm-6 col-lg-3">
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </section>

    <!-- Luxury Promo Banner -->
    <section class="luxury-promo-banner my-5 d-flex align-items-center">
      <div class="banner-glass-overlay"></div>
      <div class="container py-5 text-center position-relative z-2">
        <div class="promo-badge mb-3 mx-auto">EXCLUSIVE OFFER</div>
        <h2 class="display-4 fw-800 text-white mb-4 ls-wide">MÙA HÈ RỰC RỠ <br><span class="text-italic-gold">GIẢM ĐẾN 50%</span></h2>
        <p class="text-white-50 max-w-600 mx-auto mb-5 opacity-90">Khám phá bộ sưu tập mới nhất với mức giá ưu đãi cực hấp dẫn dành cho những tín đồ thời trang thực thụ.</p>
        <router-link to="/products" class="btn-luxury-gold px-5 py-3 text-decoration-none shadow-gold-sm">SĂN ƯU ĐÃI NGAY</router-link>
      </div>
    </section>

    <!-- Special Offers Section -->
    <section class="py-5 bg-soft-gray product-showcase-section">
      <div class="container py-5">
        <div class="d-flex justify-content-between align-items-end mb-5">
          <div class="section-title-left">
            <h2 class="fw-800 text-main mb-0">ƯU ĐÃI ĐẶC BIỆT</h2>
            <p class="text-muted mb-0 mt-2">Sở hữu những thiết kế tuyệt vời với giá hấp dẫn</p>
          </div>
          <div class="pagination-minimal d-flex gap-2">
            <button @click="prevSalePage" :disabled="currentSalePage === 1" class="btn-arrow-lux"><i class="bi bi-chevron-left"></i></button>
            <button @click="nextSalePage" :disabled="currentSalePage >= totalSalePages" class="btn-arrow-lux"><i class="bi bi-chevron-right"></i></button>
          </div>
        </div>

        <div v-if="loading" class="luxury-loading-stage py-5">
          <div class="loader-wave"><span></span><span></span><span></span></div>
        </div>
        <div v-else class="row g-4 animate-grid-in">
          <div v-for="product in paginatedSaleProducts" :key="product.id" class="col-sm-6 col-lg-3">
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </section>


  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from '../../utils/axios';
import aiService from '../../services/aiService';
import ProductCard from '../components/ProductCard.vue';

const allProducts = ref([]);
const homeCategories = ref([]);
const recommendedProducts = ref([]);
const loading = ref(true);
const aiLoading = ref(true);
const error = ref(null);

const fallbackCategoryImage = 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1200';

// Thiết kế mới: Sắp xếp theo ngày tạo (createdAt) mới nhất
const newProducts = computed(() => {
  return [...allProducts.value]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 16);
});

// Ưu đãi đặc biệt: Sắp xếp theo % giảm giá cao nhất
const saleProducts = computed(() => {
  return [...allProducts.value]
    .filter(p => p.salePrice && p.salePrice < p.price)
    .sort((a, b) => {
      const discountA = (a.price - a.salePrice) / a.price;
      const discountB = (b.price - b.salePrice) / b.price;
      return discountB - discountA;
    })
    .slice(0, 16);
});

// Pagination States
const currentNewPage = ref(1);
const currentSalePage = ref(1);
const pageSize = 4;

const paginatedNewProducts = computed(() => {
  const start = (currentNewPage.value - 1) * pageSize;
  return newProducts.value.slice(start, start + pageSize);
});

const paginatedSaleProducts = computed(() => {
  const start = (currentSalePage.value - 1) * pageSize;
  return saleProducts.value.slice(start, start + pageSize);
});

const totalNewPages = computed(() => Math.ceil(newProducts.value.length / pageSize));
const totalSalePages = computed(() => Math.ceil(saleProducts.value.length / pageSize));

// Pagination Handlers
const nextNewPage = () => { if (currentNewPage.value < totalNewPages.value) currentNewPage.value++; };
const prevNewPage = () => { if (currentNewPage.value > 1) currentNewPage.value--; };
const nextSalePage = () => { if (currentSalePage.value < totalSalePages.value) currentSalePage.value++; };
const prevSalePage = () => { if (currentSalePage.value > 1) currentSalePage.value--; };

onMounted(async () => {
  try {
    const response = await axios.get('/products');
    allProducts.value = response.data;

    const categoryResponse = await axios.get('/categories');
    homeCategories.value = (categoryResponse.data || []).filter(cat => cat.showOnHomepage);
    
    // Load AI Recommendations
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const aiResponse = await aiService.getRecommendationsForUser(user ? user.id : null);
      if (aiResponse.data && aiResponse.data.recommendations) {
        // Map back to standard product structure matching backend
        recommendedProducts.value = aiResponse.data.recommendations.map(r => ({
          id: r.product_id,
          name: r.name,
          price: r.price,
          salePrice: r.sale_price,
          imageUrl: r.image_url,
          images: r.image_url ? [{ imageUrl: r.image_url, isPrimary: true }] : [],
          slug: r.slug,
          shortDescription: r.reason || ''
        }));
      }
    } catch (e) {
      console.error('Không thể tải gợi ý AI:', e);
    } finally {
      aiLoading.value = false;
    }
  } catch (err) {
    console.error('Error fetching products:', err);
    error.value = 'Không thể tải dữ liệu trang chủ.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.home-page {
  --accent: #28a745;
  --gold: #d4af37;
  --text-main: #1a1a1a;
  --bg-soft: #f8f9fa;
  --transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }
.max-w-500 { max-width: 500px; }
.max-w-600 { max-width: 600px; }

/* Hero Banner */
.hero-banner-premium {
  height: 100vh;
  min-height: 700px;
  background-image: url('https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2000');
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
}

.hero-bg-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 100%);
}

.text-italic-gold {
  font-style: italic;
  color: var(--gold);
}

.btn-luxury-gold {
  background: var(--gold);
  color: white;
  border: none;
  font-weight: 800;
  letter-spacing: 0.1em;
  transition: var(--transition);
}

.btn-luxury-gold:hover {
  background: #b8962d;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(212, 175, 55, 0.3);
}

.btn-luxury-outline-white {
  background: transparent;
  border: 1.5px solid white;
  color: white;
  font-weight: 800;
  letter-spacing: 0.1em;
  transition: var(--transition);
}

.btn-luxury-outline-white:hover {
  background: white;
  color: black;
}

/* Category Cards */
.luxury-category-card {
  position: relative;
  height: 480px;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: var(--transition);
}

.card-img-wrap {
  width: 100%; height: 100%;
}

.card-img-wrap img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: var(--transition);
}

.card-overlay-mix {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.7) 100%);
}

.card-content-abs {
  position: absolute;
  bottom: 40px;
  left: 40px;
  z-index: 2;
}

.luxury-category-card:hover img {
  transform: scale(1.1);
}

.luxury-category-card:hover {
  transform: translateY(-10px);
}

/* Pagination Minimal */
.btn-arrow-lux {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  border: 1.5px solid #eee;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
}

.btn-arrow-lux:hover:not(:disabled) {
  border-color: var(--text-main);
  background: var(--text-main);
  color: white;
}

.btn-arrow-lux:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* Loading Wave */
.loader-wave {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.loader-wave span {
  width: 10px; height: 10px;
  background: var(--gold);
  border-radius: 50%;
  animation: wave 1.2s infinite ease-in-out;
}

.loader-wave span:nth-child(2) { animation-delay: 0.2s; }
.loader-wave span:nth-child(3) { animation-delay: 0.4s; }

@keyframes wave {
  0%, 40%, 100% { transform: translateY(0); }
  20% { transform: translateY(-10px); }
}

/* Luxury Promo Banner */
.luxury-promo-banner {
  height: 500px;
  background-image: url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000');
  background-size: cover;
  background-position: center;
  background-attachment: fixed; /* Parallax effect */
  position: relative;
  overflow: hidden;
}

.banner-glass-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.4));
  backdrop-filter: blur(2px);
}

.promo-badge {
  background: var(--gold);
  color: white;
  padding: 4px 15px;
  border-radius: 50px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  width: fit-content;
}

.ls-wide { letter-spacing: 0.05em; }

.shadow-gold-sm {
  box-shadow: 0 4px 15px rgba(212, 175, 55, 0.4);
}


/* Animations */
.animate-fade-in {
  animation: fadeIn 1.2s ease-out forwards;
}

.animate-grid-in {
  animation: fadeInUp 0.8s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.bg-soft-gray { background-color: #fcfcfc; }
.divider-gold { width: 60px; height: 3px; background: var(--gold); }
</style>
