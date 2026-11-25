<template>
  <div class="admin-categories-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-grid-3x3-gap-fill text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Danh Mục Sản Phẩm</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Phân Loại Sản Phẩm</p>
        </div>
        
        
        <div class="header-actions d-flex gap-3">
          <el-button type="success" @click="openAddParentDialog" class="lux-action-btn">
            <i class="bi bi-folder-plus me-2"></i>
            TẠO DANH MỤC CHA
          </el-button>
          <el-button type="primary" @click="openAddChildDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            TẠO DANH MỤC CON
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
                placeholder="Tìm danh mục theo tên..." 
                @input="handleSearch"
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-7">
            <div class="filter-pills d-flex gap-3 justify-content-md-end">
              <div class="stat-pill-lux info">
                <span class="label">TỔNG CỘNG</span>
                <span class="value">{{ categories.length }}</span>
              </div>
              <div class="stat-pill-lux success">
                <span class="label">ĐANG HOẠT ĐỘNG</span>
                <span class="value">{{ categories.filter(c => c.isActive !== false).length }}</span>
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
          :data="filteredCategories"
          v-loading="loading"
          style="width: 100%"
          :empty-text="'Không tìm thấy danh mục nào'"
          class="lux-premium-table"
        >
          <el-table-column label="ID" width="80" align="center">
            <template #default="scope">
              <span class="fw-800 text-main">{{ scope.row.id }}</span>
            </template>
          </el-table-column>

          <el-table-column label="TÊN DANH MỤC" min-width="300">
            <template #default="scope">
              <div class="category-cell-lux d-flex align-items-center gap-3 py-2">
                <div class="category-icon-wrap-lux" :class="{ 'child-category': scope.row.parentId }">
                  <i :class="scope.row.parentId ? 'bi bi-folder2' : 'bi bi-folder-fill'"></i>
                </div>
                <div class="category-meta-lux">
                  <div class="d-flex align-items-center gap-2">
                    <span v-if="scope.row.parentId" class="child-indicator">└─</span>
                    <h6 class="fw-800 text-main mb-0">{{ scope.row.name }}</h6>
                  </div>
                  <span v-if="scope.row.parentId" class="text-muted x-small">
                    Thuộc: {{ getParentName(scope.row.parentId) }}
                  </span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="HÌNH ẢNH" width="120" align="center">
            <template #default="scope">
              <div v-if="scope.row.imageUrl" class="category-image-preview">
                <img :src="scope.row.imageUrl" alt="category" />
              </div>
              <span v-else class="text-muted x-small">Chưa có</span>
            </template>
          </el-table-column>

          <el-table-column label="SLUG" width="200">
            <template #default="scope">
              <code class="slug-code">{{ scope.row.slug }}</code>
            </template>
          </el-table-column>

          <el-table-column label="MÔ TẢ" min-width="300">
            <template #default="scope">
              <span class="text-muted smaller">{{ scope.row.description || 'Chưa có mô tả' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="SỐ SẢN PHẨM" width="150" align="center">
            <template #default="scope">
              <div class="product-count-badge">
                <i class="bi bi-box-seam me-1"></i>
                <span class="fw-800">{{ scope.row.productCount || 0 }}</span>
              </div>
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

    <!-- Add/Edit Category Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'CẬP NHẬT DANH MỤC' : 'TẠO DANH MỤC MỚI'"
      width="600px"
      class="lux-premium-dialog"
      :show-close="true"
      destroy-on-close
    >
      <div class="dialog-scroll-area p-2">
        <el-form
          :model="categoryForm"
          :rules="formRules"
          ref="categoryFormRef"
          label-position="top"
          class="lux-form-grid"
        >
          <div class="form-section-lux mb-4">
            <div class="section-header-lux mb-3">
              <h6 class="fw-800 text-main mb-1">THÔNG TIN DANH MỤC</h6>
              <p class="text-muted x-small ls-wide">Tên và mô tả danh mục sản phẩm</p>
            </div>
            
            <el-form-item v-if="isChildCategory" label="Danh mục cha" prop="parentId" class="lux-form-item">
              <el-select v-model="categoryForm.parentId" placeholder="Chọn danh mục cha" style="width: 100%">
                <el-option
                  v-for="cat in parentCategories"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="Tên danh mục" prop="name" class="lux-form-item">
              <el-input v-model="categoryForm.name" @input="generateSlug" placeholder="Ví dụ: Áo sơ mi, Quần jeans..." />
            </el-form-item>

            <el-form-item label="Slug (URL)" prop="slug" class="lux-form-item">
              <el-input v-model="categoryForm.slug" placeholder="ao-so-mi, quan-jeans...">
                <template #prepend>/categories/</template>
              </el-input>
              <span class="x-small text-muted mt-1 d-block">Tự động tạo từ tên danh mục</span>
            </el-form-item>

            <el-form-item label="Hình ảnh (URL)" class="lux-form-item">
              <el-input v-model="categoryForm.imageUrl" placeholder="https://example.com/image.jpg" />
              <span class="x-small text-muted mt-1 d-block">URL hình ảnh đại diện cho danh mục</span>
            </el-form-item>

            <el-form-item label="Mô tả" class="lux-form-item">
              <el-input
                v-model="categoryForm.description"
                type="textarea"
                rows="4"
                placeholder="Viết mô tả cho danh mục này..."
              />
            </el-form-item>

            <el-form-item label="Trạng thái" class="lux-form-item">
              <div class="d-flex align-items-center gap-3">
                <el-switch v-model="categoryForm.isActive" active-color="#28a745" />
                <span class="smaller fw-600">{{ categoryForm.isActive ? 'Đang hoạt động' : 'Tạm ẩn' }}</span>
              </div>
            </el-form-item>

            <el-form-item v-if="!isChildCategory" label="Hiển thị trên trang chủ" class="lux-form-item">
              <div class="d-flex align-items-center gap-3">
                <el-switch v-model="categoryForm.showOnHomepage" active-color="#ffc107" />
                <span class="smaller fw-600">
                  {{ categoryForm.showOnHomepage ? 'Đang hiển thị ở phần Dòng Sản Phẩm' : 'Không hiển thị trên trang chủ' }}
                </span>
              </div>
            </el-form-item>
          </div>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="dialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="handleSubmit" :disabled="submitting">
            <span v-if="!submitting">{{ isEditMode ? 'CẬP NHẬT NGAY' : 'TẠO DANH MỤC' }}</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../../services/axios';
import { ElMessage, ElMessageBox } from 'element-plus';

const categories = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const dialogVisible = ref(false);
const isEditMode = ref(false);
const submitting = ref(false);
const categoryFormRef = ref(null);

const isChildCategory = ref(false);

const categoryForm = ref({
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  parentId: null,
  isActive: true,
  showOnHomepage: false
});

const formRules = {
  name: [{ required: true, message: 'Nhập tên danh mục', trigger: 'blur' }],
  slug: [{ required: true, message: 'Nhập slug', trigger: 'blur' }],
  parentId: [{ required: true, message: 'Chọn danh mục cha', trigger: 'change' }]
};

const parentCategories = computed(() => {
  return categories.value.filter(cat => !cat.parentId);
});

const filteredCategories = computed(() => {
  if (!searchQuery.value) return categories.value;
  const query = searchQuery.value.toLowerCase();
  return categories.value.filter(cat => 
    cat.name.toLowerCase().includes(query) ||
    (cat.description && cat.description.toLowerCase().includes(query))
  );
});

const getParentName = (parentId) => {
  const parent = categories.value.find(c => c.id === parentId);
  return parent ? parent.name : 'N/A';
};

const generateSlug = () => {
  if (!categoryForm.value.name) return;
  // Convert Vietnamese to ASCII and create slug
  let slug = categoryForm.value.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Remove multiple hyphens
  categoryForm.value.slug = slug;
};

const fetchCategories = async () => {
  loading.value = true;
  try {
    const response = await api.get('/admin/categories');
    categories.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách danh mục');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  // Search is handled by computed property
};

const openAddParentDialog = () => {
  isEditMode.value = false;
  isChildCategory.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openAddChildDialog = () => {
  isEditMode.value = false;
  isChildCategory.value = true;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (category) => {
  isEditMode.value = true;
  isChildCategory.value = !!category.parentId;
  categoryForm.value = {
    ...category
  };
  dialogVisible.value = true;
};

const resetForm = () => {
  categoryForm.value = {
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
    parentId: null,
    isActive: true,
    showOnHomepage: false
  };
};

const handleSubmit = async () => {
  if (!categoryFormRef.value) return;
  
  // Only validate parentId if creating/editing a child category
  const rulesToValidate = isChildCategory.value 
    ? formRules 
    : { name: formRules.name };
  
  await categoryFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const payload = { ...categoryForm.value };
        // Remove parentId if creating parent category
        if (!isChildCategory.value) {
          delete payload.parentId;
        }
        
        if (isEditMode.value) {
          await api.put(`/admin/categories/${payload.id}`, payload);
          ElMessage.success('Cập nhật thành công');
        } else {
          await api.post('/admin/categories', payload);
          ElMessage.success('Thêm mới thành công');
        }
        dialogVisible.value = false;
        fetchCategories();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        submitting.value = false;
      }
    }
  });
};

const handleDelete = (category) => {
  ElMessageBox.confirm(`Xác nhận xóa danh mục "${category.name}"?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'XÓA NGAY',
    cancelButtonText: 'HỦY',
    confirmButtonClass: 'lux-danger-btn'
  }).then(async () => {
    try {
      await api.delete(`/admin/categories/${category.id}`);
      ElMessage.success('Đã xóa danh mục');
      fetchCategories();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Không thể xóa danh mục');
    }
  }).catch(() => {});
};

onMounted(() => {
  fetchCategories();
});
</script>

<style scoped>
.admin-categories-lux {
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

.category-icon-wrap-lux {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  color: white;
  flex-shrink: 0;
}

.category-icon-wrap-lux.child-category {
  background: linear-gradient(135deg, #a8b5f5 0%, #b39ac9 100%);
  opacity: 0.9;
}

.child-indicator {
  color: #999;
  font-weight: 400;
  font-size: 1rem;
  margin-right: 0.25rem;
}


.product-count-badge {
  background: #f0f4ff;
  color: #0052cc;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  font-size: 0.85rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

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
  color: #1a1a1a !important;
}

.lux-premium-dialog :deep(.el-dialog__body) {
  padding: 1.5rem 2rem !important;
}

.section-header-lux h6 {
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.lux-form-item :deep(.el-form-item__label) {
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.025em;
  color: #1a1a1a;
  margin-bottom: 0.5rem;
}

.lux-form-item :deep(.el-input__wrapper) {
  border-radius: 12px;
  padding: 0.75rem 1rem;
  box-shadow: none;
  border: 1px solid #e5e7eb;
  transition: all 0.3s;
}

.lux-form-item :deep(.el-input__wrapper:hover) {
  border-color: #1a1a1a;
}

.lux-form-item :deep(.el-input__wrapper.is-focus) {
  border-color: #1a1a1a;
  box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
}

.lux-form-item :deep(.el-textarea__inner) {
  border-radius: 12px;
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  transition: all 0.3s;
}

.lux-form-item :deep(.el-textarea__inner:hover) {
  border-color: #1a1a1a;
}

.lux-form-item :deep(.el-textarea__inner:focus) {
  border-color: #1a1a1a;
  box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
}

.category-image-preview {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #e5e7eb;
}

.category-image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slug-code {
  background: #f1f3f5;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #495057;
  font-family: 'Courier New', monospace;
}

.lux-primary-btn {
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.75rem 1.5rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-primary-btn:hover:not(:disabled) {
  background: #333;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
}

.lux-primary-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.lux-secondary-btn {
  background: #f8f9fa;
  color: #1a1a1a;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 0.75rem 1.5rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-secondary-btn:hover {
  background: #e5e7eb;
  transform: translateY(-2px);
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
