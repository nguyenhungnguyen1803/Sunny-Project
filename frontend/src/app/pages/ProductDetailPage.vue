<template>
  <div class="product-detail-page bg-white min-vh-100">
    <!-- Breadcrumb -->
    <div class="breadcrumb-section bg-white border-bottom">
      <div class="container py-3">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb mb-0">
            <li class="breadcrumb-item">
              <router-link to="/" class="text-decoration-none">Home</router-link>
            </li>
            <li class="breadcrumb-item">
              <router-link to="/products" class="text-decoration-none">Products</router-link>
            </li>
            <li class="breadcrumb-item active" aria-current="page">{{ product?.name || 'Chi tiết sản phẩm' }}</li>
          </ol>
        </nav>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="container py-5">
      <div class="text-center py-5">
        <div class="spinner-border text-success" role="status" style="width: 3rem; height: 3rem;">
          <span class="visually-hidden">Đang tải...</span>
        </div>
        <p class="mt-3 text-muted">Đang tải thông tin sản phẩm...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="container py-5">
      <div class="alert alert-danger text-center" role="alert">
        <i class="bi bi-exclamation-triangle-fill fs-1 d-block mb-3"></i>
        <h4>{{ error }}</h4>
        <p class="mb-3">Không thể tải thông tin sản phẩm. Vui lòng thử lại sau.</p>
        <router-link to="/products" class="btn btn-success">
          <i class="bi bi-arrow-left me-2"></i>Quay lại danh sách sản phẩm
        </router-link>
      </div>
    </div>

    <!-- Product Detail -->
    <div v-else-if="product" class="container py-5">
      <div class="row g-5">
        <!-- Image Gallery Section -->
        <div class="col-lg-6">
          <div class="product-images">
            <!-- Main Image -->
            <div class="main-image-wrapper mb-3">
              <div class="ratio ratio-1x1 bg-light rounded overflow-hidden">
                <img 
                  :src="selectedImage || (product.images && product.images.length > 0 ? product.images[0].imageUrl : 'https://via.placeholder.com/600x600?text=No+Image')" 
                  :alt="product.name"
                  class="w-100 h-100 object-fit-cover"
                >
              </div>
            </div>

            <!-- Thumbnail Images -->
            <div v-if="product.images && product.images.length > 1" class="thumbnail-gallery d-flex gap-2">
              <div 
                v-for="(image, index) in product.images" 
                :key="index"
                @click="selectedImage = image.imageUrl"
                class="thumbnail-item"
                :class="{ 'active': selectedImage === image.imageUrl || (selectedImage === null && index === 0) }"
              >
                <div class="ratio ratio-1x1 bg-light rounded overflow-hidden" style="width: 100px;">
                  <img 
                    :src="image.imageUrl" 
                    :alt="`${product.name} - ${index + 1}`"
                    class="w-100 h-100 object-fit-cover"
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Information Section -->
        <div class="col-lg-6">
          <div class="product-info">
            <!-- Product Name -->
            <h1 class="product-name mb-3">{{ product.name }}</h1>

            <!-- Price Section -->
            <div class="price-section mb-4">
              <div v-if="displayPrice.salePrice" class="d-flex align-items-center gap-3 flex-wrap">
                <span class="product-price-sale">{{ formatPrice(displayPrice.salePrice) }}</span>
                <span class="product-price-original text-muted text-decoration-line-through">{{ formatPrice(displayPrice.price) }}</span>
                <span class="discount-badge">-{{ calculateDiscount(displayPrice.price, displayPrice.salePrice) }}%</span>
              </div>
              <div v-else>
                <span class="product-price">{{ formatPrice(displayPrice.price) }}</span>
              </div>
            </div>

            <!-- Short Description -->
            <p v-if="product.shortDescription" class="product-short-description mb-4">
              {{ product.shortDescription }}
            </p>

            <!-- Size Selector -->
            <div v-if="availableSizes.length > 0" class="option-group mb-4">
              <label class="option-label">Size</label>
              <div class="size-selector d-flex flex-wrap gap-2">
                <button
                  v-for="size in availableSizes"
                  :key="size"
                  @click="selectSize(size)"
                  class="size-btn"
                  :class="{ 'selected': selectedSize === size }"
                >
                  {{ size }}
                </button>
              </div>
            </div>

            <!-- Color Selector -->
            <div v-if="availableColors.length > 0" class="option-group mb-4">
              <label class="option-label">Color</label>
              <div class="color-selector d-flex flex-wrap gap-2">
                <button
                  v-for="color in availableColors"
                  :key="color"
                  @click="selectColor(color)"
                  class="color-swatch"
                  :class="{ 'selected': selectedColor === color }"
                  :style="{ backgroundColor: getColorValue(color) }"
                  :title="color"
                >
                  <span v-if="selectedColor === color" class="check-icon">✓</span>
                </button>
              </div>
            </div>

            <!-- Quantity Selector -->
            <div class="option-group mb-4">
              <label class="option-label">Quantity</label>
              <div class="quantity-selector-wrapper">
                <div class="quantity-selector d-flex align-items-center">
                  <button 
                    class="quantity-btn quantity-btn-decrease" 
                    type="button"
                    @click="decreaseQuantity"
                    :disabled="quantity <= 1"
                  >
                    <i class="bi bi-dash"></i>
                  </button>
                  <div class="quantity-divider"></div>
                  <input 
                    type="number" 
                    class="quantity-input" 
                    v-model.number="quantity"
                    @input="validateQuantity"
                    :max="stockQuantity"
                    min="1"
                  >
                  <div class="quantity-divider"></div>
                  <button 
                    class="quantity-btn quantity-btn-increase" 
                    type="button"
                    @click="increaseQuantity"
                    :disabled="quantity >= stockQuantity"
                  >
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
              </div>
              <div v-if="stockQuantity > 0" class="stock-info mt-2">
                Còn {{ stockQuantity }} sản phẩm
              </div>
              <div v-else class="stock-info text-danger mt-2">
                Hết hàng
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="action-buttons d-flex gap-3 mb-3">
              <button 
                @click="handleAddToCart"
                class="btn-add-to-cart"
                :disabled="!canAddToCart"
              >
                <i class="bi bi-cart-plus me-2"></i>
                Add to Cart
              </button>
              <button 
                @click="handleWishlistToggle"
                class="btn-wishlist"
                :title="isWishlisted ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'"
              >
                <i class="bi" :class="isWishlisted ? 'bi-heart-fill' : 'bi-heart'"></i>
              </button>
            </div>

            <!-- Variant Selection Warning -->
            <div v-if="availableSizes.length > 0 && (!selectedSize || !selectedColor)" class="warning-message mb-4">
              Vui lòng chọn kích thước và màu sắc
            </div>

            <!-- Rating Section -->
            <div class="rating-section mb-4">
              <div class="d-flex align-items-center gap-2">
                <div class="stars">
                  <i v-for="i in 5" :key="i" class="bi star" :class="getStarClass(i)"></i>
                </div>
                <span class="rating-text">{{ rating }} (2 reviews)</span>
              </div>
            </div>

            <!-- Product Info Tabs -->
            <div class="product-tabs">
              <ul class="nav nav-tabs custom-tabs" role="tablist">
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'description' }"
                    @click="activeTab = 'description'"
                    type="button"
                  >
                    Description
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'material' }"
                    @click="activeTab = 'material'"
                    type="button"
                  >
                    Material & Care
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'sizeguide' }"
                    @click="activeTab = 'sizeguide'"
                    type="button"
                  >
                    Size Guide
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'reviews' }"
                    @click="activeTab = 'reviews'"
                    type="button"
                  >
                    Reviews
                  </button>
                </li>
              </ul>

              <div class="tab-content pt-4">
                <!-- Description Tab -->
                <div v-show="activeTab === 'description'" class="tab-pane">
                  <p class="text-muted mb-4" v-if="product.shortDescription">{{ product.shortDescription }}</p>
                  <div v-if="product.description">
                    <ul class="description-list">
                      <li v-for="(line, index) in getDescriptionLines(product.description)" :key="index">{{ line }}</li>
                    </ul>
                  </div>
                  <p class="text-muted" v-else-if="!product.shortDescription">Chưa có mô tả chi tiết cho sản phẩm này.</p>
                </div>

                <!-- Material & Care Tab -->
                <div v-show="activeTab === 'material'" class="tab-pane">
                  <div v-if="product.brand || product.weight">
                    <table class="table table-borderless">
                      <tbody>
                        <tr v-if="product.brand">
                          <td class="fw-semibold" style="width: 150px;">Thương hiệu</td>
                          <td>{{ product.brand }}</td>
                        </tr>
                        <tr v-if="product.weight">
                          <td class="fw-semibold">Trọng lượng</td>
                          <td>{{ product.weight }} kg</td>
                        </tr>
                        <tr v-if="product.dimensions">
                          <td class="fw-semibold">Kích thước</td>
                          <td>{{ product.dimensions }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p class="text-muted" v-else>Chưa có thông tin về chất liệu và cách bảo quản.</p>
                </div>

                <!-- Size Guide Tab -->
                <div v-show="activeTab === 'sizeguide'" class="tab-pane">
                  <p class="text-muted">Hướng dẫn chọn size sẽ được cập nhật sớm.</p>
                </div>

                <!-- Reviews Tab -->
                <div v-show="activeTab === 'reviews'" class="tab-pane">
                  <p class="text-muted">Chưa có đánh giá nào cho sản phẩm này.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import { getProductBySlug } from '../../services/productService';
import useStore from '../store/index';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { wishlist, addToWishlist, removeFromWishlist, addToCart } = useStore();

// State
const product = ref(null);
const loading = ref(true);
const error = ref(null);
const selectedImage = ref(null);
const selectedSize = ref(null);
const selectedColor = ref(null);
const quantity = ref(1);
const activeTab = ref('description');
const rating = ref(4.5); // Mock rating, can be fetched from API later

// Color mapping for color swatches (English and Vietnamese)
const colorMap = {
  // English
  'Black': '#000000',
  'White': '#FFFFFF',
  'Blue': '#0066CC',
  'Red': '#CC0000',
  'Green': '#00CC00',
  'Yellow': '#FFCC00',
  'Pink': '#FF99CC',
  'Gray': '#808080',
  'Grey': '#808080',
  'Navy': '#000080',
  'Brown': '#8B4513',
  'Beige': '#F5F5DC',
  'Khaki': '#C3B091',
  'Orange': '#FF6600',
  'Purple': '#800080',
  // Vietnamese
  'Đen': '#000000',
  'Trắng': '#FFFFFF',
  'Xanh': '#0066CC',
  'Xanh dương': '#0066CC',
  'Xanh lá': '#00CC00',
  'Xanh lá cây': '#00CC00',
  'Đỏ': '#CC0000',
  'Vàng': '#FFCC00',
  'Hồng': '#FF99CC',
  'Xám': '#808080',
  'Nâu': '#8B4513',
  'Cam': '#FF6600',
  'Tím': '#800080',
  'Kem': '#F5F5DC',
  'Be': '#F5F5DC'
};

// Computed Properties
const isWishlisted = computed(() => 
  product.value ? wishlist.value.some(item => item.id === product.value.id) : false
);

const availableSizes = computed(() => {
  if (!product.value?.variants || product.value.variants.length === 0) return [];
  const sizes = [...new Set(product.value.variants.map(v => v.size).filter(Boolean))];
  return sizes.sort();
});

const availableColors = computed(() => {
  if (!product.value?.variants || product.value.variants.length === 0) return [];
  
  // If a size is selected, only show colors available for that size
  if (selectedSize.value) {
    const colors = product.value.variants
      .filter(v => v.size === selectedSize.value)
      .map(v => v.color)
      .filter(Boolean);
    return [...new Set(colors)];
  }
  
  // Otherwise show all colors
  const colors = [...new Set(product.value.variants.map(v => v.color).filter(Boolean))];
  return colors;
});

const currentVariant = computed(() => {
  if (!product.value?.variants || product.value.variants.length === 0) return null;
  if (!selectedSize.value || !selectedColor.value) return null;
  
  return product.value.variants.find(
    v => v.size === selectedSize.value && v.color === selectedColor.value
  );
});

const stockQuantity = computed(() => {
  if (currentVariant.value) {
    return currentVariant.value.stockQuantity || 0;
  }
  return product.value?.stockQuantity || 0;
});

const displayPrice = computed(() => {
  if (currentVariant.value) {
    return {
      price: currentVariant.value.price || product.value.price,
      salePrice: currentVariant.value.salePrice || product.value.salePrice
    };
  }
  return {
    price: product.value?.price || 0,
    salePrice: product.value?.salePrice
  };
});

const canAddToCart = computed(() => {
  if (stockQuantity.value <= 0) return false;
  if (availableSizes.value.length > 0 && (!selectedSize.value || !selectedColor.value)) return false;
  return true;
});

// Methods
const fetchProductDetail = async () => {
  try {
    loading.value = true;
    error.value = null;
    const data = await getProductBySlug(route.params.slug);
    product.value = data;

    // Set default image
    if (data.images && data.images.length > 0) {
      // Sort images by sortOrder or isPrimary
      const sortedImages = [...data.images].sort((a, b) => {
        if (a.isPrimary) return -1;
        if (b.isPrimary) return 1;
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });
      selectedImage.value = sortedImages[0].imageUrl;
    }

    // Auto-select if only one size/color available
    if (availableSizes.value.length === 1) {
      selectedSize.value = availableSizes.value[0];
    }
    if (availableColors.value.length === 1) {
      selectedColor.value = availableColors.value[0];
    }
  } catch (err) {
    console.error('Error fetching product:', err);
    error.value = err.response?.data?.message || 'Không tìm thấy sản phẩm';
  } finally {
    loading.value = false;
  }
};

const selectSize = (size) => {
  selectedSize.value = size;
  
  // Reset color if current color is not available for this size
  if (selectedColor.value && !availableColors.value.includes(selectedColor.value)) {
    selectedColor.value = null;
  }
  
  // Auto-select if only one color available for this size
  if (availableColors.value.length === 1) {
    selectedColor.value = availableColors.value[0];
  }
};

const selectColor = (color) => {
  selectedColor.value = color;
};

const increaseQuantity = () => {
  if (quantity.value < stockQuantity.value) {
    quantity.value++;
  }
};

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const validateQuantity = () => {
  if (quantity.value < 1) {
    quantity.value = 1;
  } else if (quantity.value > stockQuantity.value) {
    quantity.value = stockQuantity.value;
    toast.warning(`Chỉ còn ${stockQuantity.value} sản phẩm trong kho`);
  }
};

const handleAddToCart = () => {
  if (!canAddToCart.value) return;

  const productToAdd = {
    ...product.value,
    selectedSize: selectedSize.value,
    selectedColor: selectedColor.value,
    variant: currentVariant.value
  };

  const success = addToCart(productToAdd, quantity.value, selectedSize.value, selectedColor.value);
  if (success) {
    toast.success('Đã thêm vào giỏ hàng');
  }
};

const handleWishlistToggle = () => {
  if (isWishlisted.value) {
    removeFromWishlist(product.value.id);
    toast.success('Đã xóa khỏi danh sách yêu thích');
  } else {
    const success = addToWishlist(product.value);
    if (success) {
      toast.success('Đã thêm vào danh sách yêu thích');
    }
  }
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
  if (!colorName) return '#CCCCCC';
  const normalizedColor = colorName.trim();
  
  // Try exact match first (case-sensitive for Vietnamese)
  if (colorMap[normalizedColor]) {
    return colorMap[normalizedColor];
  }
  
  // Try with first letter capitalized (for Vietnamese with accents)
  const capitalized = normalizedColor.charAt(0).toUpperCase() + normalizedColor.slice(1);
  if (colorMap[capitalized]) {
    return colorMap[capitalized];
  }
  
  // Try all lowercase (for English)
  if (colorMap[normalizedColor.toLowerCase()]) {
    return colorMap[normalizedColor.toLowerCase()];
  }
  
  // Try all uppercase (for English)
  if (colorMap[normalizedColor.toUpperCase()]) {
    return colorMap[normalizedColor.toUpperCase()];
  }
  
  // Try capitalized version (English style)
  const englishCapitalized = normalizedColor.charAt(0).toUpperCase() + normalizedColor.slice(1).toLowerCase();
  if (colorMap[englishCapitalized]) {
    return colorMap[englishCapitalized];
  }
  
  // Default gray if not found
  return '#CCCCCC';
};

const getStarClass = (index) => {
  const fullStars = Math.floor(rating.value);
  const hasHalfStar = rating.value % 1 >= 0.5;
  
  if (index <= fullStars) {
    return 'bi-star-fill text-warning';
  } else if (index === fullStars + 1 && hasHalfStar) {
    return 'bi-star-half text-warning';
  } else {
    return 'bi-star text-muted';
  }
};

const getDescriptionLines = (description) => {
  if (!description) return [];
  // Split by newlines or bullet points
  return description
    .split(/\n|•|·/)
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => line.startsWith('-') ? line.substring(1).trim() : line);
};

// Watch for route changes
watch(() => route.params.slug, (newSlug) => {
  if (newSlug) {
    fetchProductDetail();
  }
});

// Lifecycle
onMounted(() => {
  fetchProductDetail();
});
</script>

<style scoped>
.product-detail-page {
  background-color: #ffffff;
}

.breadcrumb-section {
  background-color: #ffffff;
}

.breadcrumb-item a {
  color: #666;
  text-decoration: none;
}

.breadcrumb-item a:hover {
  color: #28a745;
}

.breadcrumb-item.active {
  color: #333;
}

/* Product Images */
.product-images {
  position: sticky;
  top: 100px;
}

.main-image-wrapper {
  background: #f5f5f5;
  border-radius: 8px;
  overflow: hidden;
  padding: 10px;
}

.main-image-wrapper .ratio {
  background: #fff;
  border-radius: 4px;
}

.main-image-wrapper img {
  transition: transform 0.3s ease;
}

.main-image-wrapper:hover img {
  transform: scale(1.02);
}

.thumbnail-gallery {
  overflow-x: auto;
  padding-bottom: 10px;
}

.thumbnail-item {
  cursor: pointer;
  border: 2px solid transparent;
  border-radius: 6px;
  transition: all 0.3s ease;
  flex-shrink: 0;
  background: #f5f5f5;
  padding: 2px;
}

.thumbnail-item .ratio {
  background: #fff;
  border-radius: 4px;
}

.thumbnail-item:hover {
  border-color: #28a745;
}

.thumbnail-item.active {
  border-color: #28a745;
  box-shadow: 0 0 0 2px rgba(40, 167, 69, 0.2);
}

/* Product Info */
.product-info {
  padding-left: 20px;
}

.product-name {
  font-size: 2rem;
  font-weight: 700;
  color: #333;
  line-height: 1.2;
}

.product-price {
  font-size: 2rem;
  font-weight: 700;
  color: #28a745;
}

.product-price-sale {
  font-size: 2rem;
  font-weight: 700;
  color: #28a745;
}

.product-price-original {
  font-size: 1.25rem;
}

.discount-badge {
  background-color: #dc3545;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 600;
}

.product-short-description {
  color: #666;
  font-size: 1rem;
  line-height: 1.6;
}

/* Option Groups */
.option-group {
  margin-bottom: 1.5rem;
}

.option-label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
}

/* Size Selector */
.size-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.size-btn {
  min-width: 50px;
  height: 40px;
  padding: 0 20px;
  border: 1px solid #ddd;
  background: #fff;
  color: #333;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.size-btn:hover {
  border-color: #28a745;
  color: #28a745;
}

.size-btn.selected {
  background-color: #333;
  color: #fff;
  border-color: #333;
}

/* Color Selector */
.color-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.color-swatch {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #ddd;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.color-swatch:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.color-swatch.selected {
  border-color: #fff;
  border-width: 3px;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* Special handling for white color to ensure visibility */
.color-swatch[style*="#FFFFFF"],
.color-swatch[style*="#fff"],
.color-swatch[style*="rgb(255, 255, 255)"] {
  border-color: #ddd;
}

.color-swatch[style*="#FFFFFF"].selected,
.color-swatch[style*="#fff"].selected,
.color-swatch[style*="rgb(255, 255, 255)"].selected {
  border-color: #fff;
  box-shadow: 0 0 0 2px #333, 0 2px 8px rgba(0, 0, 0, 0.15);
}

.check-icon {
  color: #fff;
  font-weight: bold;
  font-size: 1.2rem;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* Warning Message */
.warning-message {
  color: #dc3545;
  font-size: 0.95rem;
  font-weight: 400;
}

/* Quantity Selector */
.quantity-selector-wrapper {
  display: inline-block;
  width: auto;
}

.quantity-selector {
  display: inline-flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  overflow: hidden;
  width: auto;
}

.quantity-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: #f8f9fa;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
  padding: 0;
}

.quantity-btn:hover:not(:disabled) {
  background: #e9ecef;
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-btn-decrease {
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}

.quantity-btn-increase {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.quantity-divider {
  width: 1px;
  height: 100%;
  background-color: #ddd;
  flex-shrink: 0;
}

.quantity-input {
  width: 70px;
  height: 40px;
  border: none;
  text-align: center;
  font-weight: 600;
  font-size: 1rem;
  color: #333;
  background: #fff;
  padding: 0;
  -moz-appearance: textfield;
  flex-shrink: 0;
}

.quantity-input::-webkit-outer-spin-button,
.quantity-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}


.stock-info {
  color: #28a745;
  font-size: 0.9rem;
  margin-top: 0.5rem;
  font-weight: 400;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.btn-add-to-cart {
  flex: 1;
  height: 50px;
  background-color: #6cbd7e;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-add-to-cart:hover:not(:disabled) {
  background-color: #5aad6c;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(108, 189, 126, 0.3);
}

.btn-add-to-cart:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-wishlist {
  width: 50px;
  height: 50px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  color: #333;
}

.btn-wishlist:hover {
  border-color: #28a745;
  color: #dc3545;
}

.btn-wishlist .bi-heart-fill {
  color: #dc3545;
}

/* Rating Section */
.rating-section {
  padding: 1rem 0;
  margin-top: 1rem;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 1.2rem;
}

.star.text-warning {
  color: #ffc107 !important;
}

.rating-text {
  color: #666;
  font-size: 0.95rem;
}

/* Product Tabs */
.product-tabs {
  margin-top: 2rem;
}

.custom-tabs {
  border-bottom: 2px solid #eee;
}

.custom-tabs .nav-link {
  color: #666;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 0.75rem 1.5rem;
  font-weight: 500;
  transition: all 0.3s ease;
  background: transparent;
  cursor: pointer;
}

.custom-tabs .nav-link:hover {
  color: #28a745;
  border-bottom-color: #28a745;
}

.custom-tabs .nav-link.active {
  color: #28a745;
  border-bottom-color: #28a745;
  background: transparent;
  font-weight: 600;
}

.tab-content {
  min-height: 150px;
}

.description-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.description-list li {
  padding: 0.5rem 0;
  padding-left: 1.5rem;
  position: relative;
  color: #666;
  line-height: 1.8;
}

.description-list li::before {
  content: "•";
  color: #333;
  font-weight: bold;
  position: absolute;
  left: 0;
  font-size: 1.2rem;
}

/* Responsive */
@media (max-width: 991.98px) {
  .product-images {
    position: relative;
    top: 0;
    margin-bottom: 2rem;
  }

  .product-info {
    padding-left: 0;
  }

  .product-name {
    font-size: 1.75rem;
  }

  .product-price,
  .product-price-sale {
    font-size: 1.75rem;
  }
}

@media (max-width: 575.98px) {
  .product-name {
    font-size: 1.5rem;
  }

  .product-price,
  .product-price-sale {
    font-size: 1.5rem;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-wishlist {
    width: 100%;
  }
}
</style>
