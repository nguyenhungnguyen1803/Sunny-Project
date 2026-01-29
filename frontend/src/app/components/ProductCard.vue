<template>
  <div class="card h-100 border-0 shadow-sm product-card transition-all">
    <div class="position-relative overflow-hidden bg-light ratio ratio-1x1 rounded-top">
      <router-link :to="`/products/${product.slug}`" class="text-decoration-none">
        <img 
          :src="product.imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'" 
          :alt="product.name"
          class="card-img-top w-100 h-100 object-fit-cover transition-transform"
        >
      </router-link>



      <!-- Wishlist Button -->
      <button
        @click.prevent="handleWishlistToggle"
        class="btn btn-light rounded-circle shadow-sm position-absolute top-0 end-0 m-2 p-2 d-flex align-items-center justify-content-center wishlist-btn-orange"
        style="width: 36px; height: 36px; z-index: 10;"
        title="Thêm vào yêu thích"
      >
        <i class="bi" :class="isWishlisted ? 'bi-heart-fill text-sunny' : 'bi-heart text-sunny'"></i>
      </button>
    </div>

    <div class="card-body p-3 pt-4 d-flex flex-column">
      <router-link :to="`/products/${product.slug}`" class="text-decoration-none">
        <h5 class="card-title fw-semibold text-truncate mb-2 text-sunny" :title="product.name">
          {{ product.name }}
        </h5>
      </router-link>
      
      <div class="d-flex align-items-end justify-content-between mt-auto">
        <div class="price-section">
          <div v-if="product.salePrice">
            <div class="mb-1">
              <span class="text-muted text-decoration-line-through small me-2">{{ formatPrice(product.price) }}</span>
              <span class="text-danger fw-bold small">-{{ calculateDiscount(product.price, product.salePrice) }}%</span>
            </div>
            <div class="fw-bold text-danger fs-5">{{ formatPrice(product.salePrice) }}</div>
          </div>
          <span v-else class="fw-bold text-sunny fs-5">{{ formatPrice(product.price) }}</span>
        </div>

        <button 
          @click.prevent="handleAddToCart"
          class="btn btn-sunny btn-sm rounded-pill px-3 d-flex align-items-center gap-2 transition-colors"
        >
          <i class="bi bi-cart-plus"></i>
          Thêm
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useToast } from 'vue-toastification';
import useStore from '../store/index';

const toast = useToast();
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
  if (props.product.hasVariants && (!selectedSize.value || !selectedColor.value)) {
    toast.error('Vui lòng chọn kích thước và màu sắc');
    return;
  }

  const success = addToCart(props.product, quantity.value, selectedSize.value, selectedColor.value);
  if (success) {
    toast.success('Đã thêm vào giỏ hàng');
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
.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
}

.transition-all {
  transition: all 0.3s ease;
}

.transition-transform {
  transition: transform 0.5s ease;
}

.product-card:hover .card-img-top {
  transform: scale(1.05);
}

.price-section {
  flex: 1;
}



</style>
