<template>
  <div class="container py-5">
    <h1 class="mb-4 text-center fw-bold">Sản Phẩm</h1>

    <div class="row">
      <!-- Sidebar Filters -->
      <div class="col-lg-3 mb-4">
        <div class="filter-sidebar">
          <!-- Title -->
          <h5 class="filter-title mb-4">Bộ Lọc</h5>
          
          <!-- Categories Filter -->
          <div class="mb-4">
            <h6 class="filter-section-title mb-3">Danh Mục</h6>
            <div v-if="categoriesLoading" class="text-center py-2">
              <div class="spinner-border spinner-border-sm text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            <div v-else>
              <div v-if="categories.length === 0" class="text-muted small">
                Không có danh mục nào
              </div>
              <div v-else class="category-list">
                <div class="category-item" v-for="category in categories" :key="category.id">
                  <input
                    class="category-checkbox"
                    type="checkbox"
                    :value="category.id"
                    :id="`category-${category.id}`"
                    v-model="selectedCategories"
                    @change="applyFilters"
                  />
                  <label class="category-label" :for="`category-${category.id}`">
                    {{ category.name }}
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Price Range Filter -->
          <div class="mb-4">
            <h6 class="filter-section-title mb-3">Khoảng giá</h6>
            <div class="mb-3">
              <el-slider
                v-model="priceRange"
                :min="0"
                :max="maxPrice"
                :step="10000"
                range
                @change="onPriceRangeChange"
                :format-tooltip="formatPriceTooltip"
              />
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <span class="small text-muted">{{ formatPrice(priceRange[0]) }}</span>
              <span class="small text-muted">{{ formatPrice(priceRange[1]) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Products Area -->
      <div class="col-lg-9">
        <!-- Info Bar -->
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div>
            <span class="text-muted">Hiển thị <strong>{{ products.length }}</strong> sản phẩm</span>
          </div>
          <div class="d-flex align-items-center gap-2">
            <label for="sortSelect" class="small text-muted mb-0">Sắp xếp:</label>
            <select
              id="sortSelect"
              class="form-select form-select-sm"
              style="width: auto;"
              v-model="sortBy"
              @change="applyFilters"
            >
              <option value="">Mặc định</option>
              <option value="newest">Mới nhất</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
            </select>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="alert alert-danger text-center" role="alert">
          {{ error }}
          <div class="mt-2">
            <button @click="fetchProducts" class="btn btn-outline-danger btn-sm">Thử lại</button>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="products.length === 0" class="text-center py-5">
          <p class="fs-4 text-muted">
            {{ searchKeyword ? 'Không tìm thấy sản phẩm phù hợp' : 'Không tìm thấy sản phẩm nào.' }}
          </p>
          <button @click="resetFilters" class="btn btn-outline-primary btn-sm mt-2">Xóa bộ lọc</button>
        </div>

        <!-- Products Grid -->
        <div v-else class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          <div class="col" v-for="product in products" :key="product.id">
            <ProductCard :product="product" />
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
      params.categoryIds = selectedCategories.value.join(',');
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
  fetchProducts(false);
};

const resetFilters = () => {
  selectedCategories.value = [];
  priceRange.value = [0, maxPrice.value];
  sortBy.value = '';
  // Clear search from URL
  if (route.query.search) {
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

onMounted(async () => {
  // Initialize search keyword from URL query parameter
  searchKeyword.value = route.query.search || '';
  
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
.filter-sidebar {
  background: white;
  padding: 0;
}

.filter-title {
  font-weight: bold;
  color: #333;
  font-size: 1.1rem;
  margin: 0;
}

.filter-section-title {
  font-weight: bold;
  color: #333;
  font-size: 0.95rem;
  margin: 0;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.category-checkbox {
  width: 18px;
  height: 18px;
  margin: 0;
  cursor: pointer;
  flex-shrink: 0;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  border: 1px solid #ccc;
  border-radius: 3px;
  background-color: #fff;
  position: relative;
  transition: all 0.2s ease;
}

.category-checkbox:hover {
  border-color: #999;
}

.category-checkbox:checked {
  background-color: #333;
  border-color: #333;
}

.category-checkbox:checked::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.category-label {
  color: #333;
  font-size: 0.95rem;
  cursor: pointer;
  margin: 0;
  user-select: none;
  flex: 1;
}

.category-label:hover {
  color: #000;
}

.el-slider {
  margin: 20px 0;
}
</style>
