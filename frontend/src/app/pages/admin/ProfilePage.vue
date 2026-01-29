<template>
  <div class="profile-page container-fluid py-4">
    <!-- Header -->
    <div class="mb-4">
      <h2 class="h3 fw-bold mb-1">Hồ sơ cá nhân</h2>
      <p class="text-muted mb-0">Quản lý thông tin cá nhân và bảo mật tài khoản</p>
    </div>

    <div class="row g-4">
      <!-- Profile Information Card -->
      <div class="col-12 col-lg-8">
        <el-card shadow="hover" class="border-0 shadow-sm">
          <template #header>
            <div class="d-flex align-items-center">
              <el-icon :size="20" class="me-2"><User /></el-icon>
              <span class="fw-bold">Thông tin cá nhân</span>
            </div>
          </template>

          <el-form
            ref="profileFormRef"
            :model="profileForm"
            :rules="profileRules"
            label-width="140px"
            label-position="left"
            @submit.prevent="handleUpdateProfile"
          >
            <!-- Avatar Display -->
            <el-form-item label="Avatar">
              <el-avatar :size="80" :src="user?.avatarUrl">
                {{ getInitials(user?.firstName, user?.lastName) }}
              </el-avatar>
            </el-form-item>

            <!-- Role & Provider -->
            <el-form-item label="Vai trò">
              <el-tag :type="getRoleType(user?.role)" effect="dark">
                {{ getRoleLabel(user?.role) }}
              </el-tag>
              <el-tag :type="user?.provider === 'GOOGLE' ? 'danger' : 'info'" effect="plain" class="ms-2">
                {{ user?.provider }}
              </el-tag>
            </el-form-item>

            <!-- First Name -->
            <el-form-item label="Họ" prop="firstName">
              <el-input
                v-model="profileForm.firstName"
                placeholder="Nhập họ của bạn"
                size="large"
                clearable
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- Last Name -->
            <el-form-item label="Tên" prop="lastName">
              <el-input
                v-model="profileForm.lastName"
                placeholder="Nhập tên của bạn"
                size="large"
                clearable
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- Email -->
            <el-form-item label="Email" prop="email">
              <el-input
                v-model="profileForm.email"
                placeholder="email@example.com"
                size="large"
                :disabled="user?.provider === 'GOOGLE'"
                clearable
              >
                <template #prefix>
                  <el-icon><Message /></el-icon>
                </template>
              </el-input>
              <div v-if="user?.provider === 'GOOGLE'" class="text-muted small mt-1">
                Tài khoản Google không thể thay đổi email
              </div>
            </el-form-item>

            <!-- Phone -->
            <el-form-item label="Số điện thoại" prop="phone">
              <el-input
                v-model="profileForm.phone"
                placeholder="0123456789 (không bắt buộc)"
                size="large"
                clearable
              >
                <template #prefix>
                  <el-icon><Phone /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- Submit Button -->
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                :loading="updating"
                @click="handleUpdateProfile"
              >
                <el-icon class="me-1"><Edit /></el-icon>
                Cập nhật thông tin
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- Change Password Card -->
      <div class="col-12 col-lg-4">
        <el-card shadow="hover" class="border-0 shadow-sm">
          <template #header>
            <div class="d-flex align-items-center">
              <el-icon :size="20" class="me-2"><Lock /></el-icon>
              <span class="fw-bold">Đổi mật khẩu</span>
            </div>
          </template>

          <template v-if="user?.provider === 'GOOGLE'">
            <el-alert
              title="Tài khoản Google"
              type="info"
              :closable="false"
              show-icon
            >
              Tài khoản đăng nhập qua Google không thể đổi mật khẩu
            </el-alert>
          </template>

          <template v-else>
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              @submit.prevent="handleChangePassword"
            >
              <!-- Current Password -->
              <el-form-item label="" prop="currentPassword">
                <el-input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  placeholder="Mật khẩu hiện tại"
                  size="large"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <!-- New Password -->
              <el-form-item label="" prop="newPassword">
                <el-input
                  v-model="passwordForm.newPassword"
                  type="password"
                  placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                  size="large"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <!-- Confirm Password -->
              <el-form-item label="" prop="confirmPassword">
                <el-input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  placeholder="Xác nhận mật khẩu mới"
                  size="large"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <!-- Submit Button -->
              <el-form-item>
                <el-button
                  type="warning"
                  size="large"
                  class="w-100"
                  :loading="changingPassword"
                  @click="handleChangePassword"
                >
                  <el-icon class="me-1"><Key /></el-icon>
                  Đổi mật khẩu
                </el-button>
              </el-form-item>
            </el-form>
          </template>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';
import { User, Message, Phone, Lock, Edit, Key } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

// State
const user = ref(null);
const updating = ref(false);
const changingPassword = ref(false);
const profileFormRef = ref(null);
const passwordFormRef = ref(null);

// Profile form
const profileForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: ''
});

// Password form
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// Validation rules
const validateEmail = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Email không được để trống'));
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('Email không hợp lệ'));
  } else {
    callback();
  }
};

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('Vui lòng xác nhận mật khẩu'));
  } else if (value !== passwordForm.newPassword) {
    callback(new Error('Mật khẩu không khớp'));
  } else {
    callback();
  }
};

const profileRules = {
  firstName: [{ required: true, message: 'Họ không được để trống', trigger: 'blur' }],
  lastName: [{ required: true, message: 'Tên không được để trống', trigger: 'blur' }],
  email: [{ validator: validateEmail, trigger: 'blur' }]
};

const passwordRules = {
  currentPassword: [{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại', trigger: 'blur' }],
  newPassword: [
    { required: true, message: 'Vui lòng nhập mật khẩu mới', trigger: 'blur' },
    { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự', trigger: 'blur' }
  ],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
};

// Fetch user profile
const fetchProfile = async () => {
  try {
    const response = await axios.get('http://localhost:8080/api/users/profile', {
      withCredentials: true
    });
    
    if (response.data.success) {
      user.value = response.data.user;
      // Populate form
      profileForm.firstName = user.value.firstName || '';
      profileForm.lastName = user.value.lastName || '';
      profileForm.email = user.value.email || '';
      profileForm.phone = user.value.phone || '';
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
    ElMessage.error(error.response?.data?.message || 'Không thể tải thông tin người dùng');
  }
};

// Update profile
const handleUpdateProfile = async () => {
  if (!profileFormRef.value) return;

  await profileFormRef.value.validate(async (valid) => {
    if (!valid) return;

    updating.value = true;
    try {
      const response = await axios.put(
        'http://localhost:8080/api/users/profile',
        {
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          email: profileForm.email,
          phone: profileForm.phone
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        user.value = response.data.user;
        
        // Update localStorage
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = {
          ...currentUser,
          firstName: user.value.firstName,
          lastName: user.value.lastName,
          email: user.value.email,
          phone: user.value.phone
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        ElMessage.success('Cập nhật thông tin thành công!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      ElMessage.error(error.response?.data?.message || 'Không thể cập nhật thông tin');
    } finally {
      updating.value = false;
    }
  });
};

// Change password
const handleChangePassword = async () => {
  if (!passwordFormRef.value) return;

  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return;

    changingPassword.value = true;
    try {
      const response = await axios.post(
        'http://localhost:8080/api/users/change-password',
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
          confirmPassword: passwordForm.confirmPassword
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        ElMessage.success('Đổi mật khẩu thành công!');
        // Reset form
        passwordForm.currentPassword = '';
        passwordForm.newPassword = '';
        passwordForm.confirmPassword = '';
        passwordFormRef.value?.resetFields();
      }
    } catch (error) {
      console.error('Error changing password:', error);
      ElMessage.error(error.response?.data?.message || 'Không thể đổi mật khẩu');
    } finally {
      changingPassword.value = false;
    }
  });
};

// Helper functions
const getInitials = (firstName, lastName) => {
  if (!firstName && !lastName) return 'U';
  const first = firstName?.charAt(0) || '';
  const last = lastName?.charAt(0) || '';
  return (first + last).toUpperCase();
};

const getRoleType = (role) => {
  const types = { ADMIN: 'danger', STAFF: 'warning', CUSTOMER: 'success' };
  return types[role] || '';
};

const getRoleLabel = (role) => {
  const labels = { ADMIN: 'Admin', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' };
  return labels[role] || role;
};

// Lifecycle
onMounted(() => {
  fetchProfile();
});
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f8f9fa;
}

.el-card {
  border-radius: 12px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
