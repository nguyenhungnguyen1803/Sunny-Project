<template>
  <div class="user-management container-fluid py-4">
    <!-- Header Section -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="h3 fw-bold mb-1">Quản lý người dùng</h2>
        <p class="text-muted mb-0">Xem và quản lý thông tin người dùng trong hệ thống</p>
      </div>
      <div class="d-flex gap-2">
        <el-button type="success" size="large" @click="handleCreateStaff">
          <el-icon class="me-2"><UserFilled /></el-icon>
          Tạo nhân viên
        </el-button>
        <el-button type="primary" size="large" @click="handleRefresh">
          <el-icon class="me-2"><Refresh /></el-icon>
          Làm mới
        </el-button>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-md-4">
        <el-card shadow="hover" class="stats-card border-0 shadow-sm h-100">
          <div class="d-flex align-items-center">
            <div class="stats-icon bg-primary bg-opacity-10 rounded-3 p-3 me-3">
              <el-icon :size="24" color="#409EFF"><User /></el-icon>
            </div>
            <div>
              <div class="text-muted small">Tổng người dùng</div>
              <div class="h4 fw-bold mb-0">{{ userStats.total }}</div>
            </div>
          </div>
        </el-card>
      </div>
      <div class="col-12 col-md-4">
        <el-card shadow="hover" class="stats-card border-0 shadow-sm h-100">
          <div class="d-flex align-items-center">
            <div class="stats-icon bg-success bg-opacity-10 rounded-3 p-3 me-3">
              <el-icon :size="24" color="#67C23A"><UserFilled /></el-icon>
            </div>
            <div>
              <div class="text-muted small">Khách hàng</div>
              <div class="h4 fw-bold mb-0">{{ userStats.customers }}</div>
            </div>
          </div>
        </el-card>
      </div>
      <div class="col-12 col-md-4">
        <el-card shadow="hover" class="stats-card border-0 shadow-sm h-100">
          <div class="d-flex align-items-center">
            <div class="stats-icon bg-warning bg-opacity-10 rounded-3 p-3 me-3">
              <el-icon :size="24" color="#E6A23C"><Avatar /></el-icon>
            </div>
            <div>
              <div class="text-muted small">Nhân viên</div>
              <div class="h4 fw-bold mb-0">{{ userStats.staff }}</div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- Filters and Search -->
    <el-card shadow="hover" class="border-0 shadow-sm mb-4">
      <div class="row g-3">
        <div class="col-12 col-md-6 col-lg-4">
          <el-input
            v-model="filters.search"
            placeholder="Tìm kiếm theo tên, email, username..."
            clearable
            size="large"
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <div class="col-12 col-md-3 col-lg-2">
          <el-select
            v-model="filters.role"
            placeholder="Vai trò"
            clearable
            size="large"
            class="w-100"
            @change="handleFilter"
          >
            <el-option label="Tất cả vai trò" value="" />
            <el-option label="Khách hàng" value="CUSTOMER" />
            <el-option label="Nhân viên" value="STAFF" />
            <el-option label="Admin" value="ADMIN" />
          </el-select>
        </div>
        <div class="col-12 col-md-3 col-lg-2">
          <el-select
            v-model="filters.provider"
            placeholder="Nguồn đăng ký"
            clearable
            size="large"
            class="w-100"
            @change="handleFilter"
          >
            <el-option label="Tất cả" value="" />
            <el-option label="Local" value="LOCAL" />
            <el-option label="Google" value="GOOGLE" />
          </el-select>
        </div>
        <div class="col-12 col-md-12 col-lg-2">
          <el-select
            v-model="filters.status"
            placeholder="Trạng thái"
            clearable
            size="large"
            class="w-100"
            @change="handleFilter"
          >
            <el-option label="Tất cả" value="" />
            <el-option label="Hoạt động" :value="true" />
            <el-option label="Không hoạt động" :value="false" />
          </el-select>
        </div>
        <div class="col-12 col-md-12 col-lg-2">
          <el-button type="danger" plain size="large" class="w-100" @click="handleClearFilters">
            <el-icon class="me-1"><Delete /></el-icon>
            Xóa bộ lọc
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Users Table -->
    <el-card shadow="hover" class="border-0 shadow-sm">
      <template #header>
        <div class="d-flex justify-content-between align-items-center">
          <span class="fw-bold">Danh sách người dùng</span>
          <span class="text-muted small">Tổng: {{ filteredUsers.length }} người dùng</span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="paginatedUsers"
        stripe
        style="width: 100%"
        class="modern-table"
        :default-sort="{ prop: 'created_at', order: 'descending' }"
      >
        <el-table-column type="index" label="#" width="60" align="center" />
        
        <el-table-column prop="id" label="ID" width="80" sortable />
        
        <el-table-column label="Người dùng" min-width="250">
          <template #default="scope">
            <div class="d-flex align-items-center">
              <el-avatar
                :size="40"
<<<<<<< HEAD
                :src="scope.row.avatar_url"
                class="me-3"
              >
                {{ getInitials(scope.row.first_name, scope.row.last_name) }}
              </el-avatar>
              <div>
                <div class="fw-semibold">{{ scope.row.first_name }} {{ scope.row.last_name }}</div>
=======
                :src="scope.row.avatarUrl"
                class="me-3"
              >
                {{ getInitials(scope.row.firstName, scope.row.lastName) }}
              </el-avatar>
              <div>
                <div class="fw-semibold">{{ scope.row.firstName }} {{ scope.row.lastName }}</div>
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
                <div class="text-muted small">@{{ scope.row.username || 'N/A' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="email" label="Email" min-width="220">
          <template #default="scope">
            <div class="d-flex align-items-center">
              <el-icon class="me-2 text-muted"><Message /></el-icon>
              <span>{{ scope.row.email }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="phone" label="Số điện thoại" width="140">
          <template #default="scope">
            <div v-if="scope.row.phone" class="d-flex align-items-center">
              <el-icon class="me-1 text-muted"><Phone /></el-icon>
              <span>{{ scope.row.phone }}</span>
            </div>
            <span v-else class="text-muted">—</span>
          </template>
        </el-table-column>

        <el-table-column prop="role" label="Vai trò" width="120" align="center" sortable>
          <template #default="scope">
            <el-tag
              :type="getRoleType(scope.row.role)"
              effect="dark"
              size="small"
              class="rounded-pill"
            >
              {{ getRoleLabel(scope.row.role) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="provider" label="Nguồn" width="100" align="center">
          <template #default="scope">
            <el-tag
              :type="scope.row.provider === 'GOOGLE' ? 'danger' : 'info'"
              effect="plain"
              size="small"
            >
              {{ scope.row.provider }}
            </el-tag>
          </template>
        </el-table-column>

<<<<<<< HEAD
        <el-table-column prop="is_active" label="Trạng thái" width="120" align="center" sortable>
          <template #default="scope">
            <el-tag
              :type="scope.row.is_active ? 'success' : 'danger'"
=======
        <el-table-column prop="isActive" label="Trạng thái" width="120" align="center" sortable>
          <template #default="scope">
            <el-tag
              :type="scope.row.isActive ? 'success' : 'danger'"
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
              effect="plain"
              size="small"
              class="rounded-pill"
            >
<<<<<<< HEAD
              {{ scope.row.is_active ? 'Hoạt động' : 'Ngưng' }}
=======
              {{ scope.row.isActive ? 'Hoạt động' : 'Ngưng' }}
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="lastLoginAt" label="Đăng nhập cuối" width="160" sortable>
          <template #default="scope">
            <div v-if="scope.row.lastLoginAt" class="small">
              <div>{{ formatDate(scope.row.lastLoginAt) }}</div>
              <div class="text-muted">{{ formatTime(scope.row.lastLoginAt) }}</div>
            </div>
            <span v-else class="text-muted">Chưa đăng nhập</span>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="Ngày tạo" width="160" sortable>
          <template #default="scope">
            <div class="small">
              <div>{{ formatDate(scope.row.createdAt) }}</div>
              <div class="text-muted">{{ formatTime(scope.row.createdAt) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="Thao tác" width="120" align="center" fixed="right">
          <template #default="scope">
            <div class="d-flex gap-1 justify-content-center">
              <el-button
                type="primary"
                link
                size="small"
                @click="handleViewDetail(scope.row)"
              >
                <el-icon><View /></el-icon>
              </el-button>
              <el-button
<<<<<<< HEAD
                v-if="scope.row.role !== 'Admin'"
=======
                v-if="scope.row.role !== 'ADMIN'"
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
                type="danger"
                link
                size="small"
                @click="handleDelete(scope.row)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center mt-4">
        <div class="text-muted small">
          Hiển thị {{ (currentPage - 1) * pageSize + 1 }} - 
          {{ Math.min(currentPage * pageSize, filteredUsers.length) }} 
          trong tổng số {{ filteredUsers.length }} người dùng
        </div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredUsers.length"
          layout="sizes, prev, pager, next"
          background
        />
      </div>
    </el-card>

    <!-- User Detail Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`Chi tiết người dùng #${selectedUser?.id || ''}`"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedUser" class="user-detail">
        <!-- Avatar and Basic Info -->
        <div class="text-center mb-4 pb-4 border-bottom">
<<<<<<< HEAD
          <el-avatar :size="100" :src="selectedUser.avatar_url" class="mb-3">
            {{ getInitials(selectedUser.first_name, selectedUser.last_name) }}
          </el-avatar>
          <h4 class="fw-bold mb-2">{{ selectedUser.first_name }} {{ selectedUser.last_name }}</h4>
=======
          <el-avatar :size="100" :src="selectedUser.avatarUrl" class="mb-3">
            {{ getInitials(selectedUser.firstName, selectedUser.lastName) }}
          </el-avatar>
          <h4 class="fw-bold mb-2">{{ selectedUser.firstName }} {{ selectedUser.lastName }}</h4>
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
          <div class="d-flex justify-content-center gap-2 mb-2">
            <el-tag :type="getRoleType(selectedUser.role)" effect="dark">
              {{ getRoleLabel(selectedUser.role) }}
            </el-tag>
<<<<<<< HEAD
            <el-tag :type="selectedUser.is_active ? 'success' : 'danger'" effect="plain">
              {{ selectedUser.is_active ? 'Hoạt động' : 'Ngưng hoạt động' }}
=======
            <el-tag :type="selectedUser.isActive ? 'success' : 'danger'" effect="plain">
              {{ selectedUser.isActive ? 'Hoạt động' : 'Ngưng hoạt động' }}
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
            </el-tag>
          </div>
        </div>

        <!-- Detailed Information -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ selectedUser.id }}</el-descriptions-item>
          <el-descriptions-item label="Username">
            {{ selectedUser.username || 'N/A' }}
          </el-descriptions-item>
          <el-descriptions-item label="Email" :span="2">
            <el-icon class="me-1"><Message /></el-icon>
            {{ selectedUser.email }}
          </el-descriptions-item>
          <el-descriptions-item label="Số điện thoại" :span="2">
            <el-icon class="me-1"><Phone /></el-icon>
            {{ selectedUser.phone || 'Chưa cập nhật' }}
          </el-descriptions-item>
          <el-descriptions-item label="Nguồn đăng ký">
            <el-tag :type="selectedUser.provider === 'GOOGLE' ? 'danger' : 'info'" size="small">
              {{ selectedUser.provider }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="Google ID">
<<<<<<< HEAD
            {{ selectedUser.google_id || 'N/A' }}
          </el-descriptions-item>
          <el-descriptions-item label="Đổi mật khẩu">
            <el-tag :type="selectedUser.must_change_password ? 'warning' : 'success'" size="small">
              {{ selectedUser.must_change_password ? 'Bắt buộc' : 'Không bắt buộc' }}
=======
            {{ selectedUser.googleId || 'N/A' }}
          </el-descriptions-item>
          <el-descriptions-item label="Đổi mật khẩu">
            <el-tag :type="selectedUser.mustChangePassword ? 'warning' : 'success'" size="small">
              {{ selectedUser.mustChangePassword ? 'Bắt buộc' : 'Không bắt buộc' }}
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="Người tạo">
            {{ selectedUser.createdBy || 'Tự đăng ký' }}
          </el-descriptions-item>
          <el-descriptions-item label="Đăng nhập cuối" :span="2">
            {{ selectedUser.lastLoginAt ? formatDateTime(selectedUser.lastLoginAt) : 'Chưa đăng nhập' }}
          </el-descriptions-item>
          <el-descriptions-item label="Ngày tạo" :span="2">
            {{ formatDateTime(selectedUser.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="Cập nhật cuối" :span="2">
            {{ formatDateTime(selectedUser.updatedAt) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">Đóng</el-button>
      </template>
    </el-dialog>

    <!-- Create Staff Dialog -->
    <el-dialog
      v-model="createDialogVisible"
      title="Tạo tài khoản nhân viên mới"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createFormRules"
        label-width="140px"
        label-position="left"
      >
        <el-form-item label="Email" prop="email">
          <el-input
            v-model="createForm.email"
            placeholder="email@example.com"
            size="large"
            clearable
          >
            <template #prefix>
              <el-icon><Message /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="Họ" prop="firstName">
          <el-input
            v-model="createForm.firstName"
            placeholder="Nguyễn"
            size="large"
            clearable
          />
        </el-form-item>

        <el-form-item label="Tên" prop="lastName">
          <el-input
            v-model="createForm.lastName"
            placeholder="Văn A"
            size="large"
            clearable
          />
        </el-form-item>

        <el-form-item label="Số điện thoại" prop="phone">
          <el-input
            v-model="createForm.phone"
            placeholder="0123456789 (không bắt buộc)"
            size="large"
            clearable
          >
            <template #prefix>
              <el-icon><Phone /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="Mật khẩu" prop="password">
          <el-input
            v-model="createForm.password"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            size="large"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="Xác nhận mật khẩu" prop="confirmPassword">
          <el-input
            v-model="createForm.confirmPassword"
            type="password"
            placeholder="Nhập lại mật khẩu"
            size="large"
            show-password
            clearable
          />
        </el-form-item>

        <el-alert
          title="Lưu ý"
          type="info"
          :closable="false"
          class="mb-3"
        >
          Nhân viên sẽ phải đổi mật khẩu khi đăng nhập lần đầu
        </el-alert>
      </el-form>

      <template #footer>
        <el-button @click="handleCancelCreate">Hủy</el-button>
        <el-button type="success" @click="handleSubmitCreate" :loading="creating">
          Tạo tài khoản
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import {
  User,
  UserFilled,
  Avatar,
  Search,
  Refresh,
  Delete,
  View,
  Message,
  Phone
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

// State
const users = ref([]);
const loading = ref(false);
const currentPage = ref(1);
<<<<<<< HEAD
const pageSize = ref(20);
=======
const pageSize = ref(10);
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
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

// Validation rules for create form
const validateEmail = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Email không được để trống'));
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('Email không hợp lệ'));
  } else {
    callback();
  }
};

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Mật khẩu không được để trống'));
  } else if (value.length < 6) {
    callback(new Error('Mật khẩu phải có ít nhất 6 ký tự'));
  } else {
    callback();
  }
};

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Vui lòng xác nhận mật khẩu'));
  } else if (value !== createForm.value.password) {
    callback(new Error('Mật khẩu không khớp'));
  } else {
    callback();
  }
};

const createFormRules = {
  email: [{ validator: validateEmail, trigger: 'blur' }],
  firstName: [{ required: true, message: 'Họ không được để trống', trigger: 'blur' }],
  lastName: [{ required: true, message: 'Tên không được để trống', trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
};

// Filters
const filters = ref({
  search: '',
  role: '',
  provider: '',
  status: ''
});

// Stats
const userStats = computed(() => {
  return {
    total: users.value.length,
    customers: users.value.filter(u => u.role === 'CUSTOMER').length,
    staff: users.value.filter(u => u.role === 'STAFF').length
  };
});

<<<<<<< HEAD
=======
// Check if any filter is active
const hasActiveFilters = computed(() => {
  return (
    filters.value.search !== '' ||
    filters.value.role !== '' ||
    filters.value.provider !== '' ||
    filters.value.status !== ''
  );
});

>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
// Filtered users
const filteredUsers = computed(() => {
  let result = users.value;

  // Search filter
  if (filters.value.search) {
    const searchLower = filters.value.search.toLowerCase();
    result = result.filter(user => {
      return (
        user.email?.toLowerCase().includes(searchLower) ||
        user.username?.toLowerCase().includes(searchLower) ||
<<<<<<< HEAD
        user.first_name?.toLowerCase().includes(searchLower) ||
        user.last_name?.toLowerCase().includes(searchLower) ||
        `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchLower)
=======
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower) ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchLower)
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
      );
    });
  }

  // Role filter
  if (filters.value.role) {
    result = result.filter(user => user.role === filters.value.role);
  }

  // Provider filter
  if (filters.value.provider) {
    result = result.filter(user => user.provider === filters.value.provider);
  }

  // Status filter
  if (filters.value.status !== '') {
<<<<<<< HEAD
    result = result.filter(user => user.is_active === filters.value.status);
=======
    result = result.filter(user => user.isActive === filters.value.status);
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
  }

  return result;
});

<<<<<<< HEAD
// Paginated users
const paginatedUsers = computed(() => {
=======
// Paginated users - skip pagination when filters are active
const paginatedUsers = computed(() => {
  // If any filter is active, show all results without pagination
  if (hasActiveFilters.value) {
    return filteredUsers.value;
  }
  
  // Otherwise, apply pagination
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredUsers.value.slice(start, end);
});

// Fetch users from API
const fetchUsers = async () => {
  loading.value = true;
  try {
    const response = await axios.get('http://localhost:8080/api/admin/users', {
      withCredentials: true
    });
    users.value = response.data;
    ElMessage.success('Tải dữ liệu thành công!');
  } catch (error) {
    console.error('Lỗi khi lấy danh sách người dùng:', error);
    const errorMsg = error.response?.status === 401 
      ? 'Vui lòng đăng nhập với tài khoản Admin!' 
      : error.response?.data?.message || error.message || 'Không thể tải dữ liệu!';
    ElMessage.error(errorMsg);
  } finally {
    loading.value = false;
  }
};

// Helper functions
const getInitials = (firstName, lastName) => {
  if (!firstName && !lastName) return 'U';
  const first = firstName?.charAt(0) || '';
  const last = lastName?.charAt(0) || '';
  return (first + last).toUpperCase();
};

const getRoleType = (role) => {
  const types = {
    ADMIN: 'danger',
    STAFF: 'warning',
    CUSTOMER: 'success'
  };
  return types[role] || '';
};

const getRoleLabel = (role) => {
  const labels = {
    ADMIN: 'Admin',
    STAFF: 'Nhân viên',
    CUSTOMER: 'Khách hàng'
  };
  return labels[role] || role;
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN');
};

const formatTime = (datetime) => {
  if (!datetime) return '';
  const date = new Date(datetime);
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
};

const formatDateTime = (datetime) => {
  if (!datetime) return 'Chưa có thông tin';
  const date = new Date(datetime);
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

// Event handlers
const handleRefresh = () => {
  fetchUsers();
};

const handleSearch = () => {
  currentPage.value = 1;
};

const handleFilter = () => {
  currentPage.value = 1;
};

const handleClearFilters = () => {
  filters.value = {
    search: '',
    role: '',
    provider: '',
    status: ''
  };
  currentPage.value = 1;
};

const handleViewDetail = (user) => {
  selectedUser.value = user;
  detailDialogVisible.value = true;
};

const handleCreateStaff = () => {
  createDialogVisible.value = true;
};

const handleCancelCreate = () => {
  createDialogVisible.value = false;
  createFormRef.value?.resetFields();
  createForm.value = {
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    confirmPassword: ''
  };
};

const handleSubmitCreate = async () => {
  if (!createFormRef.value) return;

  await createFormRef.value.validate(async (valid) => {
    if (!valid) return;

    creating.value = true;
    try {
      const response = await axios.post(
        'http://localhost:8080/api/admin/users/staff',
        {
          email: createForm.value.email,
          firstName: createForm.value.firstName,
          lastName: createForm.value.lastName,
          phone: createForm.value.phone || null,
          password: createForm.value.password
        },
        { withCredentials: true }
      );

      ElMessage.success('Tạo tài khoản nhân viên thành công!');
      handleCancelCreate();
      // Refresh user list
      await fetchUsers();
    } catch (error) {
      console.error('Lỗi khi tạo nhân viên:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Không thể tạo tài khoản!';
      ElMessage.error(errorMsg);
    } finally {
      creating.value = false;
    }
  });
};

const handleDelete = async (user) => {
  try {
    await ElMessageBox.confirm(
      `Bạn có chắc chắn muốn xóa tài khoản "${user.email}"? Hành động này không thể hoàn tác.`,
      'Xác nhận xóa',
      {
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    );

    // User confirmed, proceed with deletion
    loading.value = true;
    try {
      await axios.delete(`http://localhost:8080/api/admin/users/${user.id}`, {
        withCredentials: true
      });

      ElMessage.success('Xóa người dùng thành công!');
      // Refresh user list
      await fetchUsers();
    } catch (error) {
      console.error('Lỗi khi xóa người dùng:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Không thể xóa người dùng!';
      ElMessage.error(errorMsg);
    } finally {
      loading.value = false;
    }
  } catch (cancelled) {
    // User cancelled the confirmation
    if (cancelled === 'cancel') {
      ElMessage.info('Đã hủy thao tác xóa');
    }
  }
};

// Lifecycle
onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.user-management {
  min-height: 100vh;
  background: #f8f9fa;
}

.stats-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border-radius: 12px;
}

.stats-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

.stats-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.modern-table {
  border-radius: 12px;
  overflow: hidden;
}

.modern-table :deep(.el-table__header) {
  background-color: #f8f9fa;
}

.modern-table :deep(.el-table__row):hover {
  background-color: #f5f7fa;
}

.user-detail :deep(.el-descriptions__label) {
  font-weight: 600;
  background-color: #f5f7fa;
}

/* Enhanced Avatar Styling */
:deep(.el-avatar) {
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

/* Table Enhancements */
:deep(.el-table) {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

:deep(.el-table th) {
  background: linear-gradient(to bottom, #f8f9fa, #f1f3f5);
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #dee2e6;
}

:deep(.el-table td) {
  border-bottom: 1px solid #f1f3f5;
}

:deep(.el-table tbody tr) {
  transition: all 0.2s ease;
}

:deep(.el-table tbody tr:hover) {
  background-color: #f8f9fa !important;
  transform: scale(1.01);
}

/* Card Styling */
:deep(.el-card) {
  border-radius: 12px;
  border: none;
}

:deep(.el-card__body) {
  padding: 1.25rem;
}

/* Button Enhancements */
:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
}

:deep(.el-button:hover) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Dialog Styling */
:deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1.5rem;
  margin: 0;
}

:deep(.el-dialog__title) {
  color: white;
  font-weight: 600;
  font-size: 1.25rem;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
  font-size: 1.5rem;
}

:deep(.el-dialog__body) {
  padding: 2rem;
}

/* Tag Enhancements */
:deep(.el-tag) {
  font-weight: 500;
  padding: 0.375rem 0.875rem;
  border-radius: 20px;
}

/* Input & Select */
:deep(.el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 8px;
}

/* Pagination */
:deep(.el-pagination) {
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
}

:deep(.el-pagination button),
:deep(.el-pager li) {
  border-radius: 8px;
  margin: 0 0.25rem;
}

/* Loading */
:deep(.el-loading-mask) {
  border-radius: 12px;
}

/* Description List in Detail Dialog */
:deep(.el-descriptions) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-descriptions__body) {
  background: white;
}

:deep(.el-descriptions__label) {
  background-color: #f8f9fa !important;
  font-weight: 600 !important;
}

/* Responsive */
@media (max-width: 768px) {
  .stats-card {
    margin-bottom: 1rem;
  }
  
  :deep(.el-table__fixed),
  :deep(.el-table__fixed-right) {
    display: none;
  }
}

/* Animation */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stats-card {
  animation: fadeIn 0.3s ease-out;
}

/* Ensure text doesn't overflow */
.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Detail dialog avatar */
.user-detail :deep(.el-avatar) {
  border: 4px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
