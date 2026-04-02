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
            <div class="drawer-header">
              <h5 class="drawer-title">Tùy chọn sản phẩm</h5>
              <button @click="showQuickAdd = false" class="btn-close-drawer">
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
                  <label class="selection-label">MÀU SẮC: <span class="selection-value">{{ selectedColor || 'Chưa chọn' }}</span></label>
                  <div class="color-options d-flex flex-wrap gap-3">
                    <div 
                      v-for="color in uniqueColors" 
                      :key="color"
                      @click="selectedColor = color"
                      class="color-node"
                      :class="{ 
                        'active': selectedColor === color,
                        'light-color': isLightColor(color)
                      }"
                      :style="{ backgroundColor: getColorValue(color) }"
                      :title="color"
                    >
                      <div class="ring"></div>
                    </div>
                  </div>
                </div>

                <div v-if="uniqueSizes.length > 0" class="selection-group mb-4">
                  <label class="selection-label">KÍCH THƯỚC: <span class="selection-value">{{ selectedSize || 'Chưa chọn' }}</span></label>
                  <div class="size-options d-flex flex-wrap gap-2">
                    <button 
                      v-for="size in uniqueSizes" 
                      :key="size"
                      @click="selectedSize = size"
                      class="size-node"
                      :class="{ 'active': selectedSize === size }"
                    >
                      {{ size }}
                    </button>
                  </div>
                </div>

                <div class="selection-group mb-4">
                  <label class="selection-label">SỐ LƯỢNG</label>
                  <div class="qty-node">
                    <button @click="quantity > 1 ? quantity-- : null" class="qty-btn" :disabled="quantity <= 1">
                      <i class="bi bi-dash"></i>
                    </button>
                    <span class="qty-value">{{ quantity }}</span>
                    <button @click="quantity < (selectedVariant ? selectedVariant.stockQuantity : 99) ? quantity++ : null" class="qty-btn" :disabled="selectedVariant && quantity >= selectedVariant.stockQuantity">
                      <i class="bi bi-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
              <div v-else class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-dark" role="status"></div>
                <p class="small text-muted mt-2 ls-wide">Đang tải phân loại...</p>
              </div>
            </div>

            <div class="drawer-footer p-3 border-top bg-white">
              <div v-if="selectedVariant" class="text-center mb-2 small fw-bold">
                <span v-if="selectedVariant.stockQuantity <= 0" class="text-danger">
                  <i class="bi bi-exclamation-triangle-fill me-1"></i>
                  Phân loại này đã hết hàng
                </span>
                <span v-else class="text-secondary">
                  Còn lại: <span class="text-dark">{{ selectedVariant.stockQuantity }}</span> sản phẩm
                </span>
              </div>
              <button 
                @click="submitAddToCart" 
                class="btn-submit-cart w-100 py-3 rounded-4 fw-bold text-uppercase ls-widest"
                :disabled="!isSelectionValid || (selectedVariant && selectedVariant.stockQuantity <= 0)"
              >
                <span v-if="selectedVariant && selectedVariant.stockQuantity <= 0">HẾT HÀNG</span>
                <span v-else>{{ isSelectionValid ? 'XÁC NHẬN THÊM' : 'VUI LÒNG CHỌN' }}</span>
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
    const uniqueColorList = [...new Set(colors)];
    
    // Sort colors in logical order: Neutrals -> Warm -> Cool -> Others
    const colorOrder = {
        // Neutrals
        'Đen': 1, 'Black': 1,
        'Trắng': 2, 'White': 2,
        'Xám': 3, 'Gray': 3, 'Grey': 3,
        'Xám đậm': 4, 'Dark Gray': 4,
        'Xám nhạt': 5, 'Light Gray': 5,
        
        // Warm colors
        'Đỏ': 10, 'Red': 10,
        'Đỏ tươi': 11, 'Bright Red': 11,
        'Đỏ đô': 12, 'Dark Red': 12,
        'Hồng': 13, 'Pink': 13,
        'Hồng nhạt': 14, 'Light Pink': 14,
        'Hồng đậm': 15, 'Hot Pink': 15,
        'Cam': 16, 'Orange': 16,
        'Cam nhạt': 17, 'Light Orange': 17,
        'Vàng': 18, 'Yellow': 18,
        'Vàng nhạt': 19, 'Light Yellow': 19,
        'Vàng gold': 20, 'Gold': 20,
        
        // Cool colors
        'Xanh lá': 30, 'Green': 30,
        'Xanh lá cây': 31, 'Forest Green': 31,
        'Xanh rêu': 32, 'Olive': 32, 'Rêu': 32,
        'Xanh mint': 33, 'Mint': 33,
        'Xanh': 34, 'Blue': 34,
        'Xanh dương': 35, 'Navy': 35,
        'Xanh navy': 36, 'Navy Blue': 36,
        'Xanh nhạt': 37, 'Light Blue': 37,
        'Xanh lam': 38, 'Sky Blue': 38,
        'Xanh da trời': 39,
        'Tím': 40, 'Purple': 40,
        'Tím nhạt': 41, 'Light Purple': 41,
        
        // Earth tones
        'Nâu': 50, 'Brown': 50,
        'Nâu đất': 51, 'Dark Brown': 51,
        'Nâu nhạt': 52, 'Light Brown': 52,
        'Be': 53, 'Beige': 53,
        'Kem': 54, 'Cream': 54,
        'Bạc': 55, 'Silver': 55
    };
    
    // Create a new sorted array (not mutating original)
    return [...uniqueColorList].sort((a, b) => {
        const orderA = colorOrder[a] || 999;
        const orderB = colorOrder[b] || 999;
        return orderA - orderB;
    });
});

const uniqueSizes = computed(() => {
    if (!fullProduct.value || !fullProduct.value.variants) return [];
    let queryColors = fullProduct.value.variants;
    if (selectedColor.value) {
        queryColors = queryColors.filter(v => v.color === selectedColor.value);
    }
    const sizes = queryColors.map(v => v.size).filter(v => v);
    const uniqueSizeList = [...new Set(sizes)];
    
    // Sort sizes: letter sizes first (XS, S, M, L, XL), then numeric sizes (36, 38, 40)
    const sizeOrder = { 'XS': 1, 'S': 2, 'M': 3, 'L': 4, 'XL': 5, 'XXL': 6, 'XXXL': 7 };
    
    return [...uniqueSizeList].sort((a, b) => {
        const aUpper = a.toUpperCase();
        const bUpper = b.toUpperCase();
        
        // Check if sizes are numeric
        const aIsNumeric = !isNaN(parseFloat(a)) && isFinite(a);
        const bIsNumeric = !isNaN(parseFloat(b)) && isFinite(b);
        
        // If both are letter sizes, use defined order
        if (!aIsNumeric && !bIsNumeric) {
            const orderA = sizeOrder[aUpper] || 999;
            const orderB = sizeOrder[bUpper] || 999;
            return orderA - orderB;
        }
        
        // If both are numeric, sort numerically
        if (aIsNumeric && bIsNumeric) {
            return parseFloat(a) - parseFloat(b);
        }
        
        // Letter sizes come before numeric sizes
        return aIsNumeric ? 1 : -1;
    });
});

const isSelectionValid = computed(() => {
    if (!fullProduct.value) return false;
    const needsColor = uniqueColors.value.length > 0;
    const needsSize = uniqueSizes.value.length > 0;
    return (!needsColor || selectedColor.value) && (!needsSize || selectedSize.value);
});

const selectedVariant = computed(() => {
    if (!fullProduct.value || !fullProduct.value.variants) return null;
    return fullProduct.value.variants.find(v => 
        (!selectedColor.value || v.color === selectedColor.value) && 
        (!selectedSize.value || v.size === selectedSize.value)
    );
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
  console.log('Color name from database:', colorName); // Debug log
  const colorMap = {
    // Vietnamese - Basic colors
    'Đen': '#000000',
    'Trắng': '#FFFFFF',
    'Xám': '#808080',
    'Xám đậm': '#4A4A4A',
    'Xám nhạt': '#D3D3D3',
    
    // Vietnamese - Warm colors
    'Đỏ': '#DC143C',
    'Đỏ tươi': '#FF0000',
    'Đỏ đô': '#8B0000',
    'Cam': '#FF6F00',
    'Cam nhạt': '#FFB74D',
    'Vàng': '#FFD700',
    'Vàng nhạt': '#FFF9C4',
    'Hồng': '#FF69B4',
    'Hồng nhạt': '#FFB6C1',
    'Hồng đậm': '#FF1493',
    
    // Vietnamese - Cool colors
    'Xanh dương': '#1976D2',
    'Xanh': '#0000FF',
    'Xanh navy': '#000080',
    'Xanh nhạt': '#87CEEB',
    'Xanh lam': '#4169E1',
    'Xanh da trời': '#00BFFF',
    'Xanh lá': '#2E7D32',
    'Xanh lá cây': '#228B22',
    'Xanh rêu': '#556B2F',
    'Rêu': '#556B2F',
    'Xanh mint': '#98FF98',
    
    // Vietnamese - Other colors
    'Tím': '#7B1FA2',
    'Tím nhạt': '#BA68C8',
    'Nâu': '#6D4C41',
    'Nâu đất': '#8B4513',
    'Nâu nhạt': '#A1887F',
    'Be': '#F5F5DC',
    'Kem': '#FFFACD',
    'Bạc': '#C0C0C0',
    'Vàng gold': '#FFD700',
    
    // English - Basic colors (for database compatibility)
    'Black': '#000000',
    'White': '#FFFFFF',
    'Gray': '#808080',
    'Grey': '#808080',
    'Dark Gray': '#4A4A4A',
    'Light Gray': '#D3D3D3',
    
    // English - Warm colors
    'Red': '#DC143C',
    'Bright Red': '#FF0000',
    'Dark Red': '#8B0000',
    'Orange': '#FF6F00',
    'Light Orange': '#FFB74D',
    'Yellow': '#FFD700',
    'Light Yellow': '#FFF9C4',
    'Pink': '#FF69B4',
    'Light Pink': '#FFB6C1',
    'Hot Pink': '#FF1493',
    
    // English - Cool colors
    'Blue': '#1976D2',
    'Navy': '#000080',
    'Navy Blue': '#000080',
    'Light Blue': '#87CEEB',
    'Sky Blue': '#00BFFF',
    'Green': '#2E7D32',
    'Forest Green': '#228B22',
    'Olive': '#556B2F',
    'Mint': '#98FF98',
    
    // English - Other colors
    'Purple': '#7B1FA2',
    'Light Purple': '#BA68C8',
    'Brown': '#6D4C41',
    'Dark Brown': '#8B4513',
    'Light Brown': '#A1887F',
    'Beige': '#F5F5DC',
    'Cream': '#FFFACD',
    'Silver': '#C0C0C0',
    'Gold': '#FFD700'
  };
  const result = colorMap[colorName] || '#CCCCCC';
  console.log(`Color '${colorName}' mapped to:`, result); // Debug log
  return result;
};

const isLightColor = (colorName) => {
  const lightColors = ['Trắng', 'Vàng nhạt', 'Xanh nhạt', 'Hồng nhạt', 'Kem', 'Be', 'Xám nhạt', 'Bạc',
                       'White', 'Light Yellow', 'Light Blue', 'Light Pink', 'Cream', 'Beige', 'Light Gray', 'Silver'];
  return lightColors.includes(colorName);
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
  color: var(--text-main);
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
    z-index: 1050;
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

/* Drawer Header Enhancements */
.drawer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
    background: linear-gradient(135deg, #fafafa 0%, #ffffff 100%);
    border-bottom: 1px solid #f0f0f0;
}

.drawer-title {
    margin: 0;
    font-size: 0.85rem;
    font-weight: 800;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--accent);
}

.btn-close-drawer {
    background: none;
    border: none;
    color: var(--text-main);
    font-size: 1.25rem;
    padding: 0.5rem;
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-close-drawer:hover {
    background: rgba(0, 0, 0, 0.05);
    transform: rotate(90deg);
}

/* Selection Labels */
.selection-label {
    display: block;
    font-size: 0.7rem;
    font-weight: 800;
    color: var(--text-main);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 0.75rem;
}

.selection-value {
    color: var(--accent);
    font-weight: 900;
}

/* Color Selection Styles */
.color-options {
    padding: 0.5rem 0;
}

.color-node {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    position: relative;
    border: 2px solid transparent;
    transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.color-node.light-color {
    border-color: #ddd;
}

.color-node:hover {
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.color-node .ring {
    position: absolute;
    top: -4px;
    left: -4px;
    right: -4px;
    bottom: -4px;
    border: 3px solid transparent;
    border-radius: 50%;
    transition: all 0.3s ease;
}

.color-node.active .ring {
    border-color: var(--accent);
}

.color-node.active {
    transform: scale(1.05);
}

/* Size Selection Styles */
.size-options {
    padding: 0.5rem 0;
}

.size-node {
    background: white;
    color: var(--text-main) !important;
    font-size: 0.85rem;
    font-weight: 700;
    padding: 0.6rem 1.25rem;
    border: 2px solid #e0e0e0;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 50px;
    text-align: center;
}

.size-node:hover {
    border-color: #1a1a1a;
    background: rgba(0, 0, 0, 0.05);
    color: var(--text-main) !important;
    transform: translateY(-2px);
}

.size-node.active {
    background: #1a1a1a;
    color: white !important;
    border-color: #1a1a1a;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
}

/* Quantity Selector Styles */
.qty-node {
    display: inline-flex;
    align-items: center;
    background: white;
    border: 2px solid #e0e0e0;
    border-radius: 12px;
    padding: 0.25rem 0.5rem;
    gap: 0.5rem;
}

.qty-btn {
    background: none;
    border: none;
    color: var(--text-main);
    font-size: 1rem;
    padding: 0.5rem;
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 8px;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.qty-btn:hover:not(:disabled) {
    background: rgba(212, 175, 55, 0.1);
    color: var(--accent);
}

.qty-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
}

.qty-value {
    font-weight: 800;
    font-size: 1rem;
    color: var(--text-main);
    min-width: 30px;
    text-align: center;
}

/* Submit Button Styles */
.btn-submit-cart {
    background: linear-gradient(135deg, #2c2c2c 0%, #1a1a1a 100%);
    color: white;
    border: none;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    font-size: 0.85rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    position: relative;
    overflow: hidden;
}

.btn-submit-cart::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s;
}

.btn-submit-cart:hover:not(:disabled)::before {
    left: 100%;
}

.btn-submit-cart:hover:not(:disabled) {
    background: linear-gradient(135deg, #1a1a1a 0%, #000000 100%);
    transform: translateY(-3px);
    box-shadow: 0 6px 25px rgba(0, 0, 0, 0.3);
}

.btn-submit-cart:active:not(:disabled) {
    transform: translateY(-1px);
}

.btn-submit-cart:disabled {
    background: linear-gradient(135deg, #ccc 0%, #aaa 100%);
    cursor: not-allowed;
    box-shadow: none;
    opacity: 0.6;
}

.luxury-text { letter-spacing: 0.1em; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.05em; }
</style>

