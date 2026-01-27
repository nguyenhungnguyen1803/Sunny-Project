<template>
  <div class="wishlist-page">
    <div class="container py-5">
      <!-- Header Section -->
      <div class="header-section mb-5">
        <div class="row align-items-center">
          <div class="col-md-8">
            <div class="d-flex align-items-center mb-3">
              <div class="icon-wrapper me-3">
                <i class="bi bi-heart-fill"></i>
              </div>
              <div>
                <h1 class="display-5 fw-bold text-dark mb-1">Danh Sách Yêu Thích</h1>
                <p class="text-muted mb-0">Những sản phẩm bạn đã lưu để mua sau</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 text-md-end">
            <div class="stats-badge">
              <i class="bi bi-heart-fill text-sunny me-2"></i>
              <span class="fw-bold">{{ wishlist.length }}</span> sản phẩm
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="wishlist.length === 0" class="empty-state-wrapper">
        <div class="empty-state">
          <div class="empty-icon-wrapper mb-4">
            <i class="bi bi-heart"></i>
          </div>
          <h3 class="fw-bold mb-3">Danh sách yêu thích trống</h3>
          <p class="text-muted mb-4">Thêm sản phẩm yêu thích để dễ dàng mua sắm sau này</p>
          <router-link to="/products" class="btn btn-sunny btn-lg rounded-pill px-5 shadow-sm">
            <i class="bi bi-shop me-2"></i>
            Khám Phá Sản Phẩm
          </router-link>
        </div>
      </div>

      <!-- Wishlist Grid -->
      <div v-else>
        <div class="row g-4">
          <div 
            v-for="product in wishlist" 
            :key="product.id" 
            class="col-12 col-sm-6 col-lg-4 col-xl-3"
          >
            <div class="product-card h-100">
              <!-- Product Image -->
              <div class="product-image-wrapper">
                <router-link :to="`/products/${product.slug}`">
                  <img 
                    :src="product.imageUrl || 'https://via.placeholder.com/400x400?text=No+Image'" 
                    :alt="product.name"
                    class="product-image"
                  >
                </router-link>

                <!-- Remove Button -->
                <button
                  @click="handleRemoveFromWishlist(product.id)"
                  class="btn-remove"
                  title="Xóa khỏi yêu thích"
                >
                  <i class="bi bi-trash3"></i>
                </button>

                <!-- Sale Badge -->
                <span v-if="product.salePrice" class="badge-sale">
                  <i class="bi bi-lightning-fill me-1"></i>
                  SALE
                </span>

                <!-- New Badge -->
                <span v-if="product.isNew" class="badge-new">
                  NEW
                </span>
              </div>

              <!-- Product Info -->
              <div class="product-body">
                <router-link :to="`/products/${product.slug}`" class="text-decoration-none">
                  <h6 class="product-title" :title="product.name">
                    {{ product.name }}
                  </h6>
                </router-link>

                <!-- Brand -->
                <p v-if="product.brand" class="product-brand mb-2">
                  <i class="bi bi-tag-fill me-1"></i>
                  {{ product.brand }}
                </p>

                <!-- Price -->
                <div class="price-wrapper mb-3">
                  <div v-if="product.salePrice">
                    <div class="price-original">{{ formatPrice(product.price) }}</div>
                    <div class="price-sale">{{ formatPrice(product.salePrice) }}</div>
                    <div class="price-discount">
                      -{{ calculateDiscount(product.price, product.salePrice) }}%
                    </div>
                  </div>
                  <div v-else class="price-regular">{{ formatPrice(product.price) }}</div>
                </div>

                <!-- Action Buttons -->
                <div class="d-grid gap-2">
                  <button 
                    @click="handleAddToCart(product)"
                    class="btn btn-sunny btn-add-cart"
                  >
                    <i class="bi bi-cart-plus me-2"></i>
                    Thêm Vào Giỏ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Actions -->
        <div class="bottom-actions mt-5">
          <div class="row g-3">
            <div class="col-md-6">
              <div class="info-box">
                <i class="bi bi-heart-fill text-sunny me-2"></i>
                <span>Bạn có <strong class="text-sunny">{{ wishlist.length }}</strong> sản phẩm yêu thích</span>
              </div>
            </div>
            <div class="col-md-6 text-md-end">
              <router-link to="/products" class="btn btn-outline-sunny rounded-pill px-4">
                <i class="bi bi-plus-circle me-2"></i>
                Thêm Sản Phẩm Mới
              </router-link>
            </div>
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

const toast = useToast();
const { wishlist, removeFromWishlist, addToCart } = useStore();

const handleRemoveFromWishlist = (productId) => {
  removeFromWishlist(productId);
  toast.success('Đã xóa khỏi danh sách yêu thích', {
    icon: '💔'
  });
};

const handleAddToCart = (product) => {
  const success = addToCart(product, 1);
  if (success) {
    toast.success('Đã thêm vào giỏ hàng', {
      icon: '🛒'
    });
  }
};

const formatPrice = (price) => {
  if (!price) return '0đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const calculateDiscount = (originalPrice, salePrice) => {
  if (!originalPrice || !salePrice) return 0;
  const discount = ((originalPrice - salePrice) / originalPrice) * 100;
  return Math.round(discount);
};
</script>

<style scoped>
/* Page Background */
.wishlist-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fff5f0 0%, #ffffff 100%);
}

/* Header Section */
.header-section {
  position: relative;
}

.icon-wrapper {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 16px rgba(251, 140, 0, 0.3);
}

.icon-wrapper i {
  font-size: 2rem;
  color: white;
}

.stats-badge {
  display: inline-block;
  background: white;
  padding: 1rem 2rem;
  border-radius: 50px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  font-size: 1.1rem;
}

/* Empty State */
.empty-state-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.empty-state {
  text-align: center;
  max-width: 500px;
  padding: 3rem 2rem;
  background: white;
  border-radius: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.empty-icon-wrapper {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #FFE5D0 0%, #FFD4B0 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.empty-icon-wrapper i {
  font-size: 3.5rem;
  color: #FB8C00;
}

/* Product Card */
.product-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 28px rgba(251, 140, 0, 0.2);
}

/* Product Image */
.product-image-wrapper {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  background: #f8f9fa;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-card:hover .product-image {
  transform: scale(1.1);
}

/* Remove Button */
.btn-remove {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 42px;
  height: 42px;
  background: white;
  border: none;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.btn-remove:hover {
  background: #dc3545;
  color: white;
  transform: scale(1.1);
}

.btn-remove i {
  font-size: 1.1rem;
}

/* Badges */
.badge-sale {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  color: white;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 8px rgba(220, 53, 69, 0.3);
  z-index: 5;
}

.badge-new {
  position: absolute;
  top: 60px;
  left: 12px;
  background: linear-gradient(135deg, #28a745 0%, #218838 100%);
  color: white;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 8px rgba(40, 167, 69, 0.3);
  z-index: 5;
}

/* Product Body */
.product-body {
  padding: 1.25rem;
}

.product-title {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  min-height: 2.8rem;
  transition: color 0.2s ease;
}

.product-title:hover {
  color: #FB8C00;
}

.product-brand {
  font-size: 0.875rem;
  color: #6c757d;
  margin: 0;
}

/* Price */
.price-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.price-regular {
  font-size: 1.5rem;
  font-weight: 700;
  color: #FB8C00;
}

.price-sale {
  font-size: 1.5rem;
  font-weight: 700;
  color: #dc3545;
}

.price-original {
  font-size: 0.9rem;
  color: #6c757d;
  text-decoration: line-through;
}

.price-discount {
  background: #dc3545;
  color: white;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

/* Buttons */
.btn-sunny {
  background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
  color: white;
  border: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-sunny:hover {
  background: linear-gradient(135deg, #F57C00 0%, #EF6C00 100%);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(251, 140, 0, 0.3);
}

.btn-add-cart {
  padding: 0.75rem;
  border-radius: 12px;
  font-size: 0.95rem;
}

.btn-outline-sunny {
  border: 2px solid #FB8C00;
  color: #FB8C00;
  background: transparent;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-outline-sunny:hover {
  background: #FB8C00;
  color: white;
  border-color: #FB8C00;
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(251, 140, 0, 0.2);
}

/* Bottom Actions */
.bottom-actions {
  background: white;
  padding: 1.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.info-box {
  display: flex;
  align-items: center;
  font-size: 1.05rem;
}

/* Text Colors */
.text-sunny {
  color: #FB8C00;
}

/* Responsive */
@media (max-width: 768px) {
  .icon-wrapper {
    width: 60px;
    height: 60px;
  }

  .icon-wrapper i {
    font-size: 1.5rem;
  }

  .stats-badge {
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
  }

  .empty-icon-wrapper {
    width: 100px;
    height: 100px;
  }

  .empty-icon-wrapper i {
    font-size: 3rem;
  }
}
</style>
