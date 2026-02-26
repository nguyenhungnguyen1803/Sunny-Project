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
    gap: 2rem;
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
    letter-spacing: -0.02em;
}

.header-text p {
    font-size: 0.9rem;
    color: #666;
    margin: 0;
}

/* Profile sections */
.profile-card-lux, .form-card-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    padding: 2.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
}

/* Avatar Section */
.avatar-section-lux {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.avatar-container {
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
    border: 4px solid #fff;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.avatar-image {
    background-size: cover;
    background-position: center;
}

.avatar-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3.5rem;
    font-weight: 800;
    color: #1a1a1a;
    background: #f8f9fa;
}

.avatar-ring {
    position: absolute;
    top: -4px;
    left: -4px;
    right: -4px;
    bottom: -4px;
    border: 2px solid var(--sunny-primary, #28a745);
    border-radius: 50%;
    opacity: 0.3;
}

.avatar-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    color: #fff;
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
    font-weight: 800;
    color: #1a1a1a;
    margin-bottom: 0.75rem;
    letter-spacing: -0.02em;
}

.user-badges {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
}

.badge {
    padding: 0.5rem 1rem;
    border-radius: 100px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.badge-role {
    background: #f1f3f5;
    color: #495057;
}

.badge-customer { color: var(--sunny-primary, #28a745); background: #eefdf3; }

.badge-provider {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    color: rgba(255, 255, 255, 0.7);
}

.avatar-actions {
    display: flex;
    gap: 1rem;
    margin: 1.5rem 0 1rem;
}

.avatar-hint {
    font-size: 0.75rem;
    color: #999;
}

/* Form Card */
.form-card-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    overflow: hidden;
}

.form-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.form-icon {
    width: 44px;
    height: 44px;
    background: #f8f9fa;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    color: #1a1a1a;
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
    color: #1a1a1a;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.5rem;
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
    color: #adb5bd;
}

.form-input {
    width: 100%;
    padding: 0.875rem 1rem 0.875rem 2.75rem;
    background: #fdfdfd;
    border: 1.5px solid #eee;
    border-radius: 12px;
    color: #1a1a1a;
    font-size: 0.95rem;
    font-weight: 500;
    transition: all 0.2s;
}

.form-input::placeholder {
    color: #adb5bd;
}

.form-input:focus {
    border-color: #1a1a1a;
    background: #fff;
    outline: none;
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.05);
}

.form-input:disabled {
    background: #f8f9fa;
    cursor: not-allowed;
    opacity: 0.7;
}

.input-note {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    color: #999;
    margin-top: 0.5rem;
}

.form-actions {
    margin-top: 2rem;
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
}

.btn-lux:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-outline {
    background: #fff;
    border: 1.5px solid #ddd;
    color: #1a1a1a;
}

.btn-outline:hover:not(:disabled) {
    border-color: #1a1a1a;
    background: #f8f9fa;
}

.btn-gold {
    background: #1a1a1a;
    color: #fff;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.btn-gold:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.btn-lg {
    width: 100%;
    padding: 1.1rem;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-card-lux, .form-card-lux {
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
