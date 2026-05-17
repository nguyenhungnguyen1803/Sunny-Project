<template>
  <div class="product-detail-page bg-white min-vh-100 pb-5">
    <!-- Premium Breadcrumb -->
    <div class="breadcrumb-container">
      <div class="container py-4">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb-minimal">
            <li><router-link to="/">Trang chủ</router-link></li>
            <li class="separator">/</li>
            <li><router-link to="/products">Sản phẩm</router-link></li>
            <li class="separator">/</li>
            <li class="active">{{ product?.name || 'Chi tiết' }}</li>
          </ol>
        </nav>
      </div>
    </div>

    <!-- Loading state with better aesthetic -->
    <div v-if="loading" class="loading-overlay">
      <div class="luxury-loader">
        <div class="loader-dot"></div>
        <div class="loader-dot"></div>
        <div class="loader-dot"></div>
      </div>
      <p class="mt-4 text-secondary ls-widest">ĐANG TẢI TUYỆT TÁC...</p>
    </div>

    <!-- Error state with better aesthetic -->
    <div v-else-if="error" class="container py-5 text-center">
      <div class="error-card glass-effect p-5 rounded-4 shadow-sm border-0 mx-auto" style="max-width: 500px;">
        <i class="bi bi-exclamation-circle text-danger display-1 mb-4"></i>
        <h3 class="fw-bold mb-3">Rất tiếc!</h3>
        <p class="text-secondary mb-4">{{ error }}</p>
        <router-link to="/products" class="btn-premium px-4 py-3 text-white text-decoration-none rounded-pill">
          Quay lại cửa hàng
        </router-link>
      </div>
    </div>

    <!-- Product Detail -->
    <div v-else-if="product" class="container product-container">
      <div class="row g-lg-5">
        <!-- High-End Image Gallery -->
        <div class="col-lg-7">
          <div class="luxury-gallery">
            <div class="sticky-gallery-top">
              <!-- Main Focal Image -->
              <div class="main-stage mb-4 rounded-4 overflow-hidden shadow-sm">
                <div class="ratio ratio-1x1 stage-container">
                  <img 
                    :src="selectedImage || (product.images && product.images.length > 0 ? product.images[0].imageUrl : 'https://via.placeholder.com/600x600?text=No+Image')" 
                    :alt="product.name"
                    class="stage-image h-100 w-100 object-fit-cover"
                  >
                  <div class="image-overlay"></div>
                  
                  <!-- Navigation Arrows -->
                  <div v-if="product.images && product.images.length > 1" class="gallery-nav">
                    <button @click.stop="prevImage" class="nav-arrow prev" aria-label="Previous image">
                      <i class="bi bi-chevron-left"></i>
                    </button>
                    <button @click.stop="nextImage" class="nav-arrow next" aria-label="Next image">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Refined Thumbnails -->
              <div v-if="product.images && product.images.length > 1" class="luxury-thumbnails d-flex gap-3 overflow-auto pb-2">
                <div 
                  v-for="(image, index) in product.images" 
                  :key="index"
                  @click="selectedImage = image.imageUrl"
                  class="thumb-box"
                  :class="{ 'active': selectedImage === image.imageUrl || (selectedImage === null && index === 0) }"
                >
                  <img :src="image.imageUrl" :alt="`${product.name} ${index}`" class="thumb-img">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sophisticated Product Details -->
        <div class="col-lg-5">
          <div class="product-metadata">
            <!-- Brand & Badges -->
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="brand-tag text-uppercase fw-bold ls-widest">{{ product.brand || 'Sunny Collection' }}</span>
            </div>

            <!-- Product Title -->
            <h1 class="entry-title mb-1">{{ product.name }}</h1>
            
            <!-- Ratings & SKU -->
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="rating-minimal">
                <i class="bi bi-star-fill text-warning"></i>
                <span class="ms-1 fw-bold">{{ averageRating }}</span>
                <span class="ms-1 text-muted">({{ reviews.length }} đánh giá)</span>
              </div>
              <div class="sku-tag text-muted small">
                SKU: <span class="fw-medium text-dark">{{ product.sku }}</span>
              </div>
            </div>

            <!-- Price & Offers -->
            <div class="pricing-card rounded-4 p-4 mb-4">
              <div v-if="displayPrice.salePrice" class="price-flow">
                <div class="price-wrap d-flex align-items-end gap-3 flex-wrap">
                  <span class="current-price">{{ formatPrice(displayPrice.salePrice) }}</span>
                  <span class="old-price">{{ formatPrice(displayPrice.price) }}</span>
                  <span class="save-badge">TIẾT KIỆM {{ calculateDiscount(displayPrice.price, displayPrice.salePrice) }}%</span>
                </div>
              </div>
              <div v-else>
                <span class="current-price">{{ formatPrice(displayPrice.price) }}</span>
              </div>
              
              <!-- Flash Sale Indicator Placeholder if needed -->
              <div v-if="displayPrice.salePrice" class="mt-3 flash-offer d-flex align-items-center gap-2">
                <i class="bi bi-lightning-fill text-warning"></i>
                <span class="fw-bold fs-7">ƯU ĐÃI THỜI GIAN CÓ HẠN</span>
              </div>
            </div>

            <!-- Short Teaser -->
            <p v-if="product.shortDescription" class="teaser-text mb-4">
              {{ product.shortDescription }}
            </p>

            <!-- Premium Variant Pickers -->
            <div class="selection-area mb-5">
              <!-- Size Picker -->
              <div v-if="availableSizes.length > 0" class="option-container mb-4">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span class="option-title">CHỌN KÍCH THƯỚC</span>
                  <router-link to="/size-guide" class="size-guide-link btn btn-link p-0 text-decoration-none">Hướng dẫn chọn size</router-link>
                </div>
                <div class="swatch-grid">
                  <div
                    v-for="size in availableSizes"
                    :key="size"
                    @click="selectSize(size)"
                    class="swatch-item"
                    :class="{ 'active': selectedSize === size }"
                  >
                    {{ size }}
                  </div>
                </div>
              </div>

              <!-- Color Picker -->
              <div v-if="availableColors.length > 0" class="option-container mb-4">
                <span class="option-title d-block mb-3">CHỌN MÀU SẮC</span>
                <div class="color-grid">
                  <div
                    v-for="color in availableColors"
                    :key="color"
                    @click="selectColor(color)"
                    class="color-node"
                    :class="{ 'active': selectedColor === color }"
                    :style="{ backgroundColor: getColorValue(color) }"
                    title="color"
                  >
                    <div class="ring"></div>
                  </div>
                </div>
              </div>

              <!-- Quantity & Actions -->
              <div class="purchase-stack mt-5">
                <div class="d-flex align-items-center gap-3 mb-4">
                  <div class="premium-quantity">
                    <button @click="decreaseQuantity" :disabled="quantity <= 1">
                      <i class="bi bi-dash"></i>
                    </button>
                    <input type="number" v-model.number="quantity" @input="validateQuantity">
                    <button @click="increaseQuantity" :disabled="quantity >= stockQuantity">
                      <i class="bi bi-plus"></i>
                    </button>
                  </div>
                  <div class="stock-status text-small">
                    <!-- Only show specific stock message if selection made or no variants -->
                    <template v-if="currentVariant || (product && (!product.variants || product.variants.length === 0))">
                      <span v-if="stockQuantity > 0" class="text-secondary">Chỉ còn <span class="fw-bold text-dark">{{ stockQuantity }}</span> sản phẩm</span>
                      <span v-else class="text-danger fw-bold fs-6">
                        <i class="bi bi-exclamation-triangle-fill me-1"></i>
                        Sản phẩm này đã hết hàng
                      </span>
                    </template>
                  </div>
                </div>

                <div class="action-grid d-flex flex-column gap-3">
                  <button 
                    @click="handleAddToCart"
                    class="btn-cart-main w-100"
                    :disabled="isSelectionOOS"
                    :class="{ 'opacity-50 grayscale': isSelectionOOS }"
                  >
                    <i class="bi bi-bag-plus me-2"></i>
                    THÊM VÀO GIỎ HÀNG
                  </button>
                  <div class="d-flex gap-2">
                    <button 
                      @click="handleBuyNow" 
                      class="btn-buy-now flex-grow-1"
                      :disabled="isSelectionOOS"
                      :class="{ 'opacity-50': isSelectionOOS }"
                    >
                      MUA NGAY
                    </button>
                    <button 
                      @click="handleWishlistToggle"
                      class="btn-heart-luxury"
                      :class="{ 'is-active': isWishlisted }"
                    >
                      <i class="bi" :class="isWishlisted ? 'bi-heart-fill' : 'bi-heart'"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Trust Indicators -->
            <div class="trust-indicators glass-effect rounded-4 p-4 mt-2">
              <div class="row g-3">
                <div class="col-6">
                  <div class="trust-item d-flex align-items-center gap-3">
                    <div class="trust-icon-box"><i class="bi bi-truck"></i></div>
                    <div class="trust-text">
                      <span class="d-block fw-bold">Giao hàng miễn phí</span>
                      <span class="small text-muted">Đơn từ 500k</span>
                    </div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="trust-item d-flex align-items-center gap-3">
                    <div class="trust-icon-box"><i class="bi bi-patch-check"></i></div>
                    <div class="trust-text">
                      <span class="d-block fw-bold">Chính hãng 100%</span>
                      <span class="small text-muted">Bảo hành trọn đời</span>
                    </div>
                  </div>
                </div>
              </div>
            </div> <!-- Close trust-indicators -->
          </div> <!-- Close product-metadata -->
        </div> <!-- Close col-lg-5 -->
      </div> <!-- Close main product row -->

      <!-- Detailed Info Section -->
      <div class="row mt-5">
        <div class="col-12">
          <div class="tabs-lux-container rounded-4 shadow-sm bg-white p-2">
            <div class="product-tabs mb-0">
              <ul class="nav nav-tabs custom-tabs" role="tablist">
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'description' }"
                    @click="activeTab = 'description'"
                    type="button"
                  >
                    MÔ TẢ
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'material' }"
                    @click="activeTab = 'material'"
                    type="button"
                  >
                    Chất Liệu & Chăm sóc
                  </button>
                </li>

                <li class="nav-item" role="presentation">
                  <button 
                    class="nav-link" 
                    :class="{ 'active': activeTab === 'reviews' }"
                    @click="activeTab = 'reviews'"
                    type="button"
                  >
                    Đánh giá
                  </button>
                </li>
              </ul>

              <div class="tab-content pt-4">
                <!-- Description Tab -->
                <div 
                  class="tab-pane fade" 
                  :class="{ 'active show': activeTab === 'description' }"
                  id="tab-description"
                >
                  <p class="text-muted mb-4" v-if="product.shortDescription">{{ product.shortDescription }}</p>
                  <div v-if="product.description">
                    <div class="description-content" v-html="formatDescription(product.description)"></div>
                  </div>
                  <p class="text-muted" v-else-if="!product.shortDescription">Chưa có mô tả chi tiết cho sản phẩm này.</p>
                </div>

                <!-- Material & Care Tab -->
                <div 
                  class="tab-pane fade" 
                  :class="{ 'active show': activeTab === 'material' }"
                  id="tab-material"
                >
                  <div v-if="product.materialAndCare">
                    <div class="material-content" v-html="formatDescription(product.materialAndCare)"></div>
                  </div>
                  <div v-else>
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
                </div>



                <!-- Reviews Tab -->
                <div 
                  class="tab-pane fade" 
                  :class="{ 'active show': activeTab === 'reviews' }"
                  id="tab-reviews"
                >
                  <div v-if="reviewsLoading" class="text-center py-4">
                    <div class="spinner-border text-gold" role="status"></div>
                    <p class="mt-2 text-muted">Đang tải đánh giá...</p>
                  </div>
                  
                  <div v-else-if="reviews.length === 0" class="text-center py-5">
                    <div class="empty-reviews-icon mb-3">
                      <i class="bi bi-chat-left-text text-muted opacity-25" style="font-size: 3rem;"></i>
                    </div>
                    <p class="text-muted">Chưa có đánh giá nào cho sản phẩm này.</p>
                  </div>

                  <div v-else class="reviews-list-container">
                    <!-- Reviews Summary -->
                    <div class="reviews-summary-lux mb-5 p-4 rounded-4 bg-light bg-opacity-10 d-flex align-items-center gap-5">
                        <div class="rating-big-box text-center">
                            <span class="display-3 fw-bold text-main">{{ averageRating }}</span>
                            <div class="stars-row fs-4 text-warning mb-1">
                                <i v-for="i in 5" :key="i" class="bi" :class="i <= Math.round(averageRating) ? 'bi-star-fill' : 'bi-star'"></i>
                            </div>
                            <span class="text-muted small">{{ reviews.length }} đánh giá</span>
                        </div>

                        <!-- AI Sentiment Summary -->
                        <div v-if="sentimentSummary" class="sentiment-box flex-grow-1 ps-4 border-start">
                            <h6 class="fw-bold mb-2"><i class="bi bi-robot text-accent me-2"></i>AI Phân Tích Cảm Xúc</h6>
                            <div class="d-flex align-items-center gap-3 mb-2">
                                <span class="badge" :class="sentimentSummary.overall_sentiment === 'POSITIVE' ? 'bg-success' : (sentimentSummary.overall_sentiment === 'NEGATIVE' ? 'bg-danger' : 'bg-secondary')">
                                    {{ sentimentSummary.overall_sentiment === 'POSITIVE' ? 'Tích cực' : (sentimentSummary.overall_sentiment === 'NEGATIVE' ? 'Tiêu cực' : 'Trung lập') }}
                                </span>
                                <span class="small text-muted">Độ tin cậy: {{ (sentimentSummary.score * 100).toFixed(0) }}%</span>
                            </div>
                            <div class="sentiment-bars mt-3">
                                <div class="d-flex justify-content-between small text-muted mb-1">
                                    <span>Tích cực ({{ sentimentSummary.sentiment_distribution.POSITIVE || 0 }})</span>
                                    <span>Tiêu cực ({{ sentimentSummary.sentiment_distribution.NEGATIVE || 0 }})</span>
                                </div>
                                <div class="progress" style="height: 6px;">
                                    <div class="progress-bar bg-success" :style="{ width: ((sentimentSummary.sentiment_distribution.POSITIVE || 0) / sentimentSummary.total_reviews * 100) + '%' }"></div>
                                    <div class="progress-bar bg-warning" :style="{ width: ((sentimentSummary.sentiment_distribution.NEUTRAL || 0) / sentimentSummary.total_reviews * 100) + '%' }"></div>
                                    <div class="progress-bar bg-danger" :style="{ width: ((sentimentSummary.sentiment_distribution.NEGATIVE || 0) / sentimentSummary.total_reviews * 100) + '%' }"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Individual Reviews -->
                    <div v-for="review in reviews" :key="review.id" class="review-card-lux mb-4 pb-4 border-bottom border-light">
                      <div class="d-flex gap-3">
                        <div class="user-avatar-mini shrink-0">
                          <img v-if="review.userAvatar" :src="review.userAvatar" :alt="review.userName" class="rounded-circle" style="width: 45px; height: 45px; object-fit: cover;">
                          <div v-else class="avatar-placeholder-mini rounded-circle d-flex align-items-center justify-content-center bg-dark text-gold fw-bold" style="width: 45px; height: 45px;">{{ review.userName?.[0]?.toUpperCase() || 'U' }}</div>
                        </div>
                        <div class="review-content-box flex-grow-1">
                          <div class="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 class="mb-0 fw-bold">{{ review.userName }}</h6>
                              <div class="rating-stars-mini fs-7 text-warning">
                                <i v-for="i in 5" :key="i" class="bi" :class="i <= review.rating ? 'bi-star-fill' : 'bi-star'"></i>
                              </div>
                              <!-- Thông tin size/màu đã mua -->
                              <div v-if="review.purchasedSize || review.purchasedColor" class="purchased-variant-tag mt-1">
                                <i class="bi bi-bag-check me-1"></i>
                                <span>Đã mua:</span>
                                <span v-if="review.purchasedSize"> Size {{ review.purchasedSize }}</span>
                                <span v-if="review.purchasedSize && review.purchasedColor"> · </span>
                                <span v-if="review.purchasedColor">Màu {{ review.purchasedColor }}</span>
                              </div>
                            </div>
                            <span class="review-date-mini text-muted smaller">
                              {{ new Date(review.createdAt).toLocaleDateString('vi-VN') }}
                            </span>
                          </div>
                          <p class="review-text-lux mb-3">{{ review.comment }}</p>
                          
                          <div v-if="review.images && review.images.length > 0" class="review-images-grid d-flex flex-wrap gap-2">
                            <div v-for="(img, imgIdx) in review.images" :key="imgIdx" class="review-img-thumb rounded-2 overflow-hidden shadow-sm" style="width: 80px; height: 80px;">
                              <img :src="img" alt="review" class="w-100 h-100 object-fit-cover cursor-pointer hover-zoom" @click="selectedImage = img">
                            </div>
                          </div>

                          <!-- Admin Reply -->
                          <div v-if="review.adminReply" class="admin-reply-box-lux mt-3 animate-fade-in">
                            <div class="d-flex gap-3 mb-2">
                              <div class="reply-avatar shadow-sm">
                                <img src="@/app/assets/image/sunny_logo.png" alt="Sunny" class="sunny-avatar-img" />
                              </div>
                              <div class="reply-header-info d-flex flex-column justify-content-center">
                                <div class="fw-800 smaller ls-tight text-main">SUNNY</div>
                                <div class="reply-label-text x-small text-accent fw-bold uppercase ls-wide" style="font-size: 0.65rem;">Phản hồi</div>
                              </div>
                            </div>
                            <p class="reply-text mb-0 italic">{{ review.adminReply }}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Similar Products Section -->
      <div v-if="aiSimilarProducts.length > 0" class="related-products-section mt-5 px-5">
        <div class="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span class="text-accent text-uppercase fw-bold ls-widest small d-block mb-1">GỢI Ý TỪ TRÍ TUỆ NHÂN TẠO</span>
            <h2 class="fw-800 text-main mb-0">Sản Phẩm Tương Tự</h2>
          </div>
        </div>
        
        <div v-if="aiSimilarLoading" class="text-center py-4">
            <div class="spinner-border text-gold" role="status"></div>
        </div>
        <div v-else class="row g-4">
          <div v-for="item in aiSimilarProducts.slice(0,4)" :key="item.id" class="col-6 col-md-4 col-lg-3">
            <ProductCard :product="item" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import { getProductBySlug } from '../../services/productService';
import { reviewService } from '../../services/reviewService';
import aiService from '../../services/aiService';
import useStore from '../store/index';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();
const router = useRouter();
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
const reviews = ref([]);
const reviewsLoading = ref(false);
const aiSimilarProducts = ref([]);
const aiSimilarLoading = ref(false);
const sentimentSummary = ref(null);
const sentimentLoading = ref(false);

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
  
  // Sort sizes: letter sizes first (XS, S, M, L, XL), then numeric sizes (36, 38, 40)
  const sizeOrder = { 'XS': 1, 'S': 2, 'M': 3, 'L': 4, 'XL': 5, 'XXL': 6, 'XXXL': 7 };
  
  return [...sizes].sort((a, b) => {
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

const availableColors = computed(() => {
  if (!product.value?.variants || product.value.variants.length === 0) return [];
  
  // If a size is selected, only show colors available for that size
  if (selectedSize.value) {
    const colors = product.value.variants
      .filter(v => v.size === selectedSize.value)
      .map(v => v.color)
      .filter(Boolean);
    const uniqueColors = [...new Set(colors)];
    return sortColors(uniqueColors);
  }
  
  // Otherwise show all colors
  const colors = [...new Set(product.value.variants.map(v => v.color).filter(Boolean))];
  return sortColors(colors);
});

// Helper function to sort colors in logical order
const sortColors = (colors) => {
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
  
  return [...colors].sort((a, b) => {
    const orderA = colorOrder[a] || 999;
    const orderB = colorOrder[b] || 999;
    return orderA - orderB;
  });
};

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

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0;
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0);
  return (sum / reviews.value.length).toFixed(1);
});

const isSelectionOOS = computed(() => {
  // If product has variants, check if variant selected and its stock
  if (product.value?.variants && product.value.variants.length > 0) {
    if (selectedSize.value && selectedColor.value) {
      return currentVariant.value ? (currentVariant.value.stockQuantity <= 0) : false;
    }
    return false; // No full selection yet, hide warning on initial load
  }
  // No variants, use product stock
  return product.value ? (product.value.stockQuantity <= 0) : false;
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



const sortedImages = computed(() => {
  if (!product.value?.images) return [];
  return [...product.value.images].sort((a, b) => {
    if (a.isPrimary) return -1;
    if (b.isPrimary) return 1;
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });
});

const nextImage = () => {
  if (!sortedImages.value.length) return;
  const currentIndex = sortedImages.value.findIndex(img => img.imageUrl === selectedImage.value);
  const nextIndex = (currentIndex + 1) % sortedImages.value.length;
  selectedImage.value = sortedImages.value[nextIndex].imageUrl;
};

const prevImage = () => {
  if (!sortedImages.value.length) return;
  const currentIndex = sortedImages.value.findIndex(img => img.imageUrl === selectedImage.value);
  const prevIndex = (currentIndex - 1 + sortedImages.value.length) % sortedImages.value.length;
  selectedImage.value = sortedImages.value[prevIndex].imageUrl;
};

// Methods
const fetchProductDetail = async () => {
  try {
    loading.value = true;
    error.value = null;
    const data = await getProductBySlug(route.params.slug);
    product.value = data;
    
    // Fetch AI data
    if (data && data.id) {
        fetchAISimilarProducts(data.id);
        fetchSentimentSummary(data.id);
    }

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

const fetchReviews = async () => {
  if (!product.value?.id) return;
  try {
    reviewsLoading.value = true;
    const response = await reviewService.getProductReviews(product.value.id);
    if (response.success) {
      reviews.value = response.reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  } catch (err) {
    console.error('Error fetching reviews:', err);
  } finally {
    reviewsLoading.value = false;
  }
};

const fetchAISimilarProducts = async (productId) => {
    try {
        aiSimilarLoading.value = true;
        const res = await aiService.getSimilarProducts(productId);
        if (res.data && res.data.recommendations) {
            aiSimilarProducts.value = res.data.recommendations.map(r => ({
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
        console.error("Lỗi AI Similar Products", e);
    } finally {
        aiSimilarLoading.value = false;
    }
};

const fetchSentimentSummary = async (productId) => {
    try {
        sentimentLoading.value = true;
        const res = await aiService.getProductSentimentSummary(productId);
        sentimentSummary.value = res.data;
    } catch (e) {
        console.error("Lỗi AI Sentiment Summary", e);
    } finally {
        sentimentLoading.value = false;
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
    Swal.fire({
      toast: true, position: 'top-end', icon: 'warning',
      title: `Chỉ còn ${stockQuantity.value} sản phẩm trong kho`,
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
  }
};

const validateSelection = () => {
  if (availableSizes.value.length > 0 && !selectedSize.value) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'warning',
      title: 'Vui lòng chọn kích thước sản phẩm',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    return false;
  }
  if (availableColors.value.length > 0 && !selectedColor.value) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'warning',
      title: 'Vui lòng chọn màu sắc sản phẩm',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    return false;
  }
  if (stockQuantity.value <= 0) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'error',
      title: 'Sản phẩm hiện đang hết hàng',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    return false;
  }
  return true;
};

const handleAddToCart = async () => {
  if (!validateSelection()) return;

  const success = await addToCart(product.value, quantity.value, selectedSize.value, selectedColor.value);
  if (success) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Đã thêm vào giỏ hàng',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
  }
};

const handleBuyNow = async () => {
  if (!validateSelection()) return;
  
  // Find variant if selected
  const variant = currentVariant.value;
  const variantId = variant ? variant.id : null;
  
  // Get product image
  const imageUrl = product.value.images && product.value.images.length > 0 
    ? product.value.images[0].imageUrl 
    : null;
  
  // Prepare buy now item
  const buyNowItem = {
    productId: product.value.id,
    productVariantId: variantId,
    quantity: quantity.value,
    name: product.value.name,
    price: displayPrice.value.price,
    salePrice: displayPrice.value.salePrice,
    imageUrl: imageUrl,
    size: selectedSize.value,
    color: selectedColor.value
  };
  
  // Navigate to checkout with buy now item
  // Store in sessionStorage as Vue Router doesn't persist state on page reload
  sessionStorage.setItem('buyNowItem', JSON.stringify(buyNowItem));
  router.push({
    path: '/checkout',
    query: {
      from: 'product'
    }
  });
};

const handleWishlistToggle = () => {
  if (isWishlisted.value) {
    removeFromWishlist(product.value.id);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Đã xóa khỏi danh sách yêu thích',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
  } else {
    const success = addToWishlist(product.value);
    if (success) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Đã thêm vào danh sách yêu thích',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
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

const formatDescription = (text) => {
  if (!text) return '';
  return text.replace(/\n/g, '<br>');
};

// Watch for route changes
watch(() => route.params.slug, async (newSlug) => {
  if (newSlug) {
    await fetchProductDetail();
    fetchReviews();
  }
});

// Lifecycle
onMounted(async () => {
  if (route.query.tab === 'reviews') {
    activeTab.value = 'reviews';
  }
  await fetchProductDetail();
  fetchReviews();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

:host, .product-detail-page {
  --accent-color: #28a745;
  --accent-hover: #218838;
  --text-main: #1a1a1a;
  --text-muted: #666666;
  --bg-soft: #f8f9fa;
  --glass-bg: rgba(255, 255, 255, 0.9);
  --shadow-sm: 0 2px 10px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 10px 30px rgba(0, 0, 0, 0.12);
  --transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.product-detail-page {
  background-color: #ffffff;
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: var(--text-main);
  -webkit-font-smoothing: antialiased;
}

/* Minimalist Breadcrumb */
.breadcrumb-container {
  background: white;
}

.breadcrumb-minimal {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  font-weight: 500;
}

.breadcrumb-minimal li a {
  color: var(--text-muted);
  text-decoration: none;
  transition: var(--transition);
}

.breadcrumb-minimal li a:hover {
  color: var(--accent-color);
}

.breadcrumb-minimal .separator {
  margin: 0 12px;
  color: #ddd;
  font-weight: 300;
}

.breadcrumb-minimal .active {
  color: var(--text-main);
  font-weight: 600;
}

/* Luxury Loader */
.loading-overlay {
  height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.luxury-loader {
  display: flex;
  gap: 12px;
}

.loader-dot {
  width: 12px;
  height: 12px;
  background: var(--accent-color);
  border-radius: 50%;
  animation: luxPulse 1.5s infinite ease-in-out;
}

.loader-dot:nth-child(2) { animation-delay: 0.2s; }
.loader-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes luxPulse {
  0%, 100% { transform: scale(0.6); opacity: 0.4; }
  50% { transform: scale(1.2); opacity: 1; }
}

.ls-widest { letter-spacing: 0.2em; }

/* Premium Elements */
.glass-effect {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-premium {
  background: linear-gradient(135deg, #1a1a1a 0%, #333333 100%);
  transition: var(--transition);
  display: inline-block;
  font-weight: 600;
  letter-spacing: 0.05em;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.btn-premium:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
  color: white;
}

/* High-End Gallery */
.luxury-gallery {
  position: relative;
}

.sticky-gallery-top {
  position: sticky;
  top: 100px;
}

.main-stage {
  position: relative;
  background: var(--bg-soft);
  cursor: zoom-in;
  transition: var(--transition);
}

.main-stage:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-md);
}

.stage-image {
  transition: transform 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.main-stage:hover .stage-image {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.02));
  pointer-events: none;
}

/* Gallery Navigation Buttons */
.gallery-nav {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 5;
}

.main-stage:hover .gallery-nav {
  opacity: 1;
}

.nav-arrow {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.nav-arrow:hover {
  background: #ffffff;
  color: var(--accent-color);
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.nav-arrow:active {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .gallery-nav {
    opacity: 1; /* Always show on mobile */
  }
  .nav-arrow {
    width: 38px;
    height: 38px;
    font-size: 1.1rem;
    background: rgba(255, 255, 255, 0.6);
  }
}

.luxury-thumbnails {
  scrollbar-width: none; /* Firefox */
}

.luxury-thumbnails::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

.thumb-box {
  flex: 0 0 80px;
  height: 80px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: var(--transition);
  padding: 4px;
  background: white;
  box-shadow: var(--shadow-sm);
}

.thumb-box:hover {
  transform: translateY(-3px);
  border-color: var(--accent-color);
}

.thumb-box.active {
  border-color: var(--accent-color);
  box-shadow: 0 5px 15px rgba(108, 189, 126, 0.2);
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

/* Sophisticated Metadata */
.product-metadata {
  padding-left: 1rem;
}

.brand-tag {
  color: var(--accent-color);
  font-size: 0.75rem;
  letter-spacing: 0.15em;
}

.badge-stock {
  font-size: 0.7rem;
  padding: 4px 12px;
  background: #e8f5e9;
  color: #2e7d32;
  border-radius: 100px;
  font-weight: 700;
  text-transform: uppercase;
}

.badge-oos {
  font-size: 0.7rem;
  padding: 4px 12px;
  background: #ffebee;
  color: #c62828;
  border-radius: 100px;
  font-weight: 700;
  text-transform: uppercase;
}

.entry-title {
  font-size: 2.75rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.rating-minimal {
  font-size: 0.95rem;
}

.sku-tag {
  border-left: 1px solid #eee;
  padding-left: 1rem;
}

/* Luxury Pricing Card */
.pricing-card {
  background: var(--bg-soft);
  border-left: 4px solid var(--accent-color);
}

.current-price {
  font-size: 2.25rem;
  font-weight: 800;
  color: var(--text-main);
}

.old-price {
  font-size: 1.25rem;
  color: var(--text-muted);
  text-decoration: line-through;
  font-weight: 500;
}

.save-badge {
  background: #ff5252;
  color: white;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 4px;
  letter-spacing: 0.05em;
}

.flash-offer {
  color: #ff9800;
  font-size: 0.8rem;
  letter-spacing: 0.05em;
}

.teaser-text {
  font-size: 1.05rem;
  line-height: 1.7;
  color: var(--text-muted);
}
/* Luxury Tabs */
.tabs-lux-container {
  border: 1px solid #f0f0f0;
}

.custom-tabs {
  border-bottom: 2px solid #f8f9fa;
  gap: 20px;
  padding: 0 20px;
}

.custom-tabs .nav-link {
  border: none;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-muted);
  padding: 20px 0;
  position: relative;
  background: transparent;
  transition: var(--transition);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.custom-tabs .nav-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--text-main);
  transition: var(--transition);
}

.custom-tabs .nav-link:hover {
  color: var(--text-main);
}

.custom-tabs .nav-link.active {
  color: var(--text-main);
}

.custom-tabs .nav-link.active::after {
  width: 100%;
}

.tab-content {
  padding: 30px;
}

.opacity-50 {
  opacity: 0.5;
}

.grayscale {
  filter: grayscale(1);
}

.border-danger {
  border-color: #dc3545 !important;
}
/* Premium Selectors */
.option-container {
  border-top: 1px solid var(--bg-soft);
  padding-top: 1.5rem;
}

.option-title {
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 0.1em;
}

.swatch-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.swatch-item {
  min-width: 60px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition);
  background: #ffffff;
}

.swatch-item:hover {
  border-color: #28a745;
  color: #28a745;
}

.swatch-item.active {
  background: #212529;
  color: #ffffff;
  border-color: #212529;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.color-node {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  position: relative;
  transition: var(--transition);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.color-node .ring {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 2px solid transparent;
  border-radius: 50%;
  transition: var(--transition);
}

.color-node:hover .ring {
  border-color: #eee;
}

.color-node.active .ring {
  border-color: #28a745;
}

/* Premium Quantity */
.premium-quantity {
  display: flex;
  align-items: center;
  background: var(--bg-soft);
  border-radius: 100px;
  padding: 6px;
  border: 1px solid #eee;
}

.premium-quantity button {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.premium-quantity button:hover:not(:disabled) {
  background: var(--accent-color);
  color: white;
}

.premium-quantity input {
  width: 50px;
  border: none;
  background: transparent;
  text-align: center;
  font-weight: 800;
  font-size: 1rem;
}

/* Action Stack */
.btn-cart-main {
  height: 60px;
  background: #212529; /* Deep charcoal for high contrast */
  color: #ffffff !important;
  border: none;
  border-radius: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: var(--transition);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
}

.btn-cart-main:hover:not(:disabled) {
  background: #000000;
  transform: translateY(-3px);
  box-shadow: 0 15px 30px rgba(0,0,0,0.25);
}

.btn-buy-now {
  height: 56px;
  background: transparent;
  color: #212529;
  border: 2px solid #212529;
  border-radius: 14px;
  font-weight: 700;
  transition: var(--transition);
}

.btn-buy-now:hover {
  background: #212529;
  color: #ffffff;
}

.btn-heart-luxury {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  border: 1px solid #eee;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  transition: var(--transition);
}

.btn-heart-luxury:hover {
  background: #fff5f5;
  color: #ff5252;
  border-color: #ffcdd2;
}

.btn-heart-luxury.is-active {
  background: #ff5252;
  color: white;
  border-color: #ff5252;
}

/* Reviews Section Styles */
.reviews-summary-lux {
  background: #fdfdfd;
  border: 1px solid #f0f0f0;
}

.rating-big-box .display-3 {
  line-height: 1;
  color: #1a1a1a;
}

.stars-row i {
  margin: 0 2px;
}

.review-card-lux {
  transition: var(--transition);
}

.review-card-lux:hover {
  background: rgba(0, 0, 0, 0.01);
}

.user-avatar-mini {
  flex-shrink: 0;
}

.avatar-placeholder-mini {
  background: #212529;
  color: #d4af37;
  font-size: 1.2rem;
}

.review-text-lux {
  color: #444;
  line-height: 1.6;
  font-size: 0.95rem;
}

.purchased-variant-tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 0.75rem;
  color: #9e9e9e;
  background: rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 20px;
  padding: 2px 8px;
  margin-top: 3px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.purchased-variant-tag i {
  font-size: 0.72rem;
  opacity: 0.7;
}

.review-images-grid {
  margin-top: 15px;
}

.review-img-thumb {
  border: 1px solid #eee;
  cursor: pointer;
  transition: var(--transition);
}

.review-img-thumb:hover {
  border-color: #d4af37;
  transform: scale(1.05);
}

.smaller {
  font-size: 0.75rem;
}

.fs-7 {
  font-size: 0.85rem;
}

.text-gold {
  color: #d4af37 !important;
}

.cursor-pointer {
  cursor: pointer;
}

.hover-zoom {
  transition: transform 0.3s ease;
}

.hover-zoom:hover {
  transform: scale(1.1);
}

/* Admin Reply Lux Style */
.admin-reply-box-lux {
  background: #f0fdf4;
  border-left: 4px solid #28a745;
  padding: 1.25rem;
  border-radius: 0 16px 16px 0;
  position: relative;
}

.reply-avatar {
  width: 42px;
  height: 42px;
  background: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  flex-shrink: 0;
  border: 1px solid rgba(40, 167, 69, 0.1);
}

.sunny-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.reply-header-info {
  line-height: 1.2;
}

.reply-text {
  font-size: 0.9rem;
  color: #374151;
  line-height: 1.6;
  padding-left: 2px;
}

.italic {
  font-style: italic;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Responsive Refinements */
@media (max-width: 1200px) {
  .entry-title { font-size: 2.25rem; }
}

@media (max-width: 991.98px) {
  .sticky-gallery-top {
    position: relative;
    top: 0;
  }
  
  .product-metadata {
    padding-left: 0;
    margin-top: 2rem;
  }

  .entry-title { font-size: 2rem; }
  
  .purchase-stack {
    margin-top: 2rem;
  }
}

@media (max-width: 767.98px) {
  .main-stage {
    margin-bottom: 1rem;
  }
  
  .luxury-thumbnails {
    gap: 10px;
  }
  
  .thumb-box {
    flex: 0 0 60px;
    height: 60px;
  }
  
  .entry-title { font-size: 1.75rem; }
  
  .current-price { font-size: 1.75rem; }
}

@media (max-width: 575.98px) {
  .action-grid > .d-flex {
    flex-direction: column;
  }
  
  .btn-heart-luxury {
    width: 100%;
  }
  
  .trust-item {
    flex-direction: column;
    text-align: center;
    gap: 10px !important;
  }
}
</style>
