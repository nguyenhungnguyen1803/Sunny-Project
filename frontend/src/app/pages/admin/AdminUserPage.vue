<template>
  <div class="admin-users-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-people text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Thành Viên Hệ Thống</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý & Phân Quyền Người Dùng</p>
        </div>
        
        <div class="header-actions d-flex gap-3">
          <el-button type="success" @click="handleCreateStaff" class="lux-action-btn success pulse">
            <i class="bi bi-person-plus-fill me-2"></i>
            TẠO NHÂN VIÊN
          </el-button>
          <el-button @click="handleRefresh" class="lux-icon-btn-large">
            <i class="bi bi-arrow-clockwise"></i>
          </el-button>
        </div>
      </div>
    </div>

    <!-- Stats & Filters Section -->
    <div class="row g-4 mb-4">
      <!-- Quick Stats -->
      <div class="col-lg-12">
        <div class="lux-data-card p-4">
          <div class="row g-4">
            <div class="col-md-3 border-end">
              <div class="stat-item-lux">
                <span class="label">TỔNG THÀNH VIÊN</span>
                <div class="d-flex align-items-baseline gap-2">
                  <span class="value">{{ userStats.total }}</span>
                  <span class="trend success"><i class="bi bi-graph-up me-1"></i>12%</span>
                </div>
              </div>
            </div>
            <div class="col-md-3 border-end ps-md-4">
              <div class="stat-item-lux">
                <span class="label">KHÁCH HÀNG</span>
                <div class="d-flex align-items-baseline gap-2">
                  <span class="value">{{ userStats.customers }}</span>
                </div>
              </div>
            </div>
            <div class="col-md-3 border-end ps-md-4">
              <div class="stat-item-lux">
                <span class="label">NHÂN VIÊN</span>
                <div class="d-flex align-items-baseline gap-2">
                  <span class="value">{{ userStats.staff }}</span>
                </div>
              </div>
            </div>
            <div class="col-md-3 ps-md-4">
              <div class="stat-item-lux">
                <span class="label">TRỰC TUYẾN (24H)</span>
                <div class="d-flex align-items-baseline gap-2">
                  <span class="value text-accent">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters Cluster -->
      <div class="col-lg-12">
        <div class="filter-cluster-lux">
          <div class="lux-data-card p-4">
            <div class="row g-4 align-items-center">
              <div class="col-md-5">
                <div class="search-input-lux">
                  <i class="bi bi-search search-icon"></i>
                  <input 
                    v-model="filters.search" 
                    type="text" 
                    placeholder="Tìm theo tên, email, username..." 
                    @input="handleSearch"
                    class="lux-input-field"
                  >
                </div>
              </div>
              <div class="col-md-7">
                <div class="d-flex gap-3 justify-content-end align-items-center flex-wrap">
                  <span class="filter-label">VAI TRÒ:</span>
                  <div class="lux-filter-pills">
                    <button 
                      class="filter-pill" 
                      :class="{ active: filters.role === '' }"
                      @click="filters.role = ''; handleFilter()"
                    >
                      <i class="bi bi-people me-1"></i>Tất cả
                    </button>
                    <button 
                      class="filter-pill customer" 
                      :class="{ active: filters.role === 'CUSTOMER' }"
                      @click="filters.role = 'CUSTOMER'; handleFilter()"
                    >
                      <i class="bi bi-person me-1"></i>Khách hàng
                    </button>
                    <button 
                      class="filter-pill staff" 
                      :class="{ active: filters.role === 'STAFF' }"
                      @click="filters.role = 'STAFF'; handleFilter()"
                    >
                      <i class="bi bi-person-badge me-1"></i>Nhân viên
                    </button>
                  </div>
                  <button v-if="filters.search || filters.role || filters.status !== ''" class="lux-clear-btn" @click="handleClearFilters">
                    <i class="bi bi-x-circle"></i>
                  </button>
                </div>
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
          :data="paginatedUsers"
          v-loading="loading"
          style="width: 100%"
          class="lux-premium-table"
        >
          <el-table-column label="THÀNH VIÊN" min-width="300">
            <template #default="scope">
              <div class="user-cell-lux d-flex align-items-center gap-3 py-2">
                <div class="avatar-wrap-lux">
                  <el-avatar :size="48" :src="scope.row.avatarUrl">
                    {{ getInitials(scope.row.firstName, scope.row.lastName) }}
                  </el-avatar>
                  <div class="status-indicator" :class="{ active: scope.row.isActive }"></div>
                </div>
                <div class="user-meta-lux">
                  <h6 class="fw-800 text-main mb-0">{{ scope.row.firstName }} {{ scope.row.lastName }}</h6>
                  <span class="text-muted x-small ls-tight">@{{ scope.row.username || 'n/a' }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="THÔNG TIN LIÊN HỆ" min-width="250">
            <template #default="scope">
              <div class="contact-cell-lux">
                <div class="d-flex align-items-center gap-2 mb-1">
                  <i class="bi bi-envelope text-muted x-small"></i>
                  <span class="text-main small fw-600">{{ scope.row.email }}</span>
                </div>
                <div v-if="scope.row.phone" class="d-flex align-items-center gap-2">
                  <i class="bi bi-telephone text-muted x-small"></i>
                  <span class="text-muted x-small">{{ scope.row.phone }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="VAI TRÒ" width="150" align="center">
            <template #default="scope">
              <span class="lux-role-tag" :class="scope.row.role.toLowerCase()">
                {{ getRoleLabel(scope.row.role) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="ĐĂNG NHẬP CUỐI" width="200">
            <template #default="scope">
              <div v-if="scope.row.lastLoginAt" class="ls-tight">
                <div class="text-main small fw-700">{{ formatDate(scope.row.lastLoginAt) }}</div>
                <div class="text-muted x-small">{{ formatTime(scope.row.lastLoginAt) }}</div>
              </div>
              <span v-else class="text-muted x-small ls-wide">CHƯA ĐĂNG NHẬP</span>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="140" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Chi tiết" placement="top">
                  <button class="lux-icon-btn primary" @click="handleViewDetail(scope.row)">
                    <i class="bi bi-eye"></i>
                  </button>
                </el-tooltip>
                <el-tooltip v-if="scope.row.role !== 'ADMIN'" :content="scope.row.isActive ? 'Khóa tài khoản' : 'Mở khóa'" placement="top">
                  <button class="lux-icon-btn warning" @click="handleToggleStatus(scope.row)">
                    <i class="bi" :class="scope.row.isActive ? 'bi-lock' : 'bi-unlock'"></i>
                  </button>
                </el-tooltip>
                <el-tooltip v-if="scope.row.role !== 'ADMIN'" content="Xoá tài khoản" placement="top">
                  <button class="lux-icon-btn danger" @click="handleDelete(scope.row)">
                    <i class="bi bi-trash3"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- Pagination -->
        <div class="lux-pagination-area p-4 border-top d-flex justify-content-between align-items-center">
          <span class="text-muted x-small ls-wide fw-700">HIỂN THỊ {{ paginatedUsers.length }} / {{ filteredUsers.length }} THÀNH VIÊN</span>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="filteredUsers.length"
            layout="prev, pager, next"
            class="lux-pagination"
          />
        </div>
      </div>
    </div>

    <!-- User Detail Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`HỒ SƠ THÀNH VIÊN #${selectedUser?.id}`"
      width="650px"
      class="lux-premium-dialog"
      destroy-on-close
    >
      <div v-if="selectedUser" class="user-profile-lux p-2">
        <div class="profile-header-lux text-center mb-5">
          <div class="avatar-giant mb-3">
            <el-avatar :size="100" :src="selectedUser.avatarUrl">
              {{ getInitials(selectedUser.firstName, selectedUser.lastName) }}
            </el-avatar>
            <div class="role-orbit" :class="selectedUser.role.toLowerCase()"></div>
          </div>
          <h4 class="fw-800 text-main mb-1">{{ selectedUser.firstName }} {{ selectedUser.lastName }}</h4>
          <span class="text-muted x-small ls-wide text-uppercase mb-3 d-block">{{ getRoleLabel(selectedUser.role) }}</span>
          
          <div class="d-flex justify-content-center gap-2">
            <span class="lux-status-badge" :class="selectedUser.isActive ? 'success' : 'danger'">
              <i class="bi" :class="selectedUser.isActive ? 'bi-check-circle' : 'bi-x-circle'"></i>
              {{ selectedUser.isActive ? 'ĐANG HOẠT ĐỘNG' : 'ĐÃ KHOÁ' }}
            </span>
          </div>
        </div>

        <div class="info-grid-lux">
          <div class="info-row">
            <div class="info-item">
              <span class="label">USERNAME</span>
              <span class="value">@{{ selectedUser.username || 'n/a' }}</span>
            </div>
            <div class="info-item">
              <span class="label">EMAIL</span>
              <span class="value">{{ selectedUser.email }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">SỐ ĐIỆN THOẠI</span>
              <span class="value">{{ selectedUser.phone || 'Chưa cập nhật' }}</span>
            </div>
            <div class="info-item">
              <span class="label">NGÀY THAM GIA</span>
              <span class="value">{{ formatDate(selectedUser.createdAt) }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">NGUỒN ĐĂNG KÝ</span>
              <span class="value text-uppercase fw-800">{{ selectedUser.provider }}</span>
            </div>
            <div class="info-item">
              <span class="label">LẦN CUỐI TRUY CẬP</span>
              <span class="value">{{ selectedUser.lastLoginAt ? formatDateTime(selectedUser.lastLoginAt) : 'Chưa có dữ liệu' }}</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-lux-footer p-4 border-top text-end">
          <button class="lux-secondary-btn" @click="detailDialogVisible = false">ĐÓNG</button>
        </div>
      </template>
    </el-dialog>

    <!-- Create Staff Dialog -->
    <el-dialog
      v-model="createDialogVisible"
      title="TẠO TÀI KHOẢN NHÂN VIÊN"
      width="550px"
      class="lux-premium-dialog"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createFormRules"
        label-position="top"
        class="lux-form-grid p-2"
      >
        <el-form-item label="Email công việc" prop="email" class="lux-form-item">
          <el-input v-model="createForm.email" placeholder="email@sunny.vn" />
        </el-form-item>

        <div class="row g-3">
          <div class="col-md-6">
            <el-form-item label="Họ" prop="firstName" class="lux-form-item">
              <el-input v-model="createForm.firstName" />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Tên" prop="lastName" class="lux-form-item">
              <el-input v-model="createForm.lastName" />
            </el-form-item>
          </div>
        </div>

        <el-form-item label="Số điện thoại" class="lux-form-item">
          <el-input v-model="createForm.phone" />
        </el-form-item>

        <div class="row g-3">
          <div class="col-md-6">
            <el-form-item label="Mật khẩu tạm thời" prop="password" class="lux-form-item">
              <el-input v-model="createForm.password" type="password" show-password />
            </el-form-item>
          </div>
          <div class="col-md-6">
            <el-form-item label="Xác nhận mật khẩu" prop="confirmPassword" class="lux-form-item">
              <el-input v-model="createForm.confirmPassword" type="password" show-password />
            </el-form-item>
          </div>
        </div>

        <div class="lux-alert-box mt-3">
          <i class="bi bi-info-circle-fill me-2"></i>
          <span>Nhân viên sẽ được yêu cầu đổi mật khẩu ngay trong lần đăng nhập đầu tiên.</span>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-lux-footer p-4 border-top d-flex gap-3 justify-content-end">
          <button class="lux-secondary-btn" @click="handleCancelCreate">HUỶ</button>
          <button class="lux-primary-btn success" @click="handleSubmitCreate" :disabled="creating">
            {{ creating ? 'ĐANG TẠO...' : 'TẠO TÀI KHOẢN' }}
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../../../services/axios';
import { User, UserFilled, Avatar, Search, Refresh, Delete, View, Message, Phone } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

// State
const users = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const detailDialogVisible = ref(false);
const selectedUser = ref(null);

// Create staff state
const createDialogVisible = ref(false);
const creating = ref(false);
const createFormRef = ref(null);
const createForm = ref({
  email: '',
  firstName: '',
  lastName: '',
  phone: '',
  password: '',
  confirmPassword: ''
});

// Filters
const filters = ref({
  search: '',
  role: '',
  provider: '',
  status: ''
});

// Rules
const createFormRules = {
  email: [{ required: true, message: 'Nhập email', trigger: 'blur' }, { type: 'email', message: 'Email không hợp lệ', trigger: 'blur' }],
  firstName: [{ required: true, message: 'Nhập họ', trigger: 'blur' }],
  lastName: [{ required: true, message: 'Nhập tên', trigger: 'blur' }],
  password: [{ required: true, message: 'Nhập mật khẩu', trigger: 'blur' }, { min: 6, message: 'Tối thiểu 6 ký tự', trigger: 'blur' }],
  confirmPassword: [{ required: true, message: 'Xác nhận mật khẩu', trigger: 'blur' }, {
    validator: (rule, value, callback) => {
      if (value !== createForm.value.password) callback(new Error('Mật khẩu không khớp'));
      else callback();
    }, trigger: 'blur'
  }]
};

// Computed
const userStats = computed(() => ({
  total: users.value.length,
  customers: users.value.filter(u => u.role === 'CUSTOMER').length,
  staff: users.value.filter(u => u.role === 'STAFF').length
}));

const filteredUsers = computed(() => {
  // Exclude admin accounts from the list
  let res = users.value.filter(u => u.role !== 'ADMIN');
  
  if (filters.value.search) {
    const s = filters.value.search.toLowerCase();
    res = res.filter(u => (u.email + u.username + u.firstName + u.lastName).toLowerCase().includes(s));
  }
  if (filters.value.role) res = res.filter(u => u.role === filters.value.role);
  if (filters.value.status !== '') res = res.filter(u => u.isActive === filters.value.status);
  return res;
});

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredUsers.value.slice(start, start + pageSize.value);
});

// Methods
const fetchUsers = async () => {
  loading.value = true;
  try {
    const response = await api.get('/admin/users');
    users.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách người dùng');
  } finally {
    loading.value = false;
  }
};

const getInitials = (f, l) => (f?.charAt(0) || '') + (l?.charAt(0) || '');
const getRoleLabel = (r) => ({ ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' }[r] || r);
const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '';
const formatTime = (d) => d ? new Date(d).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('vi-VN') : 'Chưa có thông tin';

const handleRefresh = () => fetchUsers();
const handleSearch = () => { currentPage.value = 1; };
const handleFilter = () => { currentPage.value = 1; };
const handleClearFilters = () => {
  filters.value = { search: '', role: '', provider: '', status: '' };
};

const handleViewDetail = (u) => { selectedUser.value = u; detailDialogVisible.value = true; };
const handleCreateStaff = () => { createDialogVisible.value = true; };
const handleCancelCreate = () => { createDialogVisible.value = false; createFormRef.value?.resetFields(); };

const handleSubmitCreate = async () => {
  if (!createFormRef.value) return;
  await createFormRef.value.validate(async (valid) => {
    if (!valid) return;
    creating.value = true;
    try {
      await api.post('/admin/users/staff', createForm.value);
      ElMessage.success('Đã tạo tài khoản nhân viên');
      handleCancelCreate();
      fetchUsers();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      creating.value = false;
    }
  });
};

const handleDelete = (u) => {
  ElMessageBox.confirm(`Xoá vĩnh viễn tài khoản ${u.email}?`, 'Cảnh báo', { type: 'warning', confirmButtonText: 'XOÁ NGAY', cancelButtonText: 'HUỶ' })
    .then(async () => {
      try {
        await api.delete(`/admin/users/${u.id}`);
        ElMessage.success('Đã xoá người dùng');
        fetchUsers();
      } catch (error) { ElMessage.error(error.response?.data?.message || 'Thao tác thất bại'); }
    }).catch(() => {});
};

const handleToggleStatus = async (user) => {
  try {
    const action = user.isActive ? 'khóa' : 'mở khóa';
    await ElMessageBox.confirm(`Bạn có chắc chắn muốn ${action} tài khoản ${user.email}?`, 'Xác nhận', {
      type: 'warning',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy'
    });
    
    await api.patch(`/admin/users/${user.id}/toggle-status`);
    ElMessage.success(`Đã ${action} tài khoản thành công`);
    fetchUsers();
  } catch (error) {
    if (error !== 'cancel') {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  }
};

onMounted(fetchUsers);
</script>

<style scoped>
.admin-users-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.title-icon-lux {
  width: 48px; height: 48px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(0, 123, 255, 0.1); }
.text-accent { color: #007bff; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-action-btn {
  border: none !important; border-radius: 12px !important;
  padding: 0.8rem 1.5rem !important; font-weight: 700 !important;
  letter-spacing: 0.05em !important; transition: all 0.3s;
}

.lux-action-btn.success { background: #28a745 !important; color: white !important; }

.lux-data-card {
  background: white; border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05);
}

.stat-item-lux .label { font-size: 0.65rem; font-weight: 800; opacity: 0.6; letter-spacing: 0.1em; display: block; margin-bottom: 0.5rem; }
.stat-item-lux .value { font-size: 1.75rem; font-weight: 800; color: #1a1a1a; font-family: 'Plus Jakarta Sans', sans-serif; }

.trend.success { color: #28a745; font-size: 0.75rem; font-weight: 700; }

.lux-input-field {
  width: 100%; padding: 0.8rem 1rem 0.8rem 2.5rem; border: 1px solid #eee;
  border-radius: 12px; background: #f8f9fa; font-size: 0.9rem; transition: all 0.3s;
}

.search-input-lux .search-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #adb5bd; }

.lux-select :deep(.el-input__wrapper) {
  border-radius: 12px !important; background: #f8f9fa !important; border: 1px solid #eee !important; box-shadow: none !important;
}

.lux-secondary-btn {
  background: white; color: #1a1a1a; border: 1px solid #eee;
  padding: 0.6rem 1.2rem; border-radius: 10px; font-weight: 700; font-size: 0.75rem; transition: all 0.3s;
}

.avatar-wrap-lux { position: relative; }
.status-indicator {
  position: absolute; bottom: 2px; right: 2px; width: 12px; height: 12px;
  border-radius: 50%; border: 2px solid white; background: #adb5bd;
}
.status-indicator.active { background: #28a745; }

.lux-role-tag {
  padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase;
}
.lux-role-tag.admin { background: #fee2e2; color: #dc2626; }
.lux-role-tag.staff { background: #fef3c7; color: #d97706; }
.lux-role-tag.customer { background: #dcfce7; color: #16a34a; }

.lux-status-badge {
  white-space: nowrap;
}

.lux-pagination :deep(.el-pager li) { border-radius: 8px !important; font-weight: 700 !important; }

.avatar-giant { position: relative; display: inline-block; }
.role-orbit {
  position: absolute; inset: -5px; border: 2px solid transparent; border-radius: 50%;
}
.role-orbit.admin { border-color: #dc2626; border-top-color: transparent; }

.info-grid-lux { display: flex; flex-direction: column; gap: 1.5rem; }
.info-row { display: flex; gap: 2rem; border-bottom: 1px solid #f1f3f5; padding-bottom: 1rem; }
.info-item { flex: 1; }
.info-item .label { font-size: 0.65rem; font-weight: 800; color: #adb5bd; letter-spacing: 0.05em; display: block; }
.info-item .value { font-size: 0.95rem; font-weight: 700; color: #1a1a1a; }

.lux-alert-box {
  background: #f0f4ff; color: #0052cc; padding: 1rem; border-radius: 12px; font-size: 0.85rem; font-weight: 600;
}

/* Filter Pills */
.filter-label {
  font-size: 0.7rem;
  font-weight: 800;
  color: #adb5bd;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.lux-filter-pills {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.filter-pill {
  padding: 0.5rem 1rem;
  border-radius: 20px;
  border: 2px solid #e5e7eb;
  background: white;
  font-size: 0.75rem;
  font-weight: 700;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.filter-pill:hover {
  border-color: #d1d5db;
  background: #f9fafb;
}

.filter-pill.active {
  background: #1a1a1a;
  border-color: #1a1a1a;
  color: white;
}

.filter-pill.customer.active {
  background: #16a34a;
  border-color: #16a34a;
}

.filter-pill.staff.active {
  background: #d97706;
  border-color: #d97706;
}

.lux-clear-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #fee2e2;
  color: #dc2626;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lux-clear-btn:hover {
  background: #dc2626;
  color: white;
  transform: rotate(90deg);
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
</style>
