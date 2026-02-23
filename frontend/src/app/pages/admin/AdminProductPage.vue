<template>
  <div class="admin-products-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-box-seam text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Kho Sản Phẩm</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý & Theo Dõi Tồn Kho Hệ Thống</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="openAddDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            THÊM SẢN PHẨM MỚI
          </el-button>
        </div>
      </div>
    </div>

    <!-- Search & Filter Area -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-5">
            <div class="search-input-lux">
              <i class="bi bi-search search-icon"></i>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Tìm sản phẩm theo tên, SKU..." 
                @input="handleSearch"
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-7">
            <div class="filter-pills d-flex gap-3 justify-content-md-end">
              <div class="stat-pill-lux info">
                <span class="label">TỔNG CỘNG</span>
                <span class="value">{{ products.length }}</span>
              </div>
              <div class="stat-pill-lux success">
                <span class="label">SẴN SÀNG</span>
                <span class="value">{{ products.filter(p => p.stockQuantity > 0).length }}</span>
              </div>
              <div class="stat-pill-lux danger">
                <span class="label">HẾT HÀNG</span>
                <span class="value">{{ products.filter(p => !p.stockQuantity).length }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table Section -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="products"
          v-loading="loading"
          style="width: 100%"
          :empty-text="'Không tìm thấy sản phẩm nào'"
          class="lux-premium-table"
        >
          <el-table-column label="THÔNG TIN CHI TIẾT" min-width="350">
            <template #default="scope">
              <div class="product-cell-lux d-flex align-items-center gap-4 py-2">
                <div class="product-img-wrap-lux">
                  <img :src="scope.row.imageUrl || '/placeholder.png'" class="product-img" alt="product" />
                  <div class="img-overlay"></div>
                </div>
                <div class="product-meta-lux">
                  <span class="sku-tag-lux mb-1">{{ scope.row.sku }}</span>
                  <h6 class="fw-800 text-main mb-1">{{ scope.row.name }}</h6>
                  <span class="text-muted x-small ls-wide text-uppercase">{{ scope.row.brand || 'No Brand' }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="PHÂN LOẠI" width="220">
            <template #default="scope">
              <div class="d-flex flex-wrap gap-1">
                <span v-for="catId in (scope.row.categoryIds || [scope.row.categoryId])" :key="catId" class="category-tag-lux">
                  {{ getCategoryName(catId) }}
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ NIÊM YẾT" width="180" align="right">
            <template #default="scope">
              <div class="price-cell-lux text-end">
                <div class="fw-800 text-main">{{ formatPrice(scope.row.price) }}</div>
                <div v-if="scope.row.salePrice" class="sale-indicator text-accent x-small fw-bold">
                  SALE: {{ formatPrice(scope.row.salePrice) }}
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TỒN KHO" width="150" align="center">
            <template #default="scope">
              <div class="stock-cell-lux">
                <span class="fw-800 text-main d-block">{{ scope.row.stockQuantity || 0 }}</span>
                <div class="stock-progress-lux">
                  <div class="progress-bar" :style="{ width: Math.min(scope.row.stockQuantity, 100) + '%', background: scope.row.stockQuantity < 10 ? '#ff4d4f' : '#28a745' }"></div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="180" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="getProductStatus(scope.row).type">
                <i :class="getProductStatus(scope.row).icon"></i>
                {{ getProductStatus(scope.row).text }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="140" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Chỉnh sửa" placement="top" effect="dark">
                  <button class="lux-icon-btn primary" @click="openEditDialog(scope.row)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Xóa" placement="top" effect="dark">
                  <button class="lux-icon-btn danger" @click="handleDelete(scope.row)">
                    <i class="bi bi-trash3"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Add/Edit Product Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'CẬP NHẬT SẢN PHẨM' : 'TẠO SẢN PHẨM MỚI'"
      width="1000px"
      class="lux-premium-dialog"
      :show-close="true"
      destroy-on-close
    >
      <div class="dialog-scroll-area p-2">
        <el-form
          :model="productForm"
          :rules="formRules"
          ref="productFormRef"
          label-position="top"
          class="lux-form-grid"
        >
          <div class="row g-4">
            <!-- Left Panel: Content -->
            <div class="col-lg-8">
              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">THÔNG TIN CƠ BẢN</h6>
                  <p class="text-muted x-small ls-wide">Tên sản phẩm, mã định danh và mô tả</p>
                </div>
                
                <el-form-item label="Tên sản phẩm" prop="name" class="lux-form-item">
                  <el-input v-model="productForm.name" placeholder="Ví dụ: Luxury Silk Shirt v2..." />
                </el-form-item>

                <el-form-item label="Thương hiệu" class="lux-form-item">
                  <el-input v-model="productForm.brand" placeholder="Ví dụ: Dior, Chanel, Gucci..." />
                </el-form-item>

                <div class="row g-3">
                  <div class="col-md-6">
                    <el-form-item label="Mã SKU" prop="sku" class="lux-form-item">
                      <el-input v-model="productForm.sku" placeholder="SUNNY-XXX-XX" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Danh mục (Chọn nhiều)" prop="categoryIds" class="lux-form-item">
                      <el-select 
                        v-model="productForm.categoryIds" 
                        multiple 
                        collapse-tags
                        collapse-tags-tooltip
                        placeholder="Chọn các danh mục..."
                        style="width: 100%"
                      >
                        <el-option
                          v-for="cat in hierarchicalCategories"
                          :key="cat.id"
                          :label="cat.name"
                          :value="cat.id"
                        >
                          <span :style="{ paddingLeft: cat.parentId ? '20px' : '0', fontWeight: cat.parentId ? '400' : '700' }">
                            {{ cat.parentId ? '└─ ' : '' }}{{ cat.name }}
                          </span>
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <el-form-item label="Description" class="lux-form-item">
                  <el-input
                    v-model="productForm.description"
                    type="textarea"
                    rows="4"
                    placeholder="Viết mô tả cuốn hút cho sản phẩm này..."
                  />
                </el-form-item>

                <el-form-item label="Material & Care" class="lux-form-item">
                  <el-input
                    v-model="productForm.materialAndCare"
                    type="textarea"
                    rows="3"
                    placeholder="Thông tin về chất liệu và cách bảo quản..."
                  />
                </el-form-item>

                <el-form-item label="Size Guide" class="lux-form-item">
                  <el-input
                    v-model="productForm.sizeGuide"
                    type="textarea"
                    rows="3"
                    placeholder="Hướng dẫn chọn kích thước..."
                  />
                </el-form-item>
              </div>

              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">GIÁ & TỒN KHO</h6>
                  <p class="text-muted x-small ls-wide">Thiết lập tài chính cho sản phẩm</p>
                </div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <el-form-item label="Giá Niêm Yết" prop="price" class="lux-form-item">
                      <el-input-number v-model="productForm.price" :min="0" style="width: 100%" :controls="false" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Giá Sale (Tùy chọn)" class="lux-form-item">
                      <el-input-number v-model="productForm.salePrice" :min="0" style="width: 100%" :controls="false" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Số Lượng Hiện Có" prop="stockQuantity" class="lux-form-item">
                      <el-input-number v-model="productForm.stockQuantity" :min="0" style="width: 100%" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Mức Cảnh Báo" class="lux-form-item">
                      <el-input-number v-model="productForm.minStockLevel" :min="0" style="width: 100%" />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">THUỘC TÍNH SẢN PHẨM</h6>
                  <p class="text-muted x-small ls-wide">Kích thước, Màu sắc & Chất liệu</p>
                </div>
                
                <div class="row g-3">
                  <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <label class="x-small fw-bold ls-wide text-uppercase mb-0">Kích thước</label>
                      <div class="d-flex gap-2">
                        <el-input v-model="newSizeInput" size="small" placeholder="Thêm size (vđ: 40, 3XL)" style="width: 150px;" @keyup.enter="addNewSize" />
                        <el-button size="small" type="primary" @click="addNewSize" circle><i class="bi bi-plus"></i></el-button>
                      </div>
                    </div>
                    <el-checkbox-group v-model="selectedAttributes.size" class="lux-check-group">
                      <el-checkbox-button v-for="s in attributeOptions.size" :key="s" :label="s">{{s}}</el-checkbox-button>
                    </el-checkbox-group>
                  </div>
                  <div class="col-12 mt-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <label class="x-small fw-bold ls-wide text-uppercase mb-0">Màu sắc</label>
                      <div class="d-flex gap-2 align-items-center">
                        <el-input v-model="newColorInput.name" size="small" placeholder="Tên màu" style="width: 120px;" @keyup.enter="addNewColor" />
                        <el-color-picker v-model="newColorInput.hex" size="small" />
                        <el-button size="small" type="primary" @click="addNewColor" circle><i class="bi bi-plus"></i></el-button>
                      </div>
                    </div>
                    <el-checkbox-group v-model="selectedAttributes.color" class="lux-check-group">
                      <el-checkbox-button v-for="c in attributeOptions.color" :key="c" :label="c">
                        <div class="d-flex align-items-center gap-1">
                          <span v-if="getColorHex(c)" class="color-dot-mini" :style="{ background: getColorHex(c) }"></span>
                          {{c}}
                        </div>
                      </el-checkbox-button>
                    </el-checkbox-group>
                  </div>
                </div>
                
                <el-button @click="generateVariants" class="mt-3 w-100 lux-outline-btn">TẠO BIẾN THỂ TỰ ĐỘNG</el-button>

                <div v-if="productForm.variants.length > 0" class="mt-4">
                  <el-table :data="productForm.variants" size="small" border class="lux-variant-table">
                    <el-table-column label="Size" width="100">
                      <template #default="s">
                        <el-input v-model="s.row.size" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Màu" width="120">
                      <template #default="s">
                        <el-input v-model="s.row.color" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column prop="sku" label="SKU" width="150">
                      <template #default="s">
                        <el-input v-model="s.row.sku" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Giá" width="120">
                      <template #default="s">
                        <el-input-number v-model="s.row.price" :controls="false" size="small" style="width: 100%" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Kho" width="100">
                      <template #default="s">
                        <el-input-number v-model="s.row.stockQuantity" :controls="false" size="small" style="width: 100%" />
                      </template>
                    </el-table-column>
                    <el-table-column width="50" align="center">
                      <template #default="s">
                        <i class="bi bi-trash text-danger pointer" @click="removeVariant(s.$index)"></i>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </div>

            <!-- Right Panel: Visuals & Tags -->
            <div class="col-lg-4">
              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">HÌNH ẢNH HIỂN THỊ</h6>
                  <p class="text-muted x-small ls-wide">URL hình ảnh sản phẩm</p>
                </div>
                
                <div class="main-img-preview-lux mb-3">
                  <img :src="productForm.imageUrls[0] || '/placeholder.png'" class="preview-img" alt="preview" />
                  <div class="preview-badge">PRIMARY</div>
                </div>

                <div v-for="(url, index) in productForm.imageUrls" :key="index" class="mb-2">
                  <div class="d-flex gap-2">
                    <el-input v-model="productForm.imageUrls[index]" size="small" placeholder="URL hình ảnh..." />
                    <button v-if="productForm.imageUrls.length > 1" class="lux-icon-btn danger x-small-btn" @click="removeImageUrl(index)">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
                <el-button link type="primary" size="small" class="mt-2 fw-bold ls-wide" @click="addImageUrl">+ THÊM HÌNH ẢNH</el-button>
              </div>

              <div class="form-section-lux">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">TRẠNG THÁI & HIỂN THỊ</h6>
                </div>
                <div class="lux-switch-group">
                  <div class="switch-item-lux d-flex justify-content-between align-items-center mb-3">
                    <span class="x-small fw-bold ls-wide text-uppercase">Hoạt Động</span>
                    <el-switch v-model="productForm.isActive" active-color="#28a745" />
                  </div>
                  <div class="switch-item-lux d-flex justify-content-between align-items-center mb-3">
                    <span class="x-small fw-bold ls-wide text-uppercase">Nổi Bật</span>
                    <el-switch v-model="productForm.isFeatured" />
                  </div>
                  <div class="switch-item-lux d-flex justify-content-between align-items-center">
                    <span class="x-small fw-bold ls-wide text-uppercase">Mới Nhất</span>
                    <el-switch v-model="productForm.isNew" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="dialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="handleSubmit" :disabled="submitting">
            <span v-if="!submitting">{{ isEditMode ? 'CẬP NHẬT NGAY' : 'TẠO SẢN PHẨM' }}</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import api from '../../../services/axios';
import { Search, Plus, Edit, Delete, Picture } from '@element-plus/icons-vue';
import Swal from 'sweetalert2';
import { ElMessage, ElMessageBox } from 'element-plus';

const products = ref([]);
const categories = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const dialogVisible = ref(false);
const isEditMode = ref(false);
const submitting = ref(false);
const productFormRef = ref(null);

const productForm = ref({
  name: '',
  sku: '',
  categoryId: null,
  categoryIds: [],
  price: 0,
  salePrice: null,
  stockQuantity: 0,
  minStockLevel: 5,
  description: '',
  materialAndCare: '',
  sizeGuide: '',
  brand: '',
  isActive: true,
  isFeatured: false,
  isNew: false,
  imageUrls: [''],
  variants: []
});

const attributeOptions = ref({
  size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Gray'],
  material: ['Cotton', 'Polyester', 'Silk', 'Wool']
});

const newSizeInput = ref('');
const newColorInput = ref({ name: '', hex: '#409EFF' });

const selectedAttributes = ref({
  size: [],
  color: [],
  material: []
});

const hierarchicalCategories = computed(() => {
  const parents = categories.value.filter(c => !c.parentId);
  const result = [];
  parents.forEach(parent => {
    result.push(parent);
    const children = categories.value.filter(c => c.parentId === parent.id);
    result.push(...children);
  });
  return result;
});

// Auto-select parent when child is selected
watch(() => productForm.value.categoryIds, (newVal, oldVal) => {
  if (newVal.length > oldVal.length) {
    // A new category was added
    const addedId = newVal.find(id => !oldVal.includes(id));
    const addedCat = categories.value.find(c => c.id === addedId);
    if (addedCat && addedCat.parentId) {
      if (!newVal.includes(addedCat.parentId)) {
        productForm.value.categoryIds.push(addedCat.parentId);
      }
    }
  }
}, { deep: true });

// Sync attribute options with actually used colors/sizes in the database? 
// For now, let's keep it simple and allow adding to the local list.

const customColorMap = ref({
  'Black': '#000000', 'White': '#FFFFFF', 'Red': '#FF0000', 'Blue': '#0000FF',
  'Green': '#00FF00', 'Yellow': '#FFFF00', 'Purple': '#800080', 'Pink': '#FFC0CB',
  'Orange': '#FFA500', 'Gray': '#808080'
});

const addNewSize = () => {
  const val = newSizeInput.value.trim();
  if (!val) return;
  if (!attributeOptions.value.size.includes(val)) {
    attributeOptions.value.size.push(val);
    selectedAttributes.value.size.push(val); // Auto-select
  }
  newSizeInput.value = '';
};

const addNewColor = () => {
  const name = newColorInput.value.name.trim();
  const hex = newColorInput.value.hex;
  if (!name) return;
  if (!attributeOptions.value.color.includes(name)) {
    attributeOptions.value.color.push(name);
    selectedAttributes.value.color.push(name); // Auto-select
    customColorMap.value[name] = hex; // Store the hex for visualization
  }
  newColorInput.value.name = '';
};

const getColorHex = (name) => {
  return customColorMap.value[name] || null;
};

const formRules = {
  name: [{ required: true, message: 'Nhập tên sản phẩm', trigger: 'blur' }],
  sku: [{ required: true, message: 'Nhập mã SKU', trigger: 'blur' }],
  categoryIds: [{ type: 'array', required: true, message: 'Chọn ít nhất một danh mục', trigger: 'change' }],
  price: [{ required: true, message: 'Nhập giá bán', trigger: 'blur' }]
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const getCategoryName = (id) => {
  const cat = categories.value.find(c => c.id === id);
  return cat ? cat.name : 'Unknown';
};

const getProductStatus = (product) => {
  if (!product.isActive) return { type: 'danger', text: 'NGƯNG HOẠT ĐỘNG', icon: 'bi bi-pause-circle' };
  if (product.stockQuantity <= 0) return { type: 'warning', text: 'HẾT HÀNG', icon: 'bi bi-x-circle' };
  return { type: 'success', text: 'ĐANG BÁN', icon: 'bi bi-check-circle' };
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const response = await api.get('/admin/products', { params: { search: searchQuery.value } });
    products.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách sản phẩm');
  } finally {
    loading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const response = await api.get('/admin/categories');
    categories.value = response.data;
  } catch (error) {
    console.error('Error fetching categories');
  }
};

const handleSearch = () => fetchProducts();

const openAddDialog = () => {
  isEditMode.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (product) => {
  isEditMode.value = true;
  productForm.value = {
    ...product,
    price: parseFloat(product.price),
    salePrice: product.salePrice ? parseFloat(product.salePrice) : null,
    categoryIds: product.categoryIds || (product.categoryId ? [product.categoryId] : []),
    imageUrls: product.images?.length > 0 ? product.images.map(img => img.imageUrl) : [product.imageUrl || ''],
    variants: product.variants || []
  };
  dialogVisible.value = true;
};

const resetForm = () => {
  productForm.value = {
    name: '', sku: '', categoryId: null, categoryIds: [], price: 0, salePrice: null,
    stockQuantity: 0, minStockLevel: 5, description: '', materialAndCare: '', sizeGuide: '', brand: '',
    isActive: true, isFeatured: false, isNew: false, imageUrls: [''], variants: []
  };
  selectedAttributes.value = { size: [], color: [], material: [] };
};

const addImageUrl = () => productForm.value.imageUrls.push('');
const removeImageUrl = (index) => productForm.value.imageUrls.splice(index, 1);

const generateVariants = () => {
  const newVariants = [];
  selectedAttributes.value.size.forEach(size => {
    selectedAttributes.value.color.forEach(color => {
      // Check if this size-color combination already exists
      const exists = productForm.value.variants.some(v => v.size === size && v.color === color);
      if (!exists) {
        newVariants.push({
          name: `${productForm.value.name} - ${size} - ${color}`,
          size: size,
          color: color,
          price: productForm.value.price,
          stockQuantity: 0,
          sku: `${productForm.value.sku}-${size.substring(0,2)}-${color.substring(0,2)}`.toUpperCase().replace(/\s+/g, '')
        });
      }
    });
  });
  productForm.value.variants = [...productForm.value.variants, ...newVariants];
};

const removeVariant = (index) => productForm.value.variants.splice(index, 1);

const handleSubmit = async () => {
  if (!productFormRef.value) return;
  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const payload = { ...productForm.value };
        if (isEditMode.value) {
          await api.put(`/admin/products/${payload.id}`, payload);
          ElMessage.success('Cập nhật thành công');
        } else {
          await api.post('/admin/products', payload);
          ElMessage.success('Thêm mới thành công');
        }
        dialogVisible.value = false;
        fetchProducts();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        submitting.value = false;
      }
    }
  });
};

const handleDelete = (product) => {
  ElMessageBox.confirm(`Xác nhận xóa sản phẩm ${product.name}?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'XÓA NGAY',
    cancelButtonText: 'HỦY',
    confirmButtonClass: 'lux-danger-btn'
  }).then(async () => {
    try {
      await api.delete(`/admin/products/${product.id}`);
      ElMessage.success('Đã xóa sản phẩm');
      fetchProducts();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Không thể xóa sản phẩm');
    }
  }).catch(() => {});
};

onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>

<style scoped>
.admin-products-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.title-icon-lux {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(40, 167, 69, 0.1); }
.text-accent { color: #28a745; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-action-btn {
  background: #1a1a1a !important;
  border: none !important;
  border-radius: 12px !important;
  padding: 1rem 2rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.lux-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
  background: #333 !important;
}

.lux-data-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.05);
}

.search-input-lux {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 1.25rem;
  color: #adb5bd;
}

.lux-input-field {
  width: 100%;
  padding: 0.9rem 1rem 0.9rem 3rem;
  border: 1px solid #eee;
  border-radius: 15px;
  background: #f8f9fa;
  font-size: 0.95rem;
  transition: all 0.3s;
}

.lux-input-field:focus {
  outline: none;
  background: white;
  border-color: #1a1a1a;
  box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
}

.stat-pill-lux {
  display: flex;
  flex-direction: column;
  padding: 0.6rem 1.25rem;
  border-radius: 12px;
  min-width: 120px;
}

.stat-pill-lux.info { background: #f0f4ff; color: #0052cc; }
.stat-pill-lux.success { background: #e6fffa; color: #00875a; }
.stat-pill-lux.danger { background: #fff0f0; color: #de350b; }

.stat-pill-lux .label { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.05em; opacity: 0.7; }
.stat-pill-lux .value { font-size: 1.1rem; font-weight: 800; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important;
  color: #1a1a1a !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  font-size: 0.75rem !important;
  letter-spacing: 0.05em !important;
  padding: 1.25rem 0 !important;
}

.product-img-wrap-lux {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  border: 1px solid #eee;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sku-tag-lux {
  font-family: 'JetBrains Mono', monospace;
  background: #f1f3f5;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  color: #495057;
  display: inline-block;
}

.category-tag-lux {
  background: #1a1a1a;
  color: white;
  padding: 0.3rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.stock-progress-lux {
  width: 60px;
  height: 4px;
  background: #eee;
  border-radius: 2px;
  margin-top: 0.5rem;
  overflow: hidden;
}

.stock-progress-lux .progress-bar { height: 100%; transition: width 1s ease; }

.lux-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.025em;
}

.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.warning { background: rgba(255, 193, 7, 0.1); color: #ffc107; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.lux-icon-btn.primary { background: #f0f4ff; color: #0052cc; }
.lux-icon-btn.danger { background: #fff0f0; color: #de350b; }
.lux-icon-btn:hover { transform: translateY(-2px); filter: brightness(0.9); }

/* Dialog Styles */
.lux-premium-dialog :deep(.el-dialog) {
  border-radius: 24px !important;
  overflow: hidden;
  box-shadow: 0 30px 60px rgba(0,0,0,0.2) !important;
}

.lux-premium-dialog :deep(.el-dialog__header) {
  padding: 1.5rem 2rem !important;
  margin: 0 !important;
  border-bottom: 1px solid #eee;
}

.lux-premium-dialog :deep(.el-dialog__title) {
  font-weight: 800 !important;
  letter-spacing: 0.05em !important;
  font-size: 1.1rem !important;
}

.form-section-lux {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 18px;
  border: 1px solid #eee;
}

.main-img-preview-lux {
  aspect-ratio: 1;
  background: white;
  border-radius: 15px;
  border: 1px solid #eee;
  padding: 10px;
  position: relative;
}

.main-img-preview-lux img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 10px;
}

.preview-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: #1a1a1a;
  color: white;
  font-size: 0.6rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 4px;
}

.lux-primary-btn {
  background: #1a1a1a;
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 12px;
  font-weight: 800;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-primary-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 15px rgba(0,0,0,0.2); }
.lux-primary-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.lux-secondary-btn {
  background: white;
  color: #1a1a1a;
  border: 1px solid #eee;
  padding: 0.8rem 2rem;
  border-radius: 12px;
  font-weight: 800;
  transition: all 0.3s;
}

.lux-secondary-btn:hover { background: #f8f9fa; border-color: #adb5bd; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }

.color-dot-mini {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1);
  display: inline-block;
}

.lux-check-group :deep(.el-checkbox-button__inner) {
  padding: 8px 15px !important;
  border-radius: 8px !important;
  margin-right: 8px !important;
  margin-bottom: 8px !important;
  border: 1px solid #eee !important;
  box-shadow: none !important;
}

.lux-check-group :deep(.el-checkbox-button.is-checked .el-checkbox-button__inner) {
  background: #1a1a1a !important;
  border-color: #1a1a1a !important;
  color: white !important;
}

.lux-variant-table { border-radius: 12px; overflow: hidden; }
</style>
