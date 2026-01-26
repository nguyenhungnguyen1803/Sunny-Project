<template>
  <div class="admin-products container-fluid py-4">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="mb-0 fw-bold text-dark">Quản lý sản phẩm</h3>
      <el-button type="primary" @click="openAddDialog" :icon="Plus" class="rounded-pill">
        + Thêm sản phẩm
      </el-button>
    </div>

    <!-- Search Bar -->
    <div class="mb-4">
      <el-input
        v-model="searchQuery"
        placeholder="Tìm kiếm sản phẩm..."
        :prefix-icon="Search"
        clearable
        class="rounded-pill"
        style="max-width: 400px"
        @input="handleSearch"
      />
    </div>

    <!-- Products Table -->
    <el-card shadow="hover" class="border-0 shadow-sm">
      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        :empty-text="'Không tìm thấy sản phẩm nào'"
      >
        <el-table-column label="HÌNH ẢNH" width="100" align="center">
          <template #default="scope">
            <el-avatar
              :size="60"
              shape="square"
              :src="scope.row.imageUrl"
              :icon="Picture"
              class="border"
            />
          </template>
        </el-table-column>

        <el-table-column label="TÊN SẢN PHẨM" min-width="250">
          <template #default="scope">
            <div class="fw-bold text-dark">{{ scope.row.name }}</div>
            <div class="text-secondary small mt-1">SKU: {{ scope.row.sku }}</div>
          </template>
        </el-table-column>

        <el-table-column label="GIÁ" width="150" align="right">
          <template #default="scope">
            <div class="fw-bold text-dark">
              {{ formatPrice(scope.row.price) }}
            </div>
            <div v-if="scope.row.salePrice" class="text-danger small">
              Giảm: {{ formatPrice(scope.row.salePrice) }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="TỒN KHO" width="120" align="center">
          <template #default="scope">
            <span class="fw-semibold">{{ scope.row.stockQuantity || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column label="TRẠNG THÁI" width="140" align="center">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === 'In Stock' ? 'success' : 'danger'"
              effect="dark"
              class="rounded-pill"
            >
              {{ scope.row.status === 'In Stock' ? 'Còn hàng' : 'Hết hàng' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="THAO TÁC" width="150" align="center" fixed="right">
          <template #default="scope">
            <div class="d-flex gap-2 justify-content-center">
              <el-button
                type="primary"
                :icon="Edit"
                circle
                size="small"
                @click="openEditDialog(scope.row)"
                title="Edit"
              />
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="handleDelete(scope.row)"
                title="Delete"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Add/Edit Product Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="productForm"
        :rules="formRules"
        ref="productFormRef"
        label-width="140px"
        label-position="left"
      >
        <el-form-item label="Tên sản phẩm" prop="name">
          <el-input v-model="productForm.name" placeholder="Nhập tên sản phẩm" />
        </el-form-item>

        <el-form-item label="SKU" prop="sku">
          <el-input v-model="productForm.sku" placeholder="Nhập mã SKU" />
        </el-form-item>

        <el-form-item label="Danh mục" prop="categoryId">
          <el-select
            v-model="productForm.categoryId"
            placeholder="Chọn danh mục"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Giá bán" prop="price">
          <el-input-number
            v-model="productForm.price"
            :min="0"
            :precision="2"
            :step="1000"
            style="width: 100%"
            placeholder="Nhập giá bán"
          />
        </el-form-item>

        <el-form-item label="Giá khuyến mãi">
          <el-input-number
            v-model="productForm.salePrice"
            :min="0"
            :precision="2"
            :step="1000"
            style="width: 100%"
            placeholder="Nhập giá khuyến mãi (tùy chọn)"
          />
        </el-form-item>

        <el-form-item label="Số lượng tồn kho" prop="stockQuantity">
          <el-input-number
            v-model="productForm.stockQuantity"
            :min="0"
            style="width: 100%"
            placeholder="Nhập số lượng tồn kho"
          />
        </el-form-item>

        <el-form-item label="Tồn kho tối thiểu">
          <el-input-number
            v-model="productForm.minStockLevel"
            :min="0"
            style="width: 100%"
            placeholder="Mức báo động hết hàng (Mặc định 5)"
          />
        </el-form-item>



        <el-form-item label="URL hình ảnh">
          <el-input
            v-model="productForm.imageUrl"
            placeholder="Nhập URL hình ảnh"
          />
        </el-form-item>

        <el-form-item label="Mô tả">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="3"
            placeholder="Nhập mô tả sản phẩm"
          />
        </el-form-item>

        <el-form-item label="Mô tả ngắn">
          <el-input
            v-model="productForm.shortDescription"
            type="textarea"
            :rows="2"
            placeholder="Nhập mô tả ngắn"
          />
        </el-form-item>

        <!-- Product Attributes & Variants Section -->
        <div class="border-top pt-3 mt-3 mb-3">
          <h6 class="mb-3 text-dark fw-bold">Thuộc tính & Biến thể sản phẩm</h6>
          
          <!-- Attribute Selection -->
          <el-form-item label="Kích thước">
            <el-checkbox-group v-model="selectedAttributes.size" size="small">
              <el-checkbox-button v-for="size in attributeOptions.size" :key="size" :label="size">
                {{ size }}
              </el-checkbox-button>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item label="Màu sắc">
            <el-checkbox-group v-model="selectedAttributes.color" size="small">
              <el-checkbox-button v-for="color in attributeOptions.color" :key="color" :label="color">
                <span :style="{ color: color.toLowerCase() }">{{ color }}</span>
              </el-checkbox-button>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item label="Chất liệu">
            <el-checkbox-group v-model="selectedAttributes.material" size="small">
              <el-checkbox-button v-for="material in attributeOptions.material" :key="material" :label="material">
                {{ material }}
              </el-checkbox-button>
            </el-checkbox-group>
          </el-form-item>

          <div class="d-flex justify-content-end mb-3">
            <el-button type="primary" plain size="small" @click="generateVariants">
              + Tạo biến thể (Generate Variants)
            </el-button>
          </div>

          <!-- Variants Table -->
          <el-table 
            v-if="productForm.variants.length > 0"
            :data="productForm.variants" 
            size="small" 
            border 
            class="mb-3"
            max-height="300"
          >
            <el-table-column prop="image" label="Ảnh" width="60" align="center">
               <template #default>
                  <el-icon><Picture /></el-icon>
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
            <el-table-column width="50" align="center">
              <template #default="scope">
                <el-button 
                  type="danger" 
                  link 
                  :icon="Delete" 
                  @click="removeVariant(scope.$index)" 
                />
              </template>
            </el-table-column>
          </el-table>
        </div>

        <el-form-item label="Thương hiệu">
          <el-input v-model="productForm.brand" placeholder="Nhập tên thương hiệu" />
        </el-form-item>

        <el-form-item label="Trạng thái">
          <el-switch
            v-model="productForm.isActive"
            active-text="Kích hoạt"
            inactive-text="Vô hiệu"
          />
        </el-form-item>

        <el-form-item label="Sản phẩm nổi bật">
          <el-switch v-model="productForm.isFeatured" />
        </el-form-item>

        <el-form-item label="Sản phẩm mới">
          <el-switch v-model="productForm.isNew" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">Hủy</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEditMode ? 'Cập nhật' : 'Tạo mới' }}
          </el-button>
        </span>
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

:deep(.el-table) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-card__body) {
  padding: 0;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #495057;
}

:deep(.el-dialog__header) {
  padding: 20px 20px 10px;
  border-bottom: 1px solid #e9ecef;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
