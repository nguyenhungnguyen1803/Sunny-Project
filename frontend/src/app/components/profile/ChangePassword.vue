<template>
    <div class="change-password-lux">
        <!-- Page Header -->
        <div class="page-header-lux">
            <div class="header-content">
                <div class="header-icon">
                    <i class="bi bi-shield-lock-fill"></i>
                </div>
                <div class="header-text">
                    <h2>Đổi Mật Khẩu</h2>
                    <p>Bảo mật tài khoản của bạn</p>
                </div>
            </div>
        </div>

        <!-- Google Account Notice -->
        <div v-if="user?.provider === 'GOOGLE'" class="google-notice-lux">
            <div class="notice-icon">
                <i class="bi bi-google"></i>
            </div>
            <div class="notice-content">
                <h4>Tài khoản Google</h4>
                <p>Tài khoản của bạn được liên kết với Google. Vui lòng quản lý mật khẩu trực tiếp tại cài đặt tài khoản Google của bạn.</p>
                <a href="https://myaccount.google.com/security" target="_blank" class="btn-lux btn-outline">
                    <i class="bi bi-box-arrow-up-right"></i>
                    Đến Google Account
                </a>
            </div>
        </div>

        <!-- Password Form -->
        <div v-else class="form-card-lux">
            <div class="form-header">
                <div class="form-icon">
                    <i class="bi bi-key-fill"></i>
                </div>
                <div class="form-title">
                    <h4>Thay Đổi Mật Khẩu</h4>
                    <p>Cập nhật mật khẩu định kỳ để bảo vệ tài khoản</p>
                </div>
            </div>

            <form @submit.prevent="handleChangePassword" class="form-body">
                <div class="form-stack">
                    <!-- Current Password -->
                    <div class="form-group">
                        <label class="form-label">
                            Mật khẩu hiện tại <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-lock input-icon"></i>
                            <input 
                                v-model="passwordForm.currentPassword"
                                :type="showCurrentPassword ? 'text' : 'password'" 
                                class="form-input" 
                                placeholder="Nhập mật khẩu hiện tại"
                                required
                            />
                            <button 
                                type="button"
                                class="toggle-password"
                                @click="showCurrentPassword = !showCurrentPassword">
                                <i :class="showCurrentPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                            </button>
                        </div>
                    </div>

                    <!-- New Password -->
                    <div class="form-group">
                        <label class="form-label">
                            Mật khẩu mới <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-lock-fill input-icon"></i>
                            <input 
                                v-model="passwordForm.newPassword"
                                :type="showNewPassword ? 'text' : 'password'" 
                                class="form-input" 
                                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                                required
                                minlength="6"
                            />
                            <button 
                                type="button"
                                class="toggle-password"
                                @click="showNewPassword = !showNewPassword">
                                <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                            </button>
                        </div>
                        <!-- Password Strength -->
                        <div class="password-strength" v-if="passwordForm.newPassword">
                            <div class="strength-bar">
                                <div 
                                    class="strength-fill" 
                                    :class="passwordStrength.class"
                                    :style="{ width: passwordStrength.width }">
                                </div>
                            </div>
                            <span class="strength-text" :class="passwordStrength.class">
                                {{ passwordStrength.text }}
                            </span>
                        </div>
                    </div>

                    <!-- Confirm Password -->
                    <div class="form-group">
                        <label class="form-label">
                            Xác nhận mật khẩu mới <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-shield-check input-icon"></i>
                            <input 
                                v-model="passwordForm.confirmPassword"
                                :type="showConfirmPassword ? 'text' : 'password'" 
                                class="form-input" 
                                :class="{ 'is-error': passwordMismatch }"
                                placeholder="Nhập lại mật khẩu mới"
                                required
                            />
                            <button 
                                type="button"
                                class="toggle-password"
                                @click="showConfirmPassword = !showConfirmPassword">
                                <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                            </button>
                        </div>
                        <span v-if="passwordMismatch" class="error-text">
                            <i class="bi bi-exclamation-circle"></i>
                            Mật khẩu xác nhận không khớp
                        </span>
                    </div>
                </div>

                <!-- Security Tips -->
                <div class="security-tips">
                    <h5>
                        <i class="bi bi-lightbulb"></i>
                        Mẹo bảo mật
                    </h5>
                    <ul>
                        <li>Sử dụng ít nhất 8 ký tự</li>
                        <li>Kết hợp chữ hoa, chữ thường và số</li>
                        <li>Thêm ký tự đặc biệt (!@#$%...)</li>
                        <li>Không sử dụng thông tin cá nhân</li>
                    </ul>
                </div>

                <!-- Submit Button -->
                <div class="form-actions">
                    <button 
                        type="submit" 
                        class="btn-lux btn-gold btn-lg"
                        :disabled="isSubmitting || passwordMismatch">
                        <i class="bi bi-shield-check" v-if="!isSubmitting"></i>
                        <span class="spinner-border spinner-border-sm" v-else></span>
                        {{ isSubmitting ? 'Đang xử lý...' : 'Đổi Mật Khẩu' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import axios from 'axios';
import useStore from '../../store/index';

const { user } = useStore();

// State
const isSubmitting = ref(false);
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// Form
const passwordForm = reactive({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
});

// Computed
const passwordMismatch = computed(() => {
    return passwordForm.confirmPassword && 
           passwordForm.newPassword !== passwordForm.confirmPassword;
});

const passwordStrength = computed(() => {
    const password = passwordForm.newPassword;
    if (!password) return { width: '0%', class: '', text: '' };

    let score = 0;
    
    // Length
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    if (score <= 2) {
        return { width: '25%', class: 'weak', text: 'Yếu' };
    } else if (score <= 4) {
        return { width: '50%', class: 'medium', text: 'Trung bình' };
    } else if (score <= 5) {
        return { width: '75%', class: 'strong', text: 'Mạnh' };
    } else {
        return { width: '100%', class: 'very-strong', text: 'Rất mạnh' };
    }
});

// Methods
const handleChangePassword = async () => {
    if (passwordMismatch.value) {
        showNotification('Mật khẩu xác nhận không khớp', 'error');
        return;
    }

    if (passwordForm.newPassword.length < 6) {
        showNotification('Mật khẩu mới phải có ít nhất 6 ký tự', 'error');
        return;
    }

    isSubmitting.value = true;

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
            showNotification('Đổi mật khẩu thành công!', 'success');
            resetForm();
        }
    } catch (error) {
        console.error('Change password error:', error);
        showNotification(
            error.response?.data?.message || 'Không thể đổi mật khẩu. Vui lòng thử lại!',
            'error'
        );
    } finally {
        isSubmitting.value = false;
    }
};

const resetForm = () => {
    passwordForm.currentPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
};

const showNotification = (message, type = 'success') => {
    const notification = document.createElement('div');
    notification.className = `toast-notification-lux toast-${type}`;
    notification.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-circle-fill'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
};
</script>

<style scoped>
.change-password-lux {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    max-width: 600px;
}

/* Page Header */
.page-header-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 20px;
    padding: 1.5rem 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.header-content {
    display: flex;
    align-items: center;
    gap: 1.5rem;
}

.header-icon {
    width: 60px;
    height: 60px;
    background: #1a1a1a;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.75rem;
    color: #fff;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.header-text h2 {
    font-size: 1.5rem;
    font-weight: 800;
    color: #1a1a1a;
    margin: 0 0 0.25rem;
}

.header-text p {
    font-size: 0.9rem;
    color: #666;
    margin: 0;
}

/* Google Notice */
.google-notice-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    padding: 3rem 2rem;
    text-align: center;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.notice-icon {
    width: 80px;
    height: 80px;
    background: #f8f9fa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
}

.notice-icon i {
    font-size: 2.5rem;
    color: #adb5bd;
}

.notice-content h4 {
    font-size: 1.25rem;
    font-weight: 800;
    color: #1a1a1a;
    margin-bottom: 0.75rem;
}

.notice-content p {
    color: #666;
    margin-bottom: 2rem;
    max-width: 400px;
    margin-inline: auto;
    line-height: 1.6;
}

/* Form Card */
.form-card-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.form-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    background: #fafafa;
}

.form-icon {
    width: 44px;
    height: 44px;
    background: #1a1a1a;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    color: #fff;
}

.form-title h4 {
    font-size: 1.1rem;
    font-weight: 800;
    color: #1a1a1a;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.form-title p {
    font-size: 0.85rem;
    color: #666;
    margin: 0;
}

.form-body {
    padding: 2.5rem;
}

.form-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.form-label {
    font-size: 0.8rem;
    font-weight: 800;
    color: #1a1a1a;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.required { color: var(--sunny-primary, #28a745); }

.input-wrapper {
    position: relative;
}

.input-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #adb5bd;
}

.form-input {
    width: 100%;
    padding: 0.875rem 3.5rem 0.875rem 2.75rem;
    background: #fdfdfd;
    border: 1.5px solid #eee;
    border-radius: 12px;
    color: #1a1a1a;
    font-weight: 600;
    transition: all 0.2s;
}

.form-input:focus {
    border-color: #1a1a1a;
    background: #fff;
    outline: none;
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.05);
}

.form-input.is-error {
    border-color: #dc3545;
}

.toggle-password {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: #adb5bd;
    cursor: pointer;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
}

.toggle-password:hover { color: #1a1a1a; }

.error-text {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.8rem;
    color: #dc3545;
    font-weight: 600;
}

/* Password Strength */
.password-strength {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-top: 0.5rem;
}

.strength-bar {
    flex: 1;
    height: 6px;
    background: #eee;
    border-radius: 100px;
    overflow: hidden;
}

.strength-fill {
    height: 100%;
    border-radius: 100px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.strength-fill.weak { background: #ff4d4f; }
.strength-fill.medium { background: #faad14; }
.strength-fill.strong { background: #52c41a; }
.strength-fill.very-strong { background: #237804; }

.strength-text {
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    min-width: 60px;
    text-align: right;
}

.strength-text.weak { color: #ff4d4f; }
.strength-text.medium { color: #faad14; }
.strength-text.strong { color: #52c41a; }
.strength-text.very-strong { color: #237804; }

/* Security Tips */
.security-tips {
    margin: 2rem 0;
    padding: 1.5rem;
    background: #f8f9fa;
    border-radius: 16px;
    border-left: 4px solid #1a1a1a;
}

.security-tips h5 {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.85rem;
    font-weight: 800;
    color: #1a1a1a;
    margin-bottom: 1rem;
    text-transform: uppercase;
}

.security-tips ul {
    margin: 0;
    padding-left: 1.25rem;
    list-style-type: none;
}

.security-tips li {
    position: relative;
    color: #666;
    font-size: 0.85rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
}

.security-tips li::before {
    content: '•';
    position: absolute;
    left: -1.25rem;
    color: #adb5bd;
}

.form-actions {
    margin-top: 2.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid rgba(0, 0, 0, 0.05);
}

/* Buttons */
.btn-lux {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 12px;
    font-weight: 700;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    text-decoration: none;
}

.btn-outline {
    background: #fff;
    border: 1.5px solid #ddd;
    color: #1a1a1a;
}

.btn-outline:hover {
    border-color: #1a1a1a;
    background: #f8f9fa;
}

.btn-gold {
    background: #1a1a1a;
    color: #fff;
}

.btn-gold:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.15);
}

.btn-lg {
    width: 100%;
    padding: 1.1rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

@media (max-width: 768px) {
    .form-body { padding: 1.5rem; }
    .page-header-lux { padding: 1.25rem 1.5rem; }
}
</style>
