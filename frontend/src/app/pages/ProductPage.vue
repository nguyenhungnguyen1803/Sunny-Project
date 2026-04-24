<template>
  <div class="product-listing-page bg-white min-vh-100 pb-5">
    <!-- Premium Hero Header -->
    <div class="header-luxury-bg mb-5">
      <div class="container py-5">
        <nav aria-label="breadcrumb" class="mb-4">
          <ol class="breadcrumb-minimal">
            <li><router-link to="/">Trang chủ</router-link></li>
            <li class="separator">/</li>
            <li class="active">Bộ sưu tập sản phẩm</li>
          </ol>
        </nav>
        <div class="hero-content">
          <div class="d-flex align-items-center gap-3 flex-wrap mb-3">
            <h1 class="display-4 fw-800 text-main mb-0">
              <span v-if="onlySale">Bộ Sưu Tập Sale</span>
              <span v-else>Tất Cả Sản Phẩm</span>
            </h1>
            <span v-if="onlySale" class="sale-hero-badge">
              <i class="bi bi-lightning-fill me-1"></i>ĐANG SALE
            </span>
          </div>
          <p class="text-muted fs-5 max-w-600">
            <span v-if="onlySale">Những sản phẩm đang được giảm giá hấp dẫn – Mua ngay kẻo hết!</span>
            <span v-else>Khám phá những thiết kế mới nhất và tinh tế nhất từ Sunny Collection.</span>
          </p>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="row g-4 lg-g-5">
        <!-- Premium Sidebar Filters -->
        <div class="col-lg-3">
          <div class="filter-sidebar-luxury sticky-top" style="top: 100px;">
            <div class="filter-card glass-effect rounded-4 p-4 p-xl-5">
              <div class="d-flex align-items-center justify-content-between mb-4">
                <h5 class="filter-main-title mb-0">BỘ LỌC</h5>
                <button @click="resetFilters" class="btn-reset-link p-0 border-0 bg-transparent">Thiết lập lại</button>
              </div>
              
              <!-- Categories Filter -->
              <div class="filter-section mb-5">
                <h6 class="filter-section-label mb-4">DANH MỤC</h6>
                <div v-if="categoriesLoading" class="luxury-loader-sm text-center py-3">
                  <div class="dot"></div><div class="dot"></div><div class="dot"></div>
                </div>
                <div v-else class="category-grid">
                  <div 
                    v-for="category in categories" 
                    :key="category.id"
                    class="category-group mb-4"
                  >
                    <!-- Parent Category -->
                    <div class="category-tick-item mb-2">
                      <label class="tick-container parent-tick">
                        <input
                          type="checkbox"
                          :value="category.id"
                          v-model="selectedCategories"
                          @change="handleParentChange(category)"
                        />
                        <span class="tick-mark"></span>
                        <span class="tick-label fw-bold">{{ category.name }}</span>
                      </label>
                    </div>
                    
                    <!-- Child Categories -->
                    <div 
                      v-for="child in category.children" 
                      :key="child.id"
                      class="category-tick-item mb-2 ms-4"
                    >
                      <label class="tick-container child-tick">
                        <input
                          type="checkbox"
                          :value="child.id"
                          v-model="selectedCategories"
                          @change="handleChildChange(category)"
                        />
                        <span class="tick-mark"></span>
                        <span class="tick-label">{{ child.name }}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Sale Filter -->
              <div class="filter-section mb-5">
                <h6 class="filter-section-label mb-4">KHUYẾN MÃI</h6>
                <div class="category-tick-item">
                  <label class="tick-container parent-tick">
                    <input
                      type="checkbox"
                      v-model="onlySale"
                      @change="applyFilters"
                    />
                    <span class="tick-mark"></span>
                    <span class="tick-label fw-bold d-flex align-items-center gap-2">
                      <span class="sale-dot"></span>
                      Đang Sale
                    </span>
                  </label>
                </div>
              </div>

              <!-- Price Range Filter -->
              <div class="filter-section">
                <h6 class="filter-section-label mb-4">MỨC GIÁ</h6>
                <div class="price-slider-wrapper">
                  <el-slider
                    v-model="priceRange"
                    :min="0"
                    :max="maxPrice"
                    :step="50000"
                    range
                    @change="onPriceRangeChange"
                    :format-tooltip="formatPriceTooltip"
                  />
                  <div class="d-flex justify-content-between mt-3">
                    <div class="price-pill">{{ formatPrice(priceRange[0]) }}</div>
                    <div class="price-pill">{{ formatPrice(priceRange[1]) }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Trust Badge Sidebar -->
            <div class="trust-badge-mini glass-effect rounded-4 p-4 mt-4 d-none d-lg-block">
              <div class="d-flex align-items-center gap-3">
                <i class="bi bi-shield-check fs-3 text-accent"></i>
                <div>
                  <div class="fw-bold small">Mua sắm an toàn</div>
                  <div class="text-muted smaller">Bảo mật thanh toán 100%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Products Main Area -->
        <div class="col-lg-9">
          <!-- Refined Controls -->
          <div class="listing-controls glass-effect rounded-4 p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div class="result-info">
              <span v-if="loading" class="text-muted smaller">Đang tìm kiếm...</span>
              <span v-else class="text-muted smaller">Tìm thấy <span class="fw-bold text-dark">{{ filteredProducts.length }}</span> thiết kế</span>
            </div>
            
            <div class="d-flex align-items-center gap-3">
              <div class="sort-selector">
                <select
                  id="sortSelect"
                  class="luxury-select"
                  v-model="sortBy"
                  @change="applyFilters"
                >
                  <option value="">Sắp xếp mặc định</option>
                  <option value="newest">Thiết kế mới nhất</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Grid States -->
          <div v-if="loading" class="py-5 text-center">
            <div class="luxury-loader">
              <div class="loader-dot"></div><div class="loader-dot"></div><div class="loader-dot"></div>
            </div>
          </div>

          <div v-else-if="error" class="error-stage text-center py-5">
            <div class="error-circle mb-4 mx-auto"><i class="bi bi-cloud-slash"></i></div>
            <h4 class="fw-bold">Ồ! Có lỗi xảy ra</h4>
            <p class="text-muted">{{ error }}</p>
            <button @click="fetchProducts" class="btn-premium-sm px-4">Thử lại ngay</button>
          </div>

          <!-- Empty Result -->
          <div v-else-if="products.length === 0" class="empty-stage text-center py-5">
            <div class="empty-icon-lux mb-4"><i class="bi bi-search"></i></div>
            <h4 class="fw-bold">Không tìm thấy sản phẩm</h4>
            <p class="text-muted">Chúng tôi chưa tìm thấy sản phẩm nào phù hợp với bộ lọc này.</p>
            <button @click="resetFilters" class="btn-luxury-outline rounded-pill px-4 mt-2">Xóa tất cả bộ lọc</button>
          </div>

          <!-- Refined Grid -->
          <div v-else class="row g-4 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-3 animate-grid">
            <div class="col" v-for="product in paginatedProducts" :key="product.id">
              <div class="product-card-wrapper">
                <ProductCard :product="product" />
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="!loading && filteredProducts.length > pageSize" class="pagination-stack mt-5 d-flex justify-content-center">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              layout="prev, pager, next"
              :total="filteredProducts.length"
              @current-change="handlePageChange"
              background
              class="luxury-pagination"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import axios from '../../utils/axios.js';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();

const products = ref([]);
const categories = ref([]);
const loading = ref(true);
const categoriesLoading = ref(true);
const error = ref(null);

// Filters
const selectedCategories = ref([]);
const priceRange = ref([0, 2000000]);
const maxPrice = ref(2000000);
const sortBy = ref('');
const searchKeyword = ref('');
const onlySale = ref(false);

// Pagination
const currentPage = ref(1);
const pageSize = ref(12);

const filteredProducts = computed(() => {
  if (onlySale.value) {
    return products.value.filter(p => p.salePrice && p.salePrice < p.price);
  }
  return products.value;
});

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredProducts.value.slice(start, end);
});

const handlePageChange = (page) => {
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const formatPrice = (price) => {
  if (!price) return '0đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatPriceTooltip = (value) => {
  return formatPrice(value);
};

const fetchCategories = async () => {
  categoriesLoading.value = true;
  try {
    const response = await axios.get('/categories');
    categories.value = response.data || [];
    console.log('Categories loaded:', categories.value);
  } catch (err) {
    console.error('Failed to load categories:', err);
    categories.value = [];
  } finally {
    categoriesLoading.value = false;
  }
};

const calculateMaxPrice = (productList) => {
  if (productList.length === 0) return 2000000;
  const prices = productList.map(p => {
    const price = p.salePrice || p.price;
    return typeof price === 'number' ? price : parseFloat(price);
  });
  const calculatedMax = Math.max(...prices);
  return calculatedMax > 0 ? Math.ceil(calculatedMax / 100000) * 100000 : 2000000; // Round up to nearest 100k
};

const fetchProducts = async (isInitialLoad = false) => {
  loading.value = true;
  error.value = null;
  try {
    const params = {};
    
    if (selectedCategories.value.length > 0) {
      // Nếu cả danh mục cha và con được chọn, ưu tiên danh mục con (cụ thể hơn).
      // Loại bỏ id của danh mục cha nếu ít nhất 1 danh mục con của nó đang được chọn.
      const selectedSet = new Set(selectedCategories.value);
      const effectiveCategories = selectedCategories.value.filter(id => {
        // Kiểm tra xem id này có phải là danh mục cha không
        const parentCategory = categories.value.find(c => c.id === id);
        if (parentCategory && parentCategory.children && parentCategory.children.length > 0) {
          // Là danh mục cha → chỉ giữ lại nếu không có con nào được chọn
          const hasSelectedChild = parentCategory.children.some(child => selectedSet.has(child.id));
          return !hasSelectedChild;
        }
        // Là danh mục con → luôn giữ lại
        return true;
      });
      params.categoryIds = effectiveCategories.join(',');
    }
    
    if (priceRange.value[0] > 0) {
      params.minPrice = priceRange.value[0];
    }
    
    if (priceRange.value[1] < maxPrice.value) {
      params.maxPrice = priceRange.value[1];
    }
    
    if (sortBy.value) {
      params.sortBy = sortBy.value;
    }
    
    if (searchKeyword.value && searchKeyword.value.trim()) {
      params.search = searchKeyword.value.trim();
    }

    const response = await axios.get('/products', { params });
    products.value = response.data;
    
    // Calculate max price on initial load only
    if (isInitialLoad && products.value.length > 0) {
      // Fetch all products without filters to get true max price
      try {
        const allProductsResponse = await axios.get('/products');
        if (allProductsResponse.data.length > 0) {
          maxPrice.value = calculateMaxPrice(allProductsResponse.data);
          priceRange.value[1] = maxPrice.value;
        }
      } catch (e) {
        // If that fails, use current products
        maxPrice.value = calculateMaxPrice(products.value);
        priceRange.value[1] = maxPrice.value;
      }
    }
  } catch (err) {
    error.value = 'Không thể tải sản phẩm. Vui lòng kiểm tra kết nối.';
  } finally {
    loading.value = false;
  }
};

const onPriceRangeChange = () => {
  applyFilters();
};

const applyFilters = () => {
  currentPage.value = 1;
  fetchProducts(false);
};

// Khi tick/bỏ tick danh mục cha:
// - Nếu bỏ tick cha → bỏ tick tất cả con của nó
// - Nếu tick cha → không cần làm gì thêm (logic API đã xử lý)
const handleParentChange = (parentCategory) => {
  const isParentSelected = selectedCategories.value.includes(parentCategory.id);
  if (!isParentSelected && parentCategory.children) {
    // Bỏ tick cha → bỏ tick tất cả con
    parentCategory.children.forEach(child => {
      const idx = selectedCategories.value.indexOf(child.id);
      if (idx !== -1) selectedCategories.value.splice(idx, 1);
    });
  }
  applyFilters();
};

// Khi tick/bỏ tick danh mục con:
// - Nếu tick con → tự động tick cha
// - Nếu bỏ tick con và không còn con nào được chọn → tự động bỏ tick cha
const handleChildChange = (parentCategory) => {
  const selectedSet = new Set(selectedCategories.value);
  const hasAnyChildSelected = parentCategory.children &&
    parentCategory.children.some(child => selectedSet.has(child.id));

  if (hasAnyChildSelected) {
    // Có ít nhất 1 con được chọn → đảm bảo cha cũng được chọn
    if (!selectedSet.has(parentCategory.id)) {
      selectedCategories.value.push(parentCategory.id);
    }
  } else {
    // Không còn con nào được chọn → bỏ tick cha
    const idx = selectedCategories.value.indexOf(parentCategory.id);
    if (idx !== -1) selectedCategories.value.splice(idx, 1);
  }
  applyFilters();
};

const resetFilters = () => {
  selectedCategories.value = [];
  priceRange.value = [0, maxPrice.value];
  sortBy.value = '';
  onlySale.value = false;
  // Clear query params from URL
  if (route.query.search || route.query.sale) {
    window.history.replaceState({}, '', '/products');
  }
  searchKeyword.value = '';
  applyFilters();
};

// Watch for route query changes (when search is performed from Header)
watch(() => route.query.search, (newSearch) => {
  const newValue = newSearch || '';
  if (newValue !== searchKeyword.value) {
    searchKeyword.value = newValue;
    applyFilters();
  }
});

// Watch for category query changes (when navigating from HomePage categories)
watch(() => route.query.category, (newCategory) => {
  if (newCategory) {
    const categoryId = parseInt(newCategory);
    if (!isNaN(categoryId) && !selectedCategories.value.includes(categoryId)) {
      selectedCategories.value = [categoryId];
      applyFilters();
    }
  }
});

// Watch for sale query changes
watch(() => route.query.sale, (newSale) => {
  onlySale.value = newSale === 'true';
});

// Watch for sortBy query changes
watch(() => route.query.sortBy, (newSortBy) => {
  if (newSortBy && newSortBy !== sortBy.value) {
    sortBy.value = newSortBy;
    applyFilters();
  }
});

onMounted(async () => {
  // Initialize search keyword from URL query parameter
  searchKeyword.value = route.query.search || '';
  
  // Initialize sale filter from URL query parameter
  onlySale.value = route.query.sale === 'true';

  // Initialize sortBy from URL query parameter
  if (route.query.sortBy) {
    sortBy.value = route.query.sortBy;
  }
  
  // Initialize category filter from URL query parameter
  if (route.query.category) {
    const categoryId = parseInt(route.query.category);
    if (!isNaN(categoryId)) {
      selectedCategories.value = [categoryId];
    }
  }
  
  // Fetch categories first, then products (to calculate max price)
  await fetchCategories();
  await fetchProducts(true);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.product-listing-page {
  --accent-color: #28a745;
  --text-main: #1a1a1a;
  --text-muted: #666666;
  --bg-soft: #f8f9fa;
  --glass-bg: rgba(255, 255, 255, 0.9);
  --shadow-sm: 0 2px 10px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 10px 30px rgba(0, 0, 0, 0.12);
  --transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  font-family: 'Plus Jakarta Sans', sans-serif;
}

/* Hero Section */
.header-luxury-bg {
  background: linear-gradient(135deg, #fdfdfd 0%, #f5f7f6 100%);
  border-bottom: 1px solid #eee;
}

.breadcrumb-minimal {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 700;
}

.breadcrumb-minimal a {
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.3s;
}

.breadcrumb-minimal a:hover {
  color: var(--accent-color);
}

.breadcrumb-minimal .separator {
  margin: 0 10px;
  color: #ddd;
}

.breadcrumb-minimal .active {
  color: var(--text-main);
}

.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.2em; }
.max-w-600 { max-width: 600px; }

/* Sale Hero Badge */
.sale-hero-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 1rem;
  background: linear-gradient(135deg, #ff4444 0%, #e53935 100%);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  border-radius: 100px;
  box-shadow: 0 4px 12px rgba(229, 57, 53, 0.35);
  animation: sale-pulse 2s infinite;
}

@keyframes sale-pulse {
  0%, 100% { box-shadow: 0 4px 12px rgba(229, 57, 53, 0.35); }
  50% { box-shadow: 0 4px 20px rgba(229, 57, 53, 0.6); }
}

/* Sale dot in sidebar */
.sale-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e53935;
  animation: sale-pulse 1.5s infinite;
  flex-shrink: 0;
}

/* Sidebar & Cards */
.glass-effect {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: var(--shadow-sm);
}

.filter-main-title {
  font-weight: 800;
  font-size: 1rem;
  letter-spacing: 0.05em;
  color: var(--text-main);
}

.btn-reset-link {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-color);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.filter-section-label {
  font-weight: 800;
  font-size: 0.7rem;
  color: var(--text-muted);
  letter-spacing: 0.15em;
  border-bottom: 1px solid #eee;
  padding-bottom: 15px;
}

/* Custom Checkboxes (Tick Containers) */
.tick-container {
  display: flex;
  align-items: center;
  position: relative;
  padding-left: 30px;
  cursor: pointer;
  font-size: 0.95rem;
  color: var(--text-main);
  user-select: none;
  transition: transform 0.2s;
}

.tick-container:hover {
  transform: translateX(5px);
}

.tick-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.tick-mark {
  position: absolute;
  left: 0;
  height: 18px;
  width: 18px;
  background-color: #fff;
  border: 1.5px solid #ddd;
  border-radius: 4px;
  transition: all 0.3s;
}

.tick-container:hover input ~ .tick-mark {
  border-color: var(--accent-color);
}

.tick-container input:checked ~ .tick-mark {
  background-color: var(--text-main);
  border-color: var(--text-main);
}

.tick-mark:after {
  content: "";
  position: absolute;
  display: none;
  left: 5px;
  top: 1px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.tick-container input:checked ~ .tick-mark:after {
  display: block;
}

.price-pill {
  background: var(--bg-soft);
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-main);
  border: 1px solid #eee;
}

/* Listing Controls */
.luxury-select {
  border: none;
  background: transparent;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--text-main);
  cursor: pointer;
  padding-right: 15px;
  outline: none;
}

.text-small { font-size: 0.85rem; }
.smaller { font-size: 0.75rem; }

/* Loaders & States */
.luxury-loader {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.loader-dot {
  width: 12px;
  height: 12px;
  background: var(--text-main);
  border-radius: 50%;
  animation: dot-pulse 1.5s infinite ease-in-out;
}

.loader-dot:nth-child(2) { animation-delay: 0.2s; }
.loader-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dot-pulse {
  0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
  40% { transform: scale(1); opacity: 1; }
}

.luxury-loader-sm .dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin: 0 2px;
  background: var(--accent-color);
  border-radius: 50%;
  animation: dot-pulse 1.2s infinite;
}

/* Animations */
.animate-grid {
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.error-circle, .empty-icon-lux {
  width: 80px;
  height: 80px;
  background: var(--bg-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: var(--text-muted);
  margin-bottom: 24px;
}

.btn-premium-sm {
  background: var(--text-main);
  color: white;
  border: none;
  border-radius: 100px;
  padding: 10px 24px;
  font-size: 0.85rem;
  font-weight: 700;
  transition: var(--transition);
}

.btn-premium-sm:hover {
  background: #000;
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.btn-luxury-outline {
  border: 1.5px solid var(--text-main);
  background: transparent;
  color: var(--text-main);
  font-weight: 700;
  font-size: 0.85rem;
  transition: var(--transition);
}

.btn-luxury-outline:hover {
  background: var(--text-main);
  color: white;
}

.product-card-wrapper {
  transition: var(--transition);
}

.product-card-wrapper:hover {
  transform: translateY(-5px);
}

/* Pagination Styling */
:deep(.luxury-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: var(--text-main) !important;
  color: white !important;
}

:deep(.luxury-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: var(--accent-color) !important;
}

:deep(.luxury-pagination .el-pager li) {
  border-radius: 8px;
  font-weight: 700;
  transition: var(--transition);
}

/* Slider Overrides */
:deep(.el-slider__bar) {
  background-color: var(--text-main);
}
:deep(.el-slider__button) {
  border-color: var(--text-main);
}
</style>
