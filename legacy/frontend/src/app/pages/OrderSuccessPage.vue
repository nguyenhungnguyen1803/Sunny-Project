<template>
  <div class="order-success-page py-5">
    <div class="container py-5">
      <!-- Success Message Section -->
      <div class="glass-card rounded-5 p-5 text-center mb-5 animate-fade-in-up">
        <div class="success-icon-wrapper mb-4 mx-auto">
          <i class="bi bi-check-lg text-white display-4"></i>
        </div>
        
        <h1 class="display-4 fw-800 luxury-text-gold mb-3 text-uppercase ls-wide">
          Đặt Hàng Thành Công!
        </h1>
        <p class="lead text-muted mb-4" style="max-width: 600px; margin: 0 auto;">
          Cảm ơn bạn đã tin tưởng và mua sắm tại Sunny. Đơn hàng của bạn đang được xử lý và sẽ sớm được giao đến bạn.
        </p>

        <div class="d-flex justify-content-center gap-3 flex-wrap">
          <router-link to="/account/orders" class="btn btn-luxury-black px-5 py-3 rounded-pill fw-bold text-uppercase ls-widest">
            <i class="bi bi-box-seam me-2"></i>Xem Đơn Vừa Đặt
          </router-link>
          <router-link to="/products" class="btn btn-outline-gold px-5 py-3 rounded-pill fw-bold text-uppercase ls-widest">
            Tiếp Tục Mua Hàng
          </router-link>
        </div>
      </div>

      <!-- Related Products Section -->
      <div class="related-products animate-fade-in-up" style="animation-delay: 0.2s;">
        <h3 class="h4 fw-800 text-center mb-5 luxury-text-gold ls-widest text-uppercase">
          <span class="border-bottom border-gold pb-2 px-4">Có Thể Bạn Sẽ Thích</span>
        </h3>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-gold" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>

        <div v-else class="row g-4 row-cols-1 row-cols-sm-2 row-cols-md-4 justify-content-center">
          <div v-for="product in relatedProducts" :key="product.id" class="col">
            <div class="product-card-wrapper">
              <ProductCard :product="product" />
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import productService from '../../services/productService';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();
const relatedProducts = ref([]);
const loading = ref(true);

const fetchRelatedProducts = async () => {
  try {
    const productId = route.query.productId;
    if (productId) {
      const product = await productService.getProductById(productId);
      if (product && product.categoryIds && product.categoryIds.length > 0) {
        const related = await productService.getRelatedProducts(productId, product.categoryIds, 4);
        if (Array.isArray(related)) {
          relatedProducts.value = related.slice(0, 4);
        } else if (related.content) {
          relatedProducts.value = related.content.slice(0, 4);
        }
        loading.value = false;
        return;
      }
    }

    const response = await productService.getAllProducts({ 
        limit: 4,
        sortBy: 'newest'
    }); 
    if (Array.isArray(response)) {
         relatedProducts.value = response.slice(0, 4);
    } else if (response.content) {
         relatedProducts.value = response.content.slice(0, 4);
    }
  } catch (error) {
    console.error('Failed to fetch related products', error);
  } finally {
    loading.value = false;
  }
};

const copyContent = (text) => {
  navigator.clipboard.writeText(text);
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

onMounted(() => {
  fetchRelatedProducts();
});
</script>

<style scoped>
.order-success-page {
  background-color: #f8f9fa;
  min-height: 80vh;
}

.glass-card {
  background: white;
  box-shadow: 0 10px 40px rgba(0,0,0,0.05);
  border: 1px solid rgba(0,0,0,0.02);
}

.success-icon-wrapper {
  width: 100px;
  height: 100px;
  background: #28a745;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 20px rgba(40, 167, 69, 0.3);
  animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.luxury-text-gold { color: #d4af37; }
.text-gold { color: #d4af37; }
.border-gold { border-color: #d4af37 !important; }

.btn-luxury-black {
  background: #111;
  color: white;
  transition: all 0.3s;
}
.btn-luxury-black:hover {
  background: #333;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.2);
  color: white;
}

.btn-outline-gold {
  border: 2px solid #d4af37;
  color: #d4af37;
  transition: all 0.3s;
}
.btn-outline-gold:hover {
  background: #d4af37;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(212, 175, 55, 0.3);
}

.product-card-wrapper {
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  height: 100%;
}
.product-card-wrapper:hover {
  transform: translateY(-5px);
}

@keyframes scaleIn {
  from { transform: scale(0); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

@keyframes fadeInUp {
  to { opacity: 1; transform: translateY(0); }
}

.ls-wide { letter-spacing: 0.05em; }
.ls-widest { letter-spacing: 0.15em; }
</style>
