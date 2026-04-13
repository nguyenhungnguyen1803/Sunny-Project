<template>
  <div class="admin-suppliers-lux animate-fade-in">
    <!-- Page Header -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-building text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Nhà Cung Cấp</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Đối Tác Cung Ứng</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="openAddDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            THÊM NHÀ CUNG CẤP
          </el-button>
        </div>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-6">
            <div class="search-input-lux">
              <i class="bi bi-search search-icon"></i>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Tìm nhà cung cấp theo tên, mã..." 
                @input="handleSearch"
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-6">
            <div class="filter-pills d-flex gap-3 justify-content-md-end">
              <div class="stat-pill-lux info">
                <span class="label">TỔNG CỘNG</span>
                <span class="value">{{ suppliers.length }}</span>
              </div>
              <div class="stat-pill-lux success">
                <span class="label">HOẠT ĐỘNG</span>
                <span class="value">{{ suppliers.filter(s => s.isActive).length }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="suppliers"
          v-loading="loading"
          style="width: 100%"
          :empty-text="'Chưa có nhà cung cấp nào'"
          class="lux-premium-table"
        >
          <el-table-column label="MÃ NCC" width="150">
            <template #default="scope">
              <span class="sku-tag-lux">{{ scope.row.code }}</span>
            </template>
          </el-table-column>

          <el-table-column label="TÊN NHÀ CUNG CẤP" min-width="250">
            <template #default="scope">
              <div class="supplier-cell-lux">
                <h6 class="fw-800 text-main mb-1">{{ scope.row.name }}</h6>
                <span class="text-muted x-small">{{ scope.row.contactPerson || 'Chưa có liên hệ' }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="LIÊN HỆ" width="220">
            <template #default="scope">
              <div class="contact-cell-lux">
                <div v-if="scope.row.phone" class="mb-1">
                  <i class="bi bi-telephone me-2 text-muted"></i>
                  <span class="x-small">{{ scope.row.phone }}</span>
                </div>
                <div v-if="scope.row.email">
                  <i class="bi bi-envelope me-2 text-muted"></i>
                  <span class="x-small">{{ scope.row.email }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="ĐỊA CHỈ" min-width="200">
            <template #default="scope">
              <span class="text-muted x-small">{{ scope.row.address || 'Chưa cập nhật' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="MÃ SỐ THUẾ" width="150">
            <template #default="scope">
              <span class="x-small">{{ scope.row.taxCode || '-' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="150" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="scope.row.isActive ? 'success' : 'danger'">
                <i :class="scope.row.isActive ? 'bi bi-check-circle' : 'bi bi-x-circle'"></i>
                {{ scope.row.isActive ? 'HOẠT ĐỘNG' : 'NGƯNG' }}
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

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'CẬP NHẬT NHÀ CUNG CẤP' : 'THÊM NHÀ CUNG CẤP MỚI'"
      width="700px"
      class="lux-premium-dialog"
      destroy-on-close
    >
      <el-form
        :model="supplierForm"
        :rules="formRules"
        ref="supplierFormRef"
        label-position="top"
        class="lux-form-grid"
      >
        <div class="row g-3">
          <div class="col-md-6">
            <el-form-item label="Tên nhà cung cấp" prop="name" class="lux-form-item">
              <el-input v-model="supplierForm.name" placeholder="Ví dụ: Công ty TNHH ABC" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Mã nhà cung cấp" prop="code" class="lux-form-item">
              <el-input v-model="supplierForm.code" placeholder="SUP-001" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Người liên hệ" class="lux-form-item">
              <el-input v-model="supplierForm.contactPerson" placeholder="Nguyễn Văn A" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Số điện thoại" class="lux-form-item">
              <el-input v-model="supplierForm.phone" placeholder="0901234567" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Email" class="lux-form-item">
              <el-input v-model="supplierForm.email" type="email" placeholder="contact@example.com" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Mã số thuế" class="lux-form-item">
              <el-input v-model="supplierForm.taxCode" placeholder="0123456789" />
            </el-form-item>
          </div>
          <div class="col-12">
            <el-form-item label="Địa chỉ" class="lux-form-item">
              <el-input v-model="supplierForm.address" type="textarea" rows="2" placeholder="123 Đường ABC, Quận 1, TP.HCM" />
            </el-form-item>
          </div>
          <div class="col-12">
            <el-form-item label="Ghi chú" class="lux-form-item">
              <el-input v-model="supplierForm.notes" type="textarea" rows="3" placeholder="Thông tin bổ sung..." />
            </el-form-item>
          </div>
          <div class="col-12">
            <div class="d-flex justify-content-between align-items-center">
              <span class="x-small fw-bold ls-wide text-uppercase">Trạng thái hoạt động</span>
              <el-switch v-model="supplierForm.isActive" active-color="#28a745" />
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="dialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="handleSubmit" :disabled="submitting">
            <span v-if="!submitting">{{ isEditMode ? 'CẬP NHẬT' : 'TẠO MỚI' }}</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import supplierService from '../../../services/supplierService';
import { ElMessage, ElMessageBox } from 'element-plus';

const suppliers = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const dialogVisible = ref(false);
const isEditMode = ref(false);
const submitting = ref(false);
const supplierFormRef = ref(null);

const supplierForm = ref({
  name: '',
  code: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  taxCode: '',
  isActive: true,
  notes: ''
});

const formRules = {
  name: [{ required: true, message: 'Nhập tên nhà cung cấp', trigger: 'blur' }],
  code: [{ required: true, message: 'Nhập mã nhà cung cấp', trigger: 'blur' }]
};

const fetchSuppliers = async () => {
  loading.value = true;
  try {
    const response = await supplierService.getAllSuppliers();
    suppliers.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách nhà cung cấp');
  } finally {
    loading.value = false;
  }
};

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    fetchSuppliers();
    return;
  }
  loading.value = true;
  try {
    const response = await supplierService.searchSuppliers(searchQuery.value);
    suppliers.value = response.data;
  } catch (error) {
    ElMessage.error('Lỗi tìm kiếm');
  } finally {
    loading.value = false;
  }
};

const openAddDialog = () => {
  isEditMode.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (supplier) => {
  isEditMode.value = true;
  supplierForm.value = { ...supplier };
  dialogVisible.value = true;
};

const resetForm = () => {
  supplierForm.value = {
    name: '', code: '', contactPerson: '', email: '', phone: '',
    address: '', taxCode: '', isActive: true, notes: ''
  };
};

const handleSubmit = async () => {
  if (!supplierFormRef.value) return;
  await supplierFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        if (isEditMode.value) {
          await supplierService.updateSupplier(supplierForm.value.id, supplierForm.value);
          ElMessage.success('Cập nhật thành công');
        } else {
          await supplierService.createSupplier(supplierForm.value);
          ElMessage.success('Thêm mới thành công');
        }
        dialogVisible.value = false;
        fetchSuppliers();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        submitting.value = false;
      }
    }
  });
};

const handleDelete = (supplier) => {
  ElMessageBox.confirm(`Xác nhận xóa nhà cung cấp ${supplier.name}?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'XÓA NGAY',
    cancelButtonText: 'HỦY'
  }).then(async () => {
    try {
      await supplierService.deleteSupplier(supplier.id);
      ElMessage.success('Đã xóa nhà cung cấp');
      fetchSuppliers();
    } catch (error) {
      ElMessage.error('Không thể xóa nhà cung cấp');
    }
  }).catch(() => {});
};

onMounted(() => {
  fetchSuppliers();
});
</script>

<style scoped>
.admin-suppliers-lux {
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

.sku-tag-lux {
  font-family: 'JetBrains Mono', monospace;
  background: #f1f3f5;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #495057;
  font-weight: 700;
  display: inline-block;
}

.lux-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.025em;
  white-space: nowrap;
}

.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.lux-icon-btn.primary {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.lux-icon-btn.primary:hover {
  background: #28a745;
  color: white;
}

.lux-icon-btn.danger {
  background: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.lux-icon-btn.danger:hover {
  background: #dc3545;
  color: white;
}

.lux-primary-btn {
  background: #1a1a1a;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-primary-btn:hover:not(:disabled) {
  background: #333;
  transform: translateY(-2px);
}

.lux-primary-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.lux-secondary-btn {
  background: #f8f9fa;
  color: #1a1a1a;
  border: 1px solid #dee2e6;
  padding: 0.75rem 2rem;
  border-radius: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-secondary-btn:hover {
  background: #e9ecef;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
