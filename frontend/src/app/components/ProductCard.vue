<template>
  <div class="luxury-card h-100" @click="goToDetail">
    <div class="card-image-wrapper">
      <img 
        :src="product.imageUrl || 'https://via.placeholder.com/600x600?text=Sunny+Collection'" 
        :alt="product.name"
        class="card-main-img"
      >
      
      <!-- Premium Badges -->
      <div class="badge-stack" v-if="product.salePrice">
        <span class="discount-badge">-{{ calculateDiscount(product.price, product.salePrice) }}%</span>
      </div>

      <!-- Action Overlay -->
      <div class="image-overlay">
        <button
          @click.stop="handleWishlistToggle"
          class="overlay-btn wishlist-btn"
          :class="{ 'is-active': isWishlisted }"
        >
          <i class="bi" :class="isWishlisted ? 'bi-heart-fill' : 'bi-heart'"></i>
        </button>
      </div>
    </div>

    <div class="card-details">
      <div class="brand-name">{{ product.brand || 'Sunny Collection' }}</div>
      <h3 class="product-name">{{ product.name }}</h3>
      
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
        @click.stop="showQuickAdd = true"
        class="add-to-cart-minimal"
      >
        <i class="bi" :class="hasVariants ? 'bi-cart-plus' : 'bi-cart-plus'"></i>
        <span class="ms-2">THÊM</span>
      </button>
    </div>

    <!-- Quick Add Bottom Drawer -->
    <Teleport to="body">
      <div v-if="showQuickAdd" class="quick-add-overlay" @click="showQuickAdd = false">
        <transition name="drawer-slide">
          <div v-if="showQuickAdd" class="quick-add-drawer glass-effect shadow-lg" @click.stop>
            <div class="drawer-header d-flex justify-content-between align-items-center p-3 border-bottom">
              <h5 class="mb-0 fw-bold luxury-text small ls-widest text-uppercase">Tùy chọn sản phẩm</h5>
              <button @click="showQuickAdd = false" class="btn-close-drawer btn btn-link text-dark p-0">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            
            <div class="drawer-body p-4">
              <div class="d-flex gap-3 mb-4">
                <div class="drawer-img-wrapper rounded-3 shadow-sm">
                  <img :src="product.imageUrl || 'https://via.placeholder.com/150'" class="img-fluid">
                </div>
                <div class="flex-grow-1">
                  <h6 class="fw-bold mb-1">{{ product.name }}</h6>
                  <div class="price-stack-drawer">
                    <span v-if="product.salePrice" class="price-now fw-bold text-dark">{{ formatPrice(product.salePrice) }}</span>
                    <span v-else class="price-now fw-bold text-dark">{{ formatPrice(product.price) }}</span>
                  </div>
                </div>
              </div>

              <!-- Variants selection -->
              <div v-if="fullProduct" class="selection-area">
                <div v-if="uniqueColors.length > 0" class="selection-group mb-4">
                  <label class="small fw-bold text-secondary ls-wide mb-2">MÀU SẮC: {{ selectedColor || 'Chưa chọn' }}</label>
                  <div class="color-options d-flex flex-wrap gap-2">
                    <div 
                      v-for="color in uniqueColors" 
                      :key="color"
                      @click="selectedColor = color"
                      class="color-node"
                      :class="{ 'active': selectedColor === color }"
                      :style="{ backgroundColor: getColorValue(color) }"
                    >
                      <div class="ring"></div>
                    </div>
                  </div>
                </div>

                <div v-if="uniqueSizes.length > 0" class="selection-group mb-4">
                  <label class="small fw-bold text-secondary ls-wide mb-2">KÍCH THƯỚC: {{ selectedSize || 'Chưa chọn' }}</label>
                  <div class="size-options d-flex flex-wrap gap-2">
                    <button 
                      v-for="size in uniqueSizes" 
                      :key="size"
                      @click="selectedSize = size"
                      class="size-node px-3 py-2 rounded-3 border transition-all"
                      :class="{ 'active': selectedSize === size }"
                    >
                      {{ size }}
                    </button>
                  </div>
                </div>

                <div class="selection-group mb-4">
                  <label class="small fw-bold text-secondary ls-wide mb-2">SỐ LƯỢNG</label>
                  <div class="qty-node d-inline-flex align-items-center rounded-pill border px-2 py-1 bg-light">
                    <button @click="quantity > 1 ? quantity-- : null" class="btn btn-link py-0 px-2 text-dark"><i class="bi bi-dash"></i></button>
                    <span class="px-2 fw-bold">{{ quantity }}</span>
                    <button @click="quantity++" class="btn btn-link py-0 px-2 text-dark"><i class="bi bi-plus"></i></button>
                  </div>
                </div>
              </div>
              <div v-else class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-dark" role="status"></div>
                <p class="small text-muted mt-2 ls-wide">Đang tải phân loại...</p>
              </div>
            </div>

            <div class="drawer-footer p-3 border-top bg-white">
              <button 
                @click="submitAddToCart" 
                class="btn-submit-cart w-100 py-3 rounded-4 fw-bold text-uppercase ls-widest"
                :disabled="!isSelectionValid"
              >
                {{ isSelectionValid ? 'XÁC NHẬN THÊM' : 'VUI LÒNG CHỌN' }}
              </button>
            </div>
          </div>
        </transition>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useToast } from 'vue-toastification';
import { useRouter } from 'vue-router';
import useStore from '../store/index';
import productService from '../../services/productService';

const toast = useToast();
const router = useRouter();
const selectedSize = ref(null);
const selectedColor = ref(null);
const quantity = ref(1);
const showQuickAdd = ref(false);
const fullProduct = ref(null);

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const { wishlist, addToWishlist, removeFromWishlist, addToCart } = useStore();

const isWishlisted = computed(() => wishlist.value.some(item => item.id === props.product.id));
const hasVariants = computed(() => props.product.hasVariants || (props.product.variants && props.product.variants.length > 0));

const uniqueColors = computed(() => {
    if (!fullProduct.value || !fullProduct.value.variants) return [];
    const colors = fullProduct.value.variants.map(v => v.color).filter(v => v);
    return [...new Set(colors)];
});

const uniqueSizes = computed(() => {
    if (!fullProduct.value || !fullProduct.value.variants) return [];
    let queryColors = fullProduct.value.variants;
    if (selectedColor.value) {
        queryColors = queryColors.filter(v => v.color === selectedColor.value);
    }
    const sizes = queryColors.map(v => v.size).filter(v => v);
    return [...new Set(sizes)];
});

const isSelectionValid = computed(() => {
    if (!fullProduct.value) return false;
    const needsColor = uniqueColors.value.length > 0;
    const needsSize = uniqueSizes.value.length > 0;
    return (!needsColor || selectedColor.value) && (!needsSize || selectedSize.value);
});

const goToDetail = () => {
  router.push(`/products/${props.product.slug}`);
};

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

const fetchProductDetail = async () => {
    try {
        const data = await productService.getProductBySlug(props.product.slug);
        fullProduct.value = data;
    } catch (error) {
        console.error('Error fetching product for quick add:', error);
    }
};

watch(showQuickAdd, (newVal) => {
    if (newVal && !fullProduct.value) {
        fetchProductDetail();
    }
});

const submitAddToCart = async () => {
    if (!isSelectionValid.value) return;

    const success = await addToCart(fullProduct.value, quantity.value, selectedSize.value, selectedColor.value);
    if (success) {
        toast.success('Đã thêm vào giỏ hàng');
        showQuickAdd.value = false;
        // Reset state
        selectedSize.value = null;
        selectedColor.value = null;
        quantity.value = 1;
    }
};

const handleAddToCart = async () => {
  // If product has variants or we want to show choices, show quick add drawer
  showQuickAdd.value = true;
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

const getColorValue = (colorName) => {
  const colorMap = {
    'Đen': '#000000', 'Trắng': '#FFFFFF', 'Đỏ': '#FF0000', 'Xanh': '#0000FF',
    'Vàng': '#FFFF00', 'Hồng': '#FFC0CB', 'Xám': '#808080', 'Cam': '#FFA500',
    'Rêu': '#556B2F', 'Nâu': '#8B4513', 'Xanh navy': '#000080', 'Tím': '#800080'
  };
  return colorMap[colorName] || '#CCCCCC';
};
</script>

<style scoped>
.luxury-card {
  --accent: #d4af37;
  --text-main: #1a1a1a;
  --text-muted: #888;
  --transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  background: white;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: var(--transition);
  cursor: pointer;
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
  background: var(--accent);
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

.product-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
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
  color: var(--accent);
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
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

/* Bottom Drawer Styles */
.quick-add-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(4px);
    z-index: 9999;
}

.quick-add-drawer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-radius: 24px 24px 0 0;
    max-height: 80vh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

.drawer-slide-enter-active, .drawer-slide-leave-active {
    transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.drawer-slide-enter-from, .drawer-slide-leave-to {
    transform: translateY(100%);
}

.drawer-img-wrapper {
    width: 60px;
    height: 60px;
    overflow: hidden;
}

.drawer-img-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

/* Selection Styles */
.color-node {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    position: relative;
    border: 1px solid #eee;
}

.color-node .ring {
    position: absolute;
    top: -3px;
    left: -3px;
    right: -3px;
    bottom: -3px;
    border: 2px solid transparent;
    border-radius: 50%;
}

.color-node.active .ring {
    border-color: var(--accent);
}

.size-node {
    background: white;
    color: #1a1a1a;
    font-size: 0.8rem;
    font-weight: 700;
}

.size-node.active {
    background: var(--accent);
    color: white;
    border-color: var(--accent);
}

.btn-submit-cart {
    background: var(--accent);
    color: white;
    border: none;
    transition: all 0.3s;
}

.btn-submit-cart:hover:not(:disabled) {
    background: #b8962d;
    transform: translateY(-2px);
}

.btn-submit-cart:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.luxury-text { letter-spacing: 0.1em; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.05em; }
</style>

