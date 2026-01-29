<template>
  <div class="admin-products">
    <!-- Page Header Card -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h2 class="mb-1 fw-bold text-dark">
              <i class="bi bi-box-seam me-2 text-primary"></i>
              Quản lý sản phẩm
            </h2>
            <p class="text-muted mb-0 small">Quản lý và theo dõi tất cả sản phẩm trong hệ thống</p>
          </div>
          <el-button type="primary" @click="openAddDialog" size="large" class="rounded-pill px-4 add-product-btn">
            <i class="bi bi-plus-circle-fill me-2"></i>
            Thêm sản phẩm mới
          </el-button>
        </div>
      </div>
    </div>

    <!-- Search and Filter Card -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-6 col-lg-4">
            <label class="form-label fw-semibold text-dark mb-2">
              <i class="bi bi-search me-2"></i>Tìm kiếm sản phẩm
            </label>
            <el-input
              v-model="searchQuery"
              placeholder="Nhập tên, SKU hoặc mô tả..."
              :prefix-icon="Search"
              clearable
              size="large"
              class="rounded-pill"
              @input="handleSearch"
            />
          </div>
          <div class="col-md-6 col-lg-4">
            <div class="d-flex align-items-center h-100">
              <div class="badge bg-light text-dark px-3 py-2 rounded-pill">
                <i class="bi bi-list-ul me-2"></i>
                Tổng số: <strong>{{ products.length }}</strong> sản phẩm
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Products Table Card -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-bottom py-3">
        <h5 class="mb-0 fw-bold text-dark">
          <i class="bi bi-table me-2"></i>
          Danh sách sản phẩm
        </h5>
      </div>
      <div class="card-body p-0">
        <el-table
          :data="products"
          v-loading="loading"
          stripe
          style="width: 100%"
          :empty-text="'Không tìm thấy sản phẩm nào'"
          class="products-table"
        >
          <el-table-column label="HÌNH ẢNH" width="100" align="center">
            <template #default="scope">
              <div class="product-image-wrapper">
                <el-avatar
                  :size="70"
                  shape="square"
                  :src="scope.row.imageUrl"
                  :icon="Picture"
                  class="border shadow-sm"
                />
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TÊN SẢN PHẨM" min-width="250">
            <template #default="scope">
              <div class="product-info">
                <div class="fw-bold text-dark mb-1">{{ scope.row.name }}</div>
                <div class="text-secondary small">
                  <i class="bi bi-upc-scan me-1"></i>
                  SKU: <span class="fw-semibold">{{ scope.row.sku }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ" width="150" align="right">
            <template #default="scope">
              <div class="price-info">
                <div class="fw-bold text-dark fs-6">
                  {{ formatPrice(scope.row.price) }}
                </div>
                <div v-if="scope.row.salePrice" class="text-danger small mt-1">
                  <i class="bi bi-tag-fill me-1"></i>
                  Giảm: {{ formatPrice(scope.row.salePrice) }}
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TỒN KHO" width="120" align="center">
            <template #default="scope">
              <span class="badge bg-info-subtle text-info-emphasis px-3 py-2 rounded-pill fw-semibold">
                <i class="bi bi-box-seam me-1"></i>
                {{ scope.row.stockQuantity || 0 }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="160" align="center">
            <template #default="scope">
              <el-tag
                :type="getProductStatus(scope.row).type"
                effect="dark"
                class="rounded-pill px-3"
              >
                <i :class="getProductStatus(scope.row).icon + ' me-1'"></i>
                {{ getProductStatus(scope.row).text }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="THAO TÁC" width="130" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-button
                  type="primary"
                  :icon="Edit"
                  circle
                  size="small"
                  @click="openEditDialog(scope.row)"
                  title="Chỉnh sửa"
                  class="action-btn"
                />
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="handleDelete(scope.row)"
                  title="Xóa"
                  class="action-btn"
                />
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Add/Edit Product Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'"
      width="800px"
      :close-on-click-modal="false"
      class="product-dialog"
    >
      <div class="dialog-header-icon mb-3 text-center">
        <div class="icon-wrapper bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-2" style="width: 60px; height: 60px;">
          <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-plus-circle text-primary'" style="font-size: 28px;"></i>
        </div>
      </div>
      <el-form
        :model="productForm"
        :rules="formRules"
        ref="productFormRef"
        label-width="160px"
        label-position="left"
        class="product-form"
      >
        <!-- Basic Information Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-primary fw-bold mb-3">
            <i class="bi bi-info-circle me-2"></i>
            Thông tin cơ bản
          </h6>
          <div class="row g-3">
            <div class="col-12">
              <el-form-item label="Tên sản phẩm" prop="name">
                <el-input 
                  v-model="productForm.name" 
                  placeholder="Nhập tên sản phẩm"
                  size="large"
                  clearable
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="SKU" prop="sku">
                <el-input 
                  v-model="productForm.sku" 
                  placeholder="Nhập mã SKU"
                  size="large"
                  clearable
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Danh mục" prop="categoryId">
                <el-select
                  v-model="productForm.categoryId"
                  placeholder="Chọn danh mục"
                  style="width: 100%"
                  filterable
                  size="large"
                >
                  <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Pricing Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-success fw-bold mb-3">
            <i class="bi bi-currency-dollar me-2"></i>
            Giá cả
          </h6>
          <div class="row g-3">
            <div class="col-md-6">
              <el-form-item label="Giá bán" prop="price">
                <el-input-number
                  v-model="productForm.price"
                  :min="0"
                  :precision="2"
                  :step="1000"
                  style="width: 100%"
                  placeholder="Nhập giá bán"
                  size="large"
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Giá khuyến mãi">
                <el-input-number
                  v-model="productForm.salePrice"
                  :min="0"
                  :precision="2"
                  :step="1000"
                  style="width: 100%"
                  placeholder="Nhập giá khuyến mãi (tùy chọn)"
                  size="large"
                />
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Inventory Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-warning fw-bold mb-3">
            <i class="bi bi-box-seam me-2"></i>
            Tồn kho
          </h6>
          <div class="row g-3">
            <div class="col-md-6">
              <el-form-item label="Số lượng tồn kho" prop="stockQuantity">
                <el-input-number
                  v-model="productForm.stockQuantity"
                  :min="0"
                  style="width: 100%"
                  placeholder="Nhập số lượng tồn kho"
                  size="large"
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Tồn kho tối thiểu">
                <el-input-number
                  v-model="productForm.minStockLevel"
                  :min="0"
                  style="width: 100%"
                  placeholder="Mức báo động hết hàng (Mặc định 5)"
                  size="large"
                />
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Media Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-info fw-bold mb-3">
            <i class="bi bi-image me-2"></i>
            Hình ảnh & Mô tả
          </h6>
          <div class="row g-3">
            <div class="col-12">
              <el-form-item label="URL hình ảnh">
                <el-input
                  v-model="productForm.imageUrl"
                  placeholder="Nhập URL hình ảnh"
                  size="large"
                  clearable
                >
                  <template #prefix>
                    <i class="bi bi-link-45deg"></i>
                  </template>
                </el-input>
              </el-form-item>
            </div>
            <div class="col-12">
              <el-form-item label="Mô tả ngắn">
                <el-input
                  v-model="productForm.shortDescription"
                  type="textarea"
                  :rows="2"
                  placeholder="Nhập mô tả ngắn"
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
            </div>
            <div class="col-12">
              <el-form-item label="Mô tả chi tiết">
                <el-input
                  v-model="productForm.description"
                  type="textarea"
                  :rows="4"
                  placeholder="Nhập mô tả sản phẩm chi tiết"
                  maxlength="1000"
                  show-word-limit
                />
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Product Attributes & Variants Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-purple fw-bold mb-3">
            <i class="bi bi-tags me-2"></i>
            Thuộc tính & Biến thể sản phẩm
          </h6>
          
          <div class="card bg-light border-0 mb-3">
            <div class="card-body">
              <!-- Attribute Selection -->
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label fw-semibold mb-2">
                    <i class="bi bi-rulers me-2"></i>Kích thước
                  </label>
                  <el-checkbox-group v-model="selectedAttributes.size" size="small" class="d-flex flex-wrap gap-2">
                    <el-checkbox-button v-for="size in attributeOptions.size" :key="size" :label="size" class="rounded-pill">
                      {{ size }}
                    </el-checkbox-button>
                  </el-checkbox-group>
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold mb-2">
                    <i class="bi bi-palette me-2"></i>Màu sắc
                  </label>
                  <el-checkbox-group v-model="selectedAttributes.color" size="small" class="d-flex flex-wrap gap-2">
                    <el-checkbox-button v-for="color in attributeOptions.color" :key="color" :label="color" class="rounded-pill">
                      <span :style="{ color: color.toLowerCase() }">{{ color }}</span>
                    </el-checkbox-button>
                  </el-checkbox-group>
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold mb-2">
                    <i class="bi bi-grid-3x3 me-2"></i>Chất liệu
                  </label>
                  <el-checkbox-group v-model="selectedAttributes.material" size="small" class="d-flex flex-wrap gap-2">
                    <el-checkbox-button v-for="material in attributeOptions.material" :key="material" :label="material" class="rounded-pill">
                      {{ material }}
                    </el-checkbox-button>
                  </el-checkbox-group>
                </div>
              </div>

              <div class="d-flex justify-content-end mt-3">
                <el-button type="primary" plain size="large" @click="generateVariants" class="rounded-pill">
                  <i class="bi bi-magic me-2"></i>
                  Tạo biến thể tự động
                </el-button>
              </div>
            </div>
          </div>

          <!-- Variants Table -->
          <div v-if="productForm.variants.length > 0" class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h6 class="mb-0 fw-bold">
                <i class="bi bi-list-ul me-2"></i>
                Danh sách biến thể ({{ productForm.variants.length }})
              </h6>
            </div>
            <div class="card-body p-0">
              <el-table 
                :data="productForm.variants" 
                size="small" 
                border 
                max-height="300"
                stripe
              >
                <el-table-column prop="image" label="Ảnh" width="60" align="center">
                   <template #default>
                      <el-icon class="text-muted"><Picture /></el-icon>
                   </template>
                </el-table-column>
                <el-table-column prop="name" label="Tên biến thể" min-width="160" show-overflow-tooltip />
                <el-table-column prop="sku" label="SKU" width="140" show-overflow-tooltip />
                <el-table-column label="Giá bán" width="130">
                  <template #default="scope">
                    <el-input-number 
                      v-model="scope.row.price" 
                      :min="0" 
                      :step="1000" 
                      size="small" 
                      style="width: 100%" 
                      :controls="false"
                    />
                  </template>
                </el-table-column>
                <el-table-column label="Tồn kho" width="100">
                  <template #default="scope">
                    <el-input-number 
                      v-model="scope.row.stockQuantity" 
                      :min="0" 
                      size="small" 
                      style="width: 100%" 
                      :controls="false"
                    />
                  </template>
                </el-table-column>
                <el-table-column width="60" align="center">
                  <template #default="scope">
                    <el-button 
                      type="danger" 
                      link 
                      :icon="Delete" 
                      @click="removeVariant(scope.$index)"
                      title="Xóa biến thể"
                    />
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>

        <!-- Additional Settings Section -->
        <div class="form-section mb-4">
          <h6 class="section-title text-secondary fw-bold mb-3">
            <i class="bi bi-gear me-2"></i>
            Cài đặt bổ sung
          </h6>
          <div class="row g-3">
            <div class="col-12">
              <el-form-item label="Thương hiệu">
                <el-input 
                  v-model="productForm.brand" 
                  placeholder="Nhập tên thương hiệu"
                  size="large"
                  clearable
                />
              </el-form-item>
            </div>
            <div class="col-md-4">
              <div class="switch-setting-item">
                <label class="form-label fw-semibold mb-2 d-block">
                  <i class="bi bi-toggle-on me-2"></i>Trạng thái
                </label>
                <div class="d-flex align-items-center">
                  <el-switch
                    v-model="productForm.isActive"
                    active-text="Kích hoạt"
                    inactive-text="Vô hiệu"
                    size="large"
                  />
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="switch-setting-item">
                <label class="form-label fw-semibold mb-2 d-block">
                  <i class="bi bi-star me-2"></i>Sản phẩm nổi bật
                </label>
                <div class="d-flex align-items-center flex-wrap">
                  <el-switch 
                    v-model="productForm.isFeatured"
                    size="large"
                  />
                  <span class="ms-2 text-muted small">Hiển thị ở trang chủ</span>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="switch-setting-item">
                <label class="form-label fw-semibold mb-2 d-block">
                  <i class="bi bi-badge-ad me-2"></i>Sản phẩm mới
                </label>
                <div class="d-flex align-items-center flex-wrap">
                  <el-switch 
                    v-model="productForm.isNew"
                    size="large"
                  />
                  <span class="ms-2 text-muted small">Đánh dấu mới</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer d-flex justify-content-end gap-2">
          <el-button @click="dialogVisible = false" size="large" class="rounded-pill px-4">
            <i class="bi bi-x-circle me-2"></i>
            Hủy
          </el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting" size="large" class="rounded-pill px-4">
            <i :class="isEditMode ? 'bi bi-check-circle me-2' : 'bi bi-plus-circle me-2'"></i>
            {{ isEditMode ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm mới' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { Search, Plus, Edit, Delete, Picture } from '@element-plus/icons-vue';
import Swal from 'sweetalert2';
import { ElMessage } from 'element-plus';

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
  price: null,
  salePrice: null,
  stockQuantity: 0,
  minStockLevel: 5,
  weight: null,
  dimensions: '',
  imageUrl: '',
  description: '',
  shortDescription: '',
  brand: '',
  isActive: true,
  isFeatured: false,
  isNew: false,
  variants: []
});

const attributeOptions = {
  size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Gray'],
  material: ['Cotton', 'Polyester', 'Silk', 'Wool', 'Leather', 'Denim', 'Linen', 'Spandex']
};

const selectedAttributes = ref({
  size: [],
  color: [],
  material: []
});

const formRules = {
  name: [
    { required: true, message: 'Vui lòng nhập tên sản phẩm', trigger: 'blur' }
  ],
  sku: [
    { required: true, message: 'Vui lòng nhập mã SKU', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: 'Vui lòng chọn danh mục', trigger: 'change' }
  ],
  price: [
    { required: true, message: 'Vui lòng nhập giá bán', trigger: 'blur' },
    { type: 'number', min: 0, message: 'Giá bán phải lớn hơn 0', trigger: 'blur' }
  ],
  stockQuantity: [
    { required: true, message: 'Vui lòng nhập số lượng tồn kho', trigger: 'blur' },
    { type: 'number', min: 0, message: 'Số lượng tồn kho phải >= 0', trigger: 'blur' }
  ]
};

const formatPrice = (price) => {
  if (!price) return '0';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
};

const getProductStatus = (product) => {
  // Nếu sản phẩm bị vô hiệu hóa (isActive = false), hiển thị "Ngưng hoạt động"
  if (product.isActive === false) {
    return {
      type: 'warning',
      text: 'Ngưng hoạt động',
      icon: 'bi bi-pause-circle'
    };
  }
  
  // Nếu sản phẩm đang active nhưng hết hàng
  if (!product.stockQuantity || product.stockQuantity === 0) {
    return {
      type: 'danger',
      text: 'Hết hàng',
      icon: 'bi bi-x-circle'
    };
  }
  
  // Sản phẩm đang active và còn hàng
  return {
    type: 'success',
    text: 'Hoạt động',
    icon: 'bi bi-check-circle'
  };
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const params = searchQuery.value ? { search: searchQuery.value } : {};
    const response = await axios.get('http://localhost:8080/api/admin/products', { 
      params,
      withCredentials: true 
    });
    products.value = response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    if (error.response?.status === 403) {
      ElMessage.error('Bạn không có quyền truy cập trang này');
    } else {
      ElMessage.error('Không thể tải danh sách sản phẩm');
    }
  } finally {
    loading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const response = await axios.get('http://localhost:8080/api/categories', {
      withCredentials: true
    });
    categories.value = response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
  }
};

const handleSearch = () => {
  fetchProducts();
};

const openAddDialog = () => {
  isEditMode.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (product) => {
  isEditMode.value = true;
  productForm.value = {
    id: product.id,
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId || null,
    price: product.price ? parseFloat(product.price) : null,
    salePrice: product.salePrice ? parseFloat(product.salePrice) : null,
    stockQuantity: product.stockQuantity || 0,
    minStockLevel: product.minStockLevel || 5,
    weight: product.weight ? parseFloat(product.weight) : null,
    dimensions: product.dimensions || '',
    imageUrl: product.imageUrl || '',
    description: product.description || '',
    shortDescription: product.shortDescription || '',
    brand: product.brand || '',
    isActive: product.isActive !== undefined ? product.isActive : true,
    isFeatured: product.isFeatured !== undefined ? product.isFeatured : false,
    isNew: product.isNew !== undefined ? product.isNew : false,
    variants: product.variants || []
  };
  
  // Reset selected attributes when editing (optional, or try to infer from variants?)
  selectedAttributes.value = { size: [], color: [], material: [] };
  
  dialogVisible.value = true;
};

const resetForm = () => {
  productForm.value = {
    name: '',
    sku: '',
    categoryId: null,
    price: null,
    salePrice: null,
    stockQuantity: 0,
    minStockLevel: 5,
    weight: null,
    dimensions: '',
    imageUrl: '',
    description: '',
    shortDescription: '',
    brand: '',
    isActive: true,
    isFeatured: false,
    isFeatured: false,
    isNew: false,
    variants: []
  };
  selectedAttributes.value = { size: [], color: [], material: [] };
  if (productFormRef.value) {
    productFormRef.value.clearValidate();
  }
};

const handleSubmit = async () => {
  if (!productFormRef.value) return;
  
  await productFormRef.value.validate((valid) => {
    if (valid) {
      submitProduct();
    } else {
      ElMessage.warning('Vui lòng điền đầy đủ các trường bắt buộc');
    }
  });
};

const submitProduct = async () => {
  submitting.value = true;
  try {
    const payload = { ...productForm.value };
    // Remove id from payload for create/update
    if (isEditMode.value) {
      delete payload.id;
      await axios.put(
        `http://localhost:8080/api/admin/products/${productForm.value.id}`,
        payload,
        { withCredentials: true }
      );
      ElMessage.success('Cập nhật sản phẩm thành công');
    } else {
      await axios.post('http://localhost:8080/api/admin/products', payload, {
        withCredentials: true
      });
      ElMessage.success('Tạo sản phẩm mới thành công');
    }
    dialogVisible.value = false;
    fetchProducts();
  } catch (error) {
    console.error('Error saving product:', error);
    let errorMsg = 'Không thể lưu sản phẩm';
    if (error.response?.data?.message) {
      errorMsg = error.response.data.message;
    } else if (error.response?.status === 403) {
      errorMsg = 'Bạn không có quyền thực hiện thao tác này';
    }
    ElMessage.error(errorMsg);
  } finally {
    submitting.value = false;
  }
};

const generateVariants = () => {
  const sizes = selectedAttributes.value.size.length > 0 ? selectedAttributes.value.size : [null];
  const colors = selectedAttributes.value.color.length > 0 ? selectedAttributes.value.color : [null];
  const materials = selectedAttributes.value.material.length > 0 ? selectedAttributes.value.material : [null];

  const newVariants = [];

  sizes.forEach(size => {
    colors.forEach(color => {
      materials.forEach(material => {
        if (!size && !color && !material) return;

        // Build name parts
        const parts = [];
        if (size) parts.push(size);
        if (color) parts.push(color);
        if (material) parts.push(material);

        const variantName = parts.join(' - ');
        const skuSuffix = parts.join('-').toUpperCase();
        
        // Check if variant already exists to preserve its data
        const existingVariant = productForm.value.variants.find(v => 
          v.size === size && v.color === color && v.material === material
        );

        if (existingVariant) {
          newVariants.push(existingVariant);
        } else {
          newVariants.push({
            name: `${productForm.value.name} - ${variantName}`,
            sku: `${productForm.value.sku}-${skuSuffix}`,
            price: productForm.value.price,
            salePrice: productForm.value.salePrice,
            stockQuantity: 0,
            size: size,
            color: color,
            material: material,
            isActive: true
          });
        }
      });
    });
  });
  
  productForm.value.variants = newVariants;
};

const removeVariant = (index) => {
  productForm.value.variants.splice(index, 1);
};

const handleDelete = (product) => {
  Swal.fire({
    title: 'Bạn chắc chắn?',
    text: `Bạn có muốn xóa sản phẩm "${product.name}"? Hành động này không thể hoàn tác.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Xóa',
    cancelButtonText: 'Hủy'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:8080/api/admin/products/${product.id}`, {
          withCredentials: true
        });
        ElMessage.success('Xóa sản phẩm thành công');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        let errorMsg = 'Không thể xóa sản phẩm';
        if (error.response?.status === 403) {
          errorMsg = 'Bạn không có quyền thực hiện thao tác này';
        }
        ElMessage.error(errorMsg);
      }
    }
  });
};


onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>

<style scoped>
.admin-products {
  min-height: 80vh;
}

/* Card Enhancements */
.card {
  transition: all 0.3s ease;
}

.card:hover {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}

.card-header {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

/* Add Product Button */
.add-product-btn {
  font-weight: 600;
  letter-spacing: 0.3px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.add-product-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
}

.add-product-btn:active {
  transform: translateY(0);
}

.add-product-btn i {
  font-size: 1.1rem;
  transition: transform 0.3s ease;
}

.add-product-btn:hover i {
  transform: rotate(90deg) scale(1.1);
}

/* Product Image */
.product-image-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.product-image-wrapper :deep(.el-avatar) {
  transition: transform 0.3s ease;
}

.product-image-wrapper :deep(.el-avatar):hover {
  transform: scale(1.1);
}

/* Product Info */
.product-info {
  padding: 0.25rem 0;
}

.price-info {
  text-align: right;
}

/* Action Buttons */
.action-btn {
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: scale(1.1);
}

/* Table Enhancements */
:deep(.products-table) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.products-table .el-table__header-wrapper th) {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #495057;
  padding: 16px 12px;
  border-bottom: 2px solid #dee2e6;
}

:deep(.products-table .el-table__body-wrapper td) {
  padding: 16px 12px;
  vertical-align: middle;
}

:deep(.products-table .el-table__row:hover) {
  background-color: #f8f9fa;
}

/* Fixed Column Spacing */
:deep(.products-table .el-table__fixed-right) {
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
}

:deep(.products-table .el-table__fixed-right-patch) {
  background-color: #fff;
}

/* Ensure status column is not overlapped */
:deep(.products-table .el-table__body-wrapper) {
  padding-right: 0;
}

:deep(.products-table .el-table__fixed-right-body-wrapper) {
  margin-left: 0;
}

/* Dialog Enhancements */
:deep(.product-dialog .el-dialog__header) {
  padding: 24px 24px 16px;
  border-bottom: 2px solid #e9ecef;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
}

:deep(.product-dialog .el-dialog__title) {
  font-weight: 700;
  font-size: 1.5rem;
  color: #212529;
}

:deep(.product-dialog .el-dialog__body) {
  padding: 24px;
  max-height: 70vh;
  overflow-y: auto;
}

.dialog-header-icon {
  margin-top: -10px;
}

.icon-wrapper {
  transition: transform 0.3s ease;
}

.icon-wrapper:hover {
  transform: rotate(5deg) scale(1.05);
}

/* Form Sections */
.form-section {
  padding: 1.5rem;
  background-color: #ffffff;
  border-radius: 12px;
  border: 1px solid #e9ecef;
  transition: all 0.3s ease;
}

.form-section:hover {
  border-color: #dee2e6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 1.1rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid currentColor;
  margin-bottom: 1rem !important;
}

.text-purple {
  color: #6f42c1;
}

/* Form Items */
:deep(.product-form .el-form-item__label) {
  font-weight: 600;
  color: #495057;
  font-size: 0.95rem;
}

:deep(.product-form .el-input__wrapper) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

:deep(.product-form .el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff;
}

:deep(.product-form .el-select .el-input__wrapper) {
  border-radius: 8px;
}

/* Checkbox Buttons */
:deep(.el-checkbox-button__inner) {
  border-radius: 20px !important;
  padding: 8px 16px;
  transition: all 0.3s ease;
}

:deep(.el-checkbox-button.is-checked .el-checkbox-button__inner) {
  background-color: #409eff;
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

/* Variants Table */
:deep(.el-table--border) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-table--border th) {
  background-color: #f8f9fa;
}

/* Switch Enhancements */
:deep(.el-switch) {
  height: 24px;
}

:deep(.el-switch__core) {
  border-radius: 12px;
}

/* Switch Setting Items */
.switch-setting-item {
  padding: 0.5rem 0;
}

.switch-setting-item .form-label {
  color: #495057;
  font-size: 0.95rem;
  margin-bottom: 0.75rem;
}

.switch-setting-item :deep(.el-switch) {
  flex-shrink: 0;
}

/* Badge Enhancements */
.badge {
  font-size: 0.875rem;
  padding: 0.5rem 0.75rem;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-products {
    padding: 1rem;
  }
  
  :deep(.product-dialog .el-dialog) {
    width: 95% !important;
    margin: 5vh auto;
  }
  
  :deep(.product-form .el-form-item__label) {
    width: 100% !important;
    text-align: left !important;
    margin-bottom: 0.5rem;
  }
  
  .form-section {
    padding: 1rem;
  }
}

/* Loading State */
:deep(.el-loading-mask) {
  border-radius: 8px;
}

/* Empty State */
:deep(.el-table__empty-block) {
  padding: 3rem 1rem;
}

:deep(.el-table__empty-text) {
  color: #6c757d;
  font-size: 1rem;
}

/* Scrollbar Styling */
:deep(.el-dialog__body)::-webkit-scrollbar {
  width: 8px;
}

:deep(.el-dialog__body)::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

:deep(.el-dialog__body)::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

:deep(.el-dialog__body)::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>
