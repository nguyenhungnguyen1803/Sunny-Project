<template>
  <div class="profile-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="row align-items-end">
        <div class="col-md-8">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-person-badge text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Hồ Sơ Thành Viên</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Danh Tính & Bảo Mật Hệ Thống</p>
        </div>
      </div>
    </div>

    <div class="row g-4">
      <!-- Profile Information -->
      <div class="col-lg-8">
        <div class="lux-data-card p-5">
          <div class="section-header-lux mb-5">
            <h5 class="fw-800 text-main mb-1 text-uppercase ls-wide">Thông Tin Định Danh</h5>
            <p class="text-muted x-small">Dữ liệu cá nhân được mã hóa và bảo mật</p>
          </div>

          <el-form
            ref="profileFormRef"
            :model="profileForm"
            :rules="profileRules"
            label-position="top"
            class="lux-form-grid"
          >
            <!-- Avatar Header -->
            <div class="profile-avatar-giant mb-5 text-center text-lg-start">
              <div class="avatar-wrap">
                <el-avatar :size="120" :src="user?.avatarUrl">
                  {{ getInitials(user?.firstName, user?.lastName) }}
                </el-avatar>
                <div class="avatar-edit-btn"><i class="bi bi-camera"></i></div>
              </div>
              <div class="avatar-info mt-3">
                <span class="lux-role-badge" :class="user?.role?.toLowerCase()">{{ getRoleLabel(user?.role) }}</span>
                <span class="text-muted ms-2 x-small fw-800 ls-wide">{{ user?.provider }} ACCOUNT</span>
              </div>
            </div>

            <div class="row g-4">
              <div class="col-md-6">
                <el-form-item label="Họ" prop="firstName" class="lux-form-item">
                  <el-input v-model="profileForm.firstName" placeholder="Nhập họ..." />
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Tên" prop="lastName" class="lux-form-item">
                  <el-input v-model="profileForm.lastName" placeholder="Nhập tên..." />
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Địa chỉ Email" prop="email" class="lux-form-item">
                  <el-input v-model="profileForm.email" :disabled="user?.provider === 'GOOGLE'" />
                  <span v-if="user?.provider === 'GOOGLE'" class="x-small text-muted mt-2 fw-600">Đăng ký qua Google - Không thể đổi email</span>
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Số điện thoại" prop="phone" class="lux-form-item">
                  <el-input v-model="profileForm.phone" placeholder="0xxx xxx xxx" />
                </el-form-item>
              </div>
            </div>

            <div class="mt-5 pt-4 border-top">
              <button 
                class="lux-primary-btn" 
                @click="handleUpdateProfile"
                :disabled="updating"
              >
                <i class="bi bi-shield-check me-2"></i>
                {{ updating ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI' }}
              </button>
            </div>
          </el-form>
        </div>
      </div>

      <!-- Security Section -->
      <div class="col-lg-4">
        <div class="lux-data-card p-5 h-100">
          <div class="section-header-lux mb-5">
            <h5 class="fw-800 text-main mb-1 text-uppercase ls-wide">Bảo Mật Tài Khoản</h5>
            <p class="text-muted x-small">Cập nhật mật khẩu định kỳ để bảo vệ tài khoản</p>
          </div>

          <div v-if="user?.provider === 'GOOGLE'" class="lux-google-alert">
            <i class="bi bi-google mb-3 d-block fs-2"></i>
            <h6 class="fw-800 mb-1">GOOGLE OAUTH</h6>
            <p class="text-muted x-small mb-0">Tài khoản này được liên kết với Google. Quản lý mật khẩu trực tiếp tại Google Account Settings.</p>
          </div>

          <el-form
            v-else
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-position="top"
          >
            <el-form-item label="Mật khẩu hiện tại" prop="currentPassword" class="lux-form-item">
              <el-input v-model="passwordForm.currentPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="Mật khẩu mới" prop="newPassword" class="lux-form-item">
              <el-input v-model="passwordForm.newPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="Xác nhận mật khẩu" prop="confirmPassword" class="lux-form-item">
              <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
            </el-form-item>

            <div class="mt-5">
              <button 
                class="lux-secondary-btn w-100"
                @click="handleChangePassword"
                :disabled="changingPassword"
              >
                <i class="bi bi-key-fill me-2"></i>
                {{ changingPassword ? 'ĐANG ĐỔI...' : 'ĐỔI MẬT KHẨU' }}
              </button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import api from '../../../services/axios';
import { User, Message, Phone, Lock, Edit, Key } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const user = ref(null);
const updating = ref(false);
const changingPassword = ref(false);
const profileFormRef = ref(null);
const passwordFormRef = ref(null);

const profileForm = reactive({ firstName: '', lastName: '', email: '', phone: '' });
const passwordForm = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' });

const profileRules = {
  firstName: [{ required: true, message: 'Nhập họ', trigger: 'blur' }],
  lastName: [{ required: true, message: 'Nhập tên', trigger: 'blur' }],
  email: [{ required: true, type: 'email', message: 'Email không hợp lệ', trigger: 'blur' }]
};

const passwordRules = {
  currentPassword: [{ required: true, message: 'Nhập mật khẩu hiện tại', trigger: 'blur' }],
  newPassword: [{ required: true, message: 'Nhập mật khẩu mới', trigger: 'blur' }, { min: 6, message: 'Tối thiểu 6 ký tự', trigger: 'blur' }],
  confirmPassword: [{
    required: true,
    validator: (rule, value, callback) => {
      if (value !== passwordForm.newPassword) callback(new Error('Mật khẩu không khớp'));
      else callback();
    },
    trigger: 'blur'
  }]
};

const fetchProfile = async () => {
  try {
    const response = await api.get('/users/profile');
    if (response.data.success) {
      user.value = response.data.user;
      Object.assign(profileForm, {
        firstName: user.value.firstName || '',
        lastName: user.value.lastName || '',
        email: user.value.email || '',
        phone: user.value.phone || ''
      });
    }
  } catch (error) {
    ElMessage.error('Không thể tải thông tin hồ sơ');
  }
};

const handleUpdateProfile = async () => {
  if (!profileFormRef.value) return;
  await profileFormRef.value.validate(async (valid) => {
    if (!valid) return;
    updating.value = true;
    try {
      const response = await api.put('/users/profile', profileForm);
      if (response.data.success) {
        user.value = response.data.user;
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...currentUser, ...profileForm }));
        ElMessage.success('Hồ sơ đã được cập nhật thành công');
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Cập nhật thất bại');
    } finally { updating.value = false; }
  });
};

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return;
  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return;
    changingPassword.value = true;
    try {
      const response = await api.post('/users/change-password', passwordForm);
      if (response.data.success) {
        ElMessage.success('Mật khẩu đã được thay đổi');
        passwordFormRef.value.resetFields();
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Không thể đổi mật khẩu');
    } finally { changingPassword.value = false; }
  });
};

const getInitials = (f, l) => (f?.charAt(0) || '') + (l?.charAt(0) || '');
const getRoleLabel = (r) => ({ ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' }[r] || r);

onMounted(fetchProfile);
</script>

<style scoped>
.profile-lux {
  padding: 2rem;
  background: #fdfdfd;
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
.x-small { font-size: 0.65rem; }

.lux-data-card {
  background: white; border-radius: 30px; border: 1px solid rgba(0,0,0,0.04);
  box-shadow: 0 15px 45px rgba(0,0,0,0.02);
}

.avatar-wrap {
  position: relative; display: inline-block;
}
.avatar-edit-btn {
  position: absolute; bottom: 5px; right: 5px; width: 32px; height: 32px;
  background: #1a1a1a; color: white; border-radius: 50%; display: flex;
  align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  cursor: pointer; border: 2px solid white;
}

.lux-role-badge {
  padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.7rem; font-weight: 800;
  text-transform: uppercase; letter-spacing: 0.05em;
}
.lux-role-badge.admin { background: #fee2e2; color: #dc2626; }
.lux-role-badge.staff { background: #fef3c7; color: #d97706; }

.lux-form-item :deep(.el-form-item__label) {
  font-weight: 800 !important; color: #1a1a1a !important; font-size: 0.75rem !important;
  text-transform: uppercase !important; letter-spacing: 0.05em !important; margin-bottom: 8px !important;
}

.lux-form-item :deep(.el-input__wrapper) {
  border-radius: 12px !important; background: #f8f9fa !important; border: 1px solid #eee !important;
  box-shadow: none !important; padding: 0.4rem 1rem !important;
}

.lux-primary-btn {
  background: #1a1a1a; color: white; border: none; padding: 1rem 2.5rem;
  border-radius: 15px; font-weight: 800; letter-spacing: 0.05em; transition: all 0.3s;
}
.lux-primary-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(0,0,0,0.15); }

.lux-secondary-btn {
  background: white; color: #1a1a1a; border: 2px solid #1a1a1a; padding: 1rem;
  border-radius: 15px; font-weight: 800; transition: all 0.3s;
}
.lux-secondary-btn:hover { background: #1a1a1a; color: white; }

.lux-google-alert {
  background: #fcfcfc; border: 2px dashed #eee; border-radius: 20px; padding: 2.5rem;
  text-align: center;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.165, 0.84, 0.44, 1); }
</style>
