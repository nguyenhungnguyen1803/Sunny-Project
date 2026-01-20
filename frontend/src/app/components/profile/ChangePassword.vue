<script setup>
import { reactive, ref } from 'vue';
import { userService } from '../../../services/userService';
import { useToast } from 'vue-toastification';

const toast = useToast();

const passwordForm = reactive({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
});

const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const isLoading = ref(false);

const errors = reactive({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
});

const validateForm = () => {
    // Reset errors
    errors.currentPassword = '';
    errors.newPassword = '';
    errors.confirmPassword = '';

    let isValid = true;

    // Validate current password
    if (!passwordForm.currentPassword) {
        errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
        isValid = false;
    }

    // Validate new password
    if (!passwordForm.newPassword) {
        errors.newPassword = 'Vui lòng nhập mật khẩu mới';
        isValid = false;
    } else if (passwordForm.newPassword.length < 6) {
        errors.newPassword = 'Mật khẩu phải có ít nhất 6 ký tự';
        isValid = false;
    }

    // Validate confirm password
    if (!passwordForm.confirmPassword) {
        errors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới';
        isValid = false;
    } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        errors.confirmPassword = 'Mật khẩu xác nhận không khớp';
        isValid = false;
    }

    return isValid;
};

const handleSubmit = async () => {
    if (!validateForm()) {
        return;
    }

    isLoading.value = true;

    try {
        const response = await userService.changePassword({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
            confirmPassword: passwordForm.confirmPassword
        });

        if (response.success) {
            toast.success(response.message || 'Đổi mật khẩu thành công!');
            resetForm();
        } else {
            toast.error(response.message || 'Đổi mật khẩu thất bại!');
        }
    } catch (error) {
        console.error('Change password error:', error);
        // Backend errors might come in error.message
        toast.error(error.message || 'Đã có lỗi xảy ra!');
    } finally {
        isLoading.value = false;
    }
};

const resetForm = () => {
    passwordForm.currentPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
    errors.currentPassword = '';
    errors.newPassword = '';
    errors.confirmPassword = '';
    showCurrentPassword.value = false;
    showNewPassword.value = false;
    showConfirmPassword.value = false;
};
</script>

<template>
    <div class="profile-content">
        <div class="content-header">
            <h3 class="content-title">
                <i class="bi bi-lock me-2"></i>
                Change Password
            </h3>
            <p class="content-subtitle">Thay đổi mật khẩu của bạn</p>
        </div>

        <div class="password-form-container">
            <el-form :model="passwordForm" label-position="top" @submit.prevent="handleSubmit">
                <!-- Current Password -->
                <el-form-item 
                    label="Mật khẩu hiện tại" 
                    required
                    :error="errors.currentPassword"
                >
                    <div class="password-input-wrapper">
                        <el-input 
                            v-model="passwordForm.currentPassword"
                            :type="showCurrentPassword ? 'text' : 'password'"
                            placeholder="Nhập mật khẩu hiện tại"
                            size="large"
                            @input="errors.currentPassword = ''"
                        />
                        <button 
                            type="button"
                            class="password-toggle"
                            @click="showCurrentPassword = !showCurrentPassword"
                        >
                            <i :class="showCurrentPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                        </button>
                    </div>
                </el-form-item>

                <!-- New Password -->
                <el-form-item 
                    label="Mật khẩu mới" 
                    required
                    :error="errors.newPassword"
                >
                    <div class="password-input-wrapper">
                        <el-input 
                            v-model="passwordForm.newPassword"
                            :type="showNewPassword ? 'text' : 'password'"
                            placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                            size="large"
                            @input="errors.newPassword = ''"
                        />
                        <button 
                            type="button"
                            class="password-toggle"
                            @click="showNewPassword = !showNewPassword"
                        >
                            <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                        </button>
                    </div>
                    <small class="form-text text-muted">
                        Mật khẩu phải có ít nhất 6 ký tự
                    </small>
                </el-form-item>

                <!-- Confirm Password -->
                <el-form-item 
                    label="Xác nhận mật khẩu mới" 
                    required
                    :error="errors.confirmPassword"
                >
                    <div class="password-input-wrapper">
                        <el-input 
                            v-model="passwordForm.confirmPassword"
                            :type="showConfirmPassword ? 'text' : 'password'"
                            placeholder="Nhập lại mật khẩu mới"
                            size="large"
                            @input="errors.confirmPassword = ''"
                        />
                        <button 
                            type="button"
                            class="password-toggle"
                            @click="showConfirmPassword = !showConfirmPassword"
                        >
                            <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                        </button>
                    </div>
                </el-form-item>

                <!-- Action Buttons -->
                <div class="form-actions">
                    <button 
                        type="submit"
                        class="btn btn-primary btn-lg"
                        :disabled="isLoading"
                        @click.prevent="handleSubmit"
                    >
                        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                        <i v-else class="bi bi-check-circle me-2"></i>
                        {{ isLoading ? 'Đang xử lý...' : 'Đổi mật khẩu' }}
                    </button>
                    <button 
                        type="button"
                        class="btn btn-outline-secondary btn-lg"
                        :disabled="isLoading"
                        @click="resetForm"
                    >
                        <i class="bi bi-x-circle me-2"></i>
                        Hủy
                    </button>
                </div>
            </el-form>

            <!-- Info Box -->
            <div class="info-box mt-4">
                <i class="bi bi-info-circle me-2"></i>
                <div>
                    <strong>Lưu ý:</strong>
                    <ul>
                        <li>Mật khẩu mới phải có ít nhất 6 ký tự</li>
                        <li>Nên sử dụng kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt</li>
                        <li>Không sử dụng mật khẩu quá đơn giản</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.profile-content {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 2rem;
}

.content-header {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 2px solid #f0f0f0;
}

.content-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: #2d3748;
    margin: 0 0 0.5rem 0;
    display: flex;
    align-items: center;
}

.content-subtitle {
    color: #718096;
    margin: 0;
    font-size: 0.95rem;
}

.password-form-container {
    max-width: 600px;
}

.password-input-wrapper {
    position: relative;
}

.password-toggle {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: #718096;
    cursor: pointer;
    padding: 0.5rem;
    font-size: 1.2rem;
    z-index: 10;
}

.password-toggle:hover {
    color: #667eea;
}

.form-text {
    display: block;
    margin-top: 0.5rem;
    font-size: 0.875rem;
}

.form-actions {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 2px solid #e2e8f0;
    display: flex;
    gap: 1rem;
}

.btn-lg {
    padding: 0.75rem 2rem;
    font-weight: 600;
}

/* Info Box */
.info-box {
    background: #f0f8ff;
    border-left: 4px solid #667eea;
    padding: 1.5rem;
    border-radius: 6px;
    display: flex;
    align-items: flex-start;
}

.info-box i {
    color: #667eea;
    font-size: 1.5rem;
    flex-shrink: 0;
}

.info-box ul {
    margin: 0.5rem 0 0 0;
    padding-left: 1.5rem;
}

.info-box li {
    margin-bottom: 0.25rem;
    color: #4a5568;
}

/* Element Plus Form Customization */
:deep(.el-form-item__label) {
    font-weight: 600;
    color: #2d3748;
}

:deep(.el-input__wrapper) {
    padding-right: 50px;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-content {
        padding: 1.5rem;
    }

    .form-actions {
        flex-direction: column;
    }

    .btn-lg {
        width: 100%;
    }
}
</style>
