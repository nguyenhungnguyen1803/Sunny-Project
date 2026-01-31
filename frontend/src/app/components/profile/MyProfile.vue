<template>
    <div class="my-profile-lux">
        <!-- Page Header -->
        <div class="page-header-lux">
            <div class="header-content">
                <div class="header-icon">
                    <i class="bi bi-person-badge-fill"></i>
                </div>
                <div class="header-text">
                    <h2>Hồ Sơ Cá Nhân</h2>
                    <p>Quản lý thông tin tài khoản của bạn</p>
                </div>
            </div>
        </div>

        <!-- Profile Card -->
        <div class="profile-card-lux">
            <!-- Avatar Section -->
            <div class="avatar-section-lux">
                <div class="avatar-container">
                    <div class="avatar-wrapper" @click="triggerFileInput">
                        <div v-if="previewAvatar || user?.avatarUrl" 
                             class="avatar-image"
                             :style="{ backgroundImage: `url(${previewAvatar || user?.avatarUrl})` }">
                        </div>
                        <div v-else class="avatar-placeholder">
                            {{ userInitials }}
                        </div>
                        <div class="avatar-overlay">
                            <i class="bi bi-camera-fill"></i>
                            <span>Đổi ảnh</span>
                        </div>
                        <div class="avatar-ring"></div>
                    </div>
                    <input 
                        ref="fileInput"
                        type="file" 
                        accept="image/jpeg,image/png,image/jpg,image/gif"
                        @change="handleFileSelect"
                        style="display: none"
                    />
                </div>

                <div class="avatar-info">
                    <h3 class="user-name-display">{{ userFullName }}</h3>
                    <div class="user-badges">
                        <span class="badge badge-role" :class="`badge-${user?.role?.toLowerCase()}`">
                            <i class="bi bi-shield-check"></i>
                            {{ getRoleLabel(user?.role) }}
                        </span>
                        <span class="badge badge-provider" :class="`badge-${user?.provider?.toLowerCase()}`">
                            <i :class="user?.provider === 'GOOGLE' ? 'bi bi-google' : 'bi bi-person-circle'"></i>
                            {{ user?.provider }}
                        </span>
                    </div>
                </div>

                <div class="avatar-actions">
                    <button 
                        class="btn-lux btn-outline" 
                        @click="triggerFileInput"
                        :disabled="uploadingAvatar">
                        <i class="bi bi-upload"></i>
                        Chọn ảnh
                    </button>
                    <button 
                        v-if="selectedFile"
                        class="btn-lux btn-gold" 
                        @click="handleSaveAvatar"
                        :disabled="uploadingAvatar">
                        <i class="bi bi-check-circle" v-if="!uploadingAvatar"></i>
                        <span class="spinner-border spinner-border-sm" v-else></span>
                        {{ uploadingAvatar ? 'Đang lưu...' : 'Lưu ảnh' }}
                    </button>
                </div>

                <p class="avatar-hint">Chọn ảnh JPG, PNG, GIF. Tối đa 2MB</p>
            </div>
        </div>

        <!-- Profile Form Card -->
        <div class="form-card-lux">
            <div class="form-header">
                <div class="form-icon">
                    <i class="bi bi-person-lines-fill"></i>
                </div>
                <div class="form-title">
                    <h4>Thông Tin Cá Nhân</h4>
                    <p>Cập nhật thông tin của bạn tại đây</p>
                </div>
            </div>

            <form @submit.prevent="handleUpdateProfile" class="form-body">
                <div class="form-grid">
                    <!-- First Name -->
                    <div class="form-group">
                        <label class="form-label">
                            Họ <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-person input-icon"></i>
                            <input 
                                v-model="profileForm.firstName"
                                type="text" 
                                class="form-input" 
                                placeholder="Nhập họ của bạn"
                                required
                            />
                        </div>
                    </div>

                    <!-- Last Name -->
                    <div class="form-group">
                        <label class="form-label">
                            Tên <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-person input-icon"></i>
                            <input 
                                v-model="profileForm.lastName"
                                type="text" 
                                class="form-input" 
                                placeholder="Nhập tên của bạn"
                                required
                            />
                        </div>
                    </div>

                    <!-- Email -->
                    <div class="form-group full-width">
                        <label class="form-label">
                            Email <span class="required">*</span>
                        </label>
                        <div class="input-wrapper">
                            <i class="bi bi-envelope input-icon"></i>
                            <input 
                                v-model="profileForm.email"
                                type="email" 
                                class="form-input" 
                                placeholder="email@example.com"
                                :disabled="user?.provider === 'GOOGLE'"
                                required
                            />
                        </div>
                        <small v-if="user?.provider === 'GOOGLE'" class="input-note">
                            <i class="bi bi-info-circle"></i>
                            Tài khoản Google không thể thay đổi email
                        </small>
                    </div>

                    <!-- Phone -->
                    <div class="form-group full-width">
                        <label class="form-label">Số điện thoại</label>
                        <div class="input-wrapper">
                            <i class="bi bi-telephone input-icon"></i>
                            <input 
                                v-model="profileForm.phone"
                                type="tel" 
                                class="form-input" 
                                placeholder="0123456789 (không bắt buộc)"
                            />
                        </div>
                    </div>
                </div>

                <!-- Submit Button -->
                <div class="form-actions">
                    <button 
                        type="submit" 
                        class="btn-lux btn-gold btn-lg"
                        :disabled="updatingProfile">
                        <i class="bi bi-check-circle" v-if="!updatingProfile"></i>
                        <span class="spinner-border spinner-border-sm" v-else></span>
                        {{ updatingProfile ? 'Đang cập nhật...' : 'Cập Nhật Thông Tin' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import axios from 'axios';
import useStore from '../../store/index';

const { user, setUser } = useStore();

// State
const uploadingAvatar = ref(false);
const updatingProfile = ref(false);
const selectedFile = ref(null);
const previewAvatar = ref(null);
const fileInput = ref(null);

// Profile form
const profileForm = reactive({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
});

// Computed
const userInitials = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const first = user.value.firstName?.[0] || '';
        const last = user.value.lastName?.[0] || '';
        return (first + last).toUpperCase();
    }
    return 'U';
});

const userFullName = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const firstName = user.value.firstName || '';
        const lastName = user.value.lastName || '';
        return (firstName + ' ' + lastName).trim() || 'Khách hàng';
    }
    return 'Khách hàng';
});

// Methods
const getRoleLabel = (role) => {
    const labels = { ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' };
    return labels[role] || role;
};

const triggerFileInput = () => {
    fileInput.value?.click();
};

const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (!validTypes.includes(file.type)) {
        showNotification('Vui lòng chọn file ảnh (JPG, PNG, GIF)', 'error');
        return;
    }

    // Validate file size (2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
        showNotification('Kích thước file không được vượt quá 2MB', 'error');
        return;
    }

    selectedFile.value = file;

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewAvatar.value = e.target.result;
    };
    reader.readAsDataURL(file);
};

const handleSaveAvatar = async () => {
    if (!selectedFile.value) return;

    uploadingAvatar.value = true;

    try {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64Avatar = e.target.result;

            const response = await axios.put(
                'http://localhost:8080/api/users/profile',
                { avatarUrl: base64Avatar },
                { withCredentials: true }
            );

            if (response.data.success) {
                setUser(response.data.user);

                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                const updatedUser = {
                    ...currentUser,
                    avatarUrl: response.data.user.avatarUrl
                };
                localStorage.setItem('user', JSON.stringify(updatedUser));

                showNotification('Cập nhật avatar thành công!', 'success');

                selectedFile.value = null;
                previewAvatar.value = null;
                if (fileInput.value) {
                    fileInput.value.value = '';
                }
            }
        };

        reader.readAsDataURL(selectedFile.value);
    } catch (error) {
        console.error('Error uploading avatar:', error);
        showNotification(
            error.response?.data?.message || 'Không thể cập nhật avatar. Vui lòng thử lại!',
            'error'
        );
    } finally {
        uploadingAvatar.value = false;
    }
};

const handleUpdateProfile = async () => {
    updatingProfile.value = true;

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
            setUser(response.data.user);

            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            const updatedUser = {
                ...currentUser,
                firstName: response.data.user.firstName,
                lastName: response.data.user.lastName,
                email: response.data.user.email,
                phone: response.data.user.phone
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));

            showNotification('Cập nhật thông tin thành công!', 'success');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification(
            error.response?.data?.message || 'Không thể cập nhật thông tin. Vui lòng thử lại!',
            'error'
        );
    } finally {
        updatingProfile.value = false;
    }
};

const fetchProfile = async () => {
    try {
        const response = await axios.get('http://localhost:8080/api/users/profile', {
            withCredentials: true
        });

        if (response.data.success) {
            setUser(response.data.user);
            
            profileForm.firstName = response.data.user.firstName || '';
            profileForm.lastName = response.data.user.lastName || '';
            profileForm.email = response.data.user.email || '';
            profileForm.phone = response.data.user.phone || '';
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        showNotification('Không thể tải thông tin người dùng', 'error');
    }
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

// Lifecycle
onMounted(() => {
    fetchProfile();
});
</script>

<style scoped>
.my-profile-lux {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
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
    letter-spacing: 0.02em;
}

.header-text p {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
}

/* Profile Card */
.profile-card-lux {
    background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
    border: 1px solid rgba(212, 175, 55, 0.15);
    border-radius: 24px;
    padding: 2.5rem;
    text-align: center;
    position: relative;
    overflow: hidden;
}

.profile-card-lux::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(212, 175, 55, 0.1) 0%, transparent 70%);
    pointer-events: none;
}

/* Avatar Section */
.avatar-section-lux {
    position: relative;
    z-index: 1;
}

.avatar-container {
    display: flex;
    justify-content: center;
    margin-bottom: 1.5rem;
}

.avatar-wrapper {
    position: relative;
    width: 140px;
    height: 140px;
    cursor: pointer;
    border-radius: 50%;
}

.avatar-image,
.avatar-placeholder {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 4px solid transparent;
    background: linear-gradient(#1a1a1a, #1a1a1a) padding-box,
                linear-gradient(135deg, #d4af37 0%, #c9a227 50%, #b8860b 100%) border-box;
}

.avatar-image {
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.avatar-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3.5rem;
    font-weight: 700;
    color: #d4af37;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0.05) 100%);
}

.avatar-ring {
    position: absolute;
    top: -8px;
    left: -8px;
    right: -8px;
    bottom: -8px;
    border: 2px solid rgba(212, 175, 55, 0.3);
    border-radius: 50%;
    animation: ring-pulse 2s ease-in-out infinite;
}

@keyframes ring-pulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.02); }
}

.avatar-overlay {
    position: absolute;
    top: 4px;
    left: 4px;
    right: 4px;
    bottom: 4px;
    background: rgba(0, 0, 0, 0.7);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    color: #d4af37;
}

.avatar-wrapper:hover .avatar-overlay {
    opacity: 1;
}

.avatar-overlay i {
    font-size: 1.75rem;
}

.avatar-overlay span {
    font-size: 0.875rem;
    font-weight: 600;
}

.avatar-info {
    margin-bottom: 1.5rem;
}

.user-name-display {
    font-size: 1.75rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.75rem;
    letter-spacing: 0.02em;
}

.user-badges {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    flex-wrap: wrap;
}

.badge {
    padding: 0.4rem 0.875rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.badge-role {
    background: rgba(212, 175, 55, 0.15);
    border: 1px solid rgba(212, 175, 55, 0.3);
    color: #d4af37;
}

.badge-provider {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
}

.avatar-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    margin-bottom: 0.75rem;
}

.avatar-hint {
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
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

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.form-group.full-width {
    grid-column: span 2;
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
    padding: 0.875rem 1rem 0.875rem 2.75rem;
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

.form-input:disabled {
    background: rgba(255, 255, 255, 0.02);
    cursor: not-allowed;
    opacity: 0.6;
}

.input-note {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.5);
    margin-top: 0.5rem;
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

/* Responsive */
@media (max-width: 768px) {
    .profile-card-lux,
    .form-body {
        padding: 1.5rem;
    }

    .avatar-wrapper {
        width: 110px;
        height: 110px;
    }

    .avatar-placeholder {
        font-size: 2.5rem;
    }

    .user-name-display {
        font-size: 1.5rem;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .form-group.full-width {
        grid-column: span 1;
    }

    .avatar-actions {
        flex-direction: column;
    }

    .btn-lux {
        width: 100%;
    }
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

@media (max-width: 768px) {
    :global(.toast-notification-lux) {
        top: 1rem;
        right: 1rem;
        left: 1rem;
        max-width: calc(100% - 2rem);
    }
}
</style>
