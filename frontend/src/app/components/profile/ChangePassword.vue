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
    gap: 1.5rem;
    max-width: 600px;
}

/* Page Header */
.page-header-lux {
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
    border: 1px solid rgba(212, 175, 55, 0.2);
    border-radius: 20px;
    padding: 1.5rem 2rem;
}

.header-content {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.header-icon {
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: #0f0f0f;
}

.header-text h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.25rem;
}

.header-text p {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
}

/* Google Notice */
.google-notice-lux {
    background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 3rem 2rem;
    text-align: center;
}

.notice-icon {
    width: 80px;
    height: 80px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
}

.notice-icon i {
    font-size: 2.5rem;
    color: #d4af37;
}

.notice-content h4 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.75rem;
}

.notice-content p {
    color: rgba(255, 255, 255, 0.6);
    margin: 0 0 1.5rem;
    max-width: 400px;
    margin-left: auto;
    margin-right: auto;
    line-height: 1.6;
}

/* Form Card */
.form-card-lux {
    background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
    border: 1px solid rgba(212, 175, 55, 0.15);
    border-radius: 24px;
    overflow: hidden;
}

.form-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid rgba(212, 175, 55, 0.1);
    background: rgba(212, 175, 55, 0.03);
}

.form-icon {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.1) 100%);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    color: #d4af37;
}

.form-title h4 {
    font-size: 1.125rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.25rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.form-title p {
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
}

.form-body {
    padding: 2rem;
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
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

.form-label .required {
    color: #d4af37;
}

.input-wrapper {
    position: relative;
}

.input-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    font-size: 1.1rem;
    color: rgba(212, 175, 55, 0.6);
    z-index: 1;
}

.form-input {
    width: 100%;
    padding: 0.875rem 3rem 0.875rem 2.75rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    color: #fff;
    font-size: 0.95rem;
    transition: all 0.3s ease;
}

.form-input::placeholder {
    color: rgba(255, 255, 255, 0.3);
}

.form-input:focus {
    outline: none;
    border-color: rgba(212, 175, 55, 0.5);
    background: rgba(212, 175, 55, 0.05);
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.form-input.is-error {
    border-color: rgba(244, 67, 54, 0.5);
}

.toggle-password {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.4);
    cursor: pointer;
    padding: 0.25rem;
    transition: color 0.3s ease;
}

.toggle-password:hover {
    color: #d4af37;
}

.error-text {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: #f44336;
    margin-top: 0.25rem;
}

/* Password Strength */
.password-strength {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.5rem;
}

.strength-bar {
    flex: 1;
    height: 4px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
    overflow: hidden;
}

.strength-fill {
    height: 100%;
    border-radius: 2px;
    transition: all 0.3s ease;
}

.strength-fill.weak {
    background: #f44336;
}

.strength-fill.medium {
    background: #ff9800;
}

.strength-fill.strong {
    background: #8bc34a;
}

.strength-fill.very-strong {
    background: #4caf50;
}

.strength-text {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.strength-text.weak {
    color: #f44336;
}

.strength-text.medium {
    color: #ff9800;
}

.strength-text.strong {
    color: #8bc34a;
}

.strength-text.very-strong {
    color: #4caf50;
}

/* Security Tips */
.security-tips {
    margin-top: 2rem;
    padding: 1.25rem;
    background: rgba(212, 175, 55, 0.05);
    border: 1px solid rgba(212, 175, 55, 0.15);
    border-radius: 12px;
}

.security-tips h5 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    font-weight: 700;
    color: #d4af37;
    margin: 0 0 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.security-tips ul {
    margin: 0;
    padding-left: 1.25rem;
}

.security-tips li {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.85rem;
    margin-bottom: 0.5rem;
}

.security-tips li:last-child {
    margin-bottom: 0;
}

.form-actions {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
}

/* Buttons */
.btn-lux {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 12px;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.3s ease;
    border: none;
    text-decoration: none;
}

.btn-lux:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-outline {
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.8);
}

.btn-outline:hover:not(:disabled) {
    border-color: rgba(212, 175, 55, 0.5);
    color: #d4af37;
}

.btn-gold {
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    color: #0f0f0f;
    box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.btn-gold:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
}

.btn-lg {
    padding: 1rem 2rem;
    font-size: 1rem;
    width: 100%;
}

/* Toast Notifications */
:global(.toast-notification-lux) {
    position: fixed;
    top: 2rem;
    right: 2rem;
    background: #1a1a1a;
    border: 1px solid rgba(212, 175, 55, 0.3);
    padding: 1rem 1.5rem;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: 600;
    z-index: 9999;
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.3s ease;
    color: #fff;
}

:global(.toast-notification-lux.show) {
    opacity: 1;
    transform: translateX(0);
}

:global(.toast-notification-lux.toast-success) {
    border-left: 4px solid #4caf50;
}

:global(.toast-notification-lux.toast-success i) {
    color: #4caf50;
    font-size: 1.25rem;
}

:global(.toast-notification-lux.toast-error) {
    border-left: 4px solid #f44336;
}

:global(.toast-notification-lux.toast-error i) {
    color: #f44336;
    font-size: 1.25rem;
}

/* Responsive */
@media (max-width: 768px) {
    .form-body {
        padding: 1.5rem;
    }

    .security-tips {
        padding: 1rem;
    }
}
</style>
