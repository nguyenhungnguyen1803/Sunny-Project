<template>
  <div class="luxury-card h-100">
    <div class="card-image-wrapper">
      <router-link :to="`/products/${product.slug}`">
        <img 
          :src="product.imageUrl || 'https://via.placeholder.com/600x600?text=Sunny+Collection'" 
          :alt="product.name"
          class="card-main-img"
        >
      </router-link>
      
      <!-- Premium Badges -->
      <div class="badge-stack" v-if="product.salePrice">
        <span class="discount-badge">-{{ calculateDiscount(product.price, product.salePrice) }}%</span>
      </div>

      <!-- Action Overlay -->
      <div class="image-overlay">
        <button
          @click.prevent="handleWishlistToggle"
          class="overlay-btn wishlist-btn"
          :class="{ 'is-active': isWishlisted }"
        >
          <i class="bi" :class="isWishlisted ? 'bi-heart-fill' : 'bi-heart'"></i>
        </button>
        <button 
          @click.prevent="handleQuickView"
          class="overlay-btn quickview-btn"
        >
          <i class="bi bi-eye"></i>
        </button>
      </div>
    </div>

    <div class="card-details">
      <div class="brand-name">{{ product.brand || 'Sunny Collection' }}</div>
      <router-link :to="`/products/${product.slug}`" class="product-link">
        <h3 class="product-name">{{ product.name }}</h3>
      </router-link>
      
      <div class="price-stack">
        <div v-if="product.salePrice" class="price-row">
          <span class="price-current">{{ formatPrice(product.salePrice) }}</span>
          <span class="price-old">{{ formatPrice(product.price) }}</span>
        </div>
        <div v-else class="price-row">
          <span class="price-current">{{ formatPrice(product.price) }}</span>
        </div>
      </div>

      <button 
        @click.prevent="handleAddToCart"
        class="add-to-cart-minimal"
      >
        <i class="bi bi-cart-plus me-2"></i>THÊM
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useToast } from 'vue-toastification';
import { useRouter } from 'vue-router';
import useStore from '../store/index';

const toast = useToast();
const router = useRouter();
const selectedSize = ref(null);
const selectedColor = ref(null);
const quantity = ref(1);

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const { wishlist, addToWishlist, removeFromWishlist, addToCart } = useStore();

const isWishlisted = computed(() => wishlist.value.some(item => item.id === props.product.id));

const handleWishlistToggle = () => {
  if (isWishlisted.value) {
    removeFromWishlist(props.product.id);
    toast.success('Đã xóa khỏi danh sách yêu thích');
  } else {
    const success = addToWishlist(props.product);
    if (success) {
      toast.success('Đã thêm vào danh sách yêu thích');
    }
  }
};

const handleAddToCart = () => {
  // If product has variants, redirect to detail page instead of simple add
  if (props.product.hasVariants || (props.product.variants && props.product.variants.length > 0)) {
    router.push(`/products/${props.product.slug}`);
    return;
  }

  const success = addToCart(props.product, quantity.value, selectedSize.value, selectedColor.value);
  if (success) {
    toast.success('Đã thêm vào giỏ hàng');
  }
};

const handleQuickView = () => {
  router.push(`/products/${props.product.slug}`);
};

const formatPrice = (price) => {
  if (!price) return '0₫';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const calculateDiscount = (originalPrice, salePrice) => {
  if (!originalPrice || !salePrice) return 0;
  const discount = ((originalPrice - salePrice) / originalPrice) * 100;
  return Math.round(discount);
};
</script>

<style scoped>
.luxury-card {
  --accent: #28a745;
  --text-main: #1a1a1a;
  --text-muted: #888;
  --transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  background: white;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: var(--transition);
}

.card-image-wrapper {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  background: #fdfdfd;
  border-radius: 12px;
}

.card-main-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition);
}

.luxury-card:hover .card-main-img {
  transform: scale(1.08);
}

/* Image Overlays */
.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.05);
  opacity: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 12px;
  gap: 8px;
  transition: var(--transition);
}

.luxury-card:hover .image-overlay {
  opacity: 1;
}

.overlay-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-main);
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  transform: translateX(20px);
  transition: var(--transition);
}

.luxury-card:hover .overlay-btn {
  transform: translateX(0);
}

.overlay-btn:hover {
  background: var(--text-main);
  color: white;
}

.wishlist-btn.is-active {
  color: #ff5252;
}

/* Badges */
.badge-stack {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
}

.discount-badge {
  background: #ff5252;
  color: white;
  padding: 4px 10px;
  font-size: 0.7rem;
  font-weight: 800;
  border-radius: 4px;
  letter-spacing: 0.05em;
}

/* Details Section */
.card-details {
  padding: 16px 4px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.brand-name {
  font-size: 0.65rem;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  margin-bottom: 6px;
}

.product-link {
  text-decoration: none;
  color: inherit;
}

.product-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 2.8em;
  transition: color 0.3s;
}

.product-name:hover {
  color: var(--accent);
}

.price-stack {
  margin-bottom: 16px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.price-current {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-main);
}

.price-old {
  font-size: 0.85rem;
  color: var(--text-muted);
  text-decoration: line-through;
}

.add-to-cart-minimal {
  margin-top: auto;
  width: 100%;
  border: 1.5px solid #eee;
  background: transparent;
  padding: 10px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  border-radius: 8px;
  transition: var(--transition);
}

.luxury-card:hover .add-to-cart-minimal {
  background: var(--text-main);
  color: white;
  border-color: var(--text-main);
}
</style>
