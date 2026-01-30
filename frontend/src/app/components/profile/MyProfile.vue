<template>
    <div class="my-profile">
        <!-- Profile Card -->
        <div class="profile-card">
            <!-- Avatar Section -->
            <div class="avatar-section">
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
                    </div>
                    <input 
                        ref="fileInput"
                        type="file" 
                        accept="image/jpeg,image/png,image/jpg,image/gif"
                        @change="handleFileSelect"
                        style="display: none"
                    />
                </div>

                <div class="avatar-actions">
                    <button 
                        class="btn-upload" 
                        @click="triggerFileInput"
                        :disabled="uploadingAvatar">
                        <i class="bi bi-upload"></i>
                        Chọn ảnh
                    </button>
                    <button 
                        v-if="selectedFile"
                        class="btn-save-avatar" 
                        @click="handleSaveAvatar"
                        :disabled="uploadingAvatar">
                        <i class="bi bi-check-circle" v-if="!uploadingAvatar"></i>
                        <span class="spinner-border spinner-border-sm" v-else></span>
                        {{ uploadingAvatar ? 'Đang lưu...' : 'Lưu ảnh' }}
                    </button>
                </div>

                <p class="avatar-hint">Chọn ảnh JPG, PNG, GIF. Tối đa 2MB</p>
            </div>

            <!-- User Info Section -->
            <div class="user-info-section">
                <h3 class="user-name">{{ userFullName }}</h3>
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
        </div>

        <!-- Profile Form Card -->
        <div class="profile-form-card">
            <h4 class="form-title">
                <i class="bi bi-person-lines-fill"></i>
                Thông tin cá nhân
            </h4>

            <form @submit.prevent="handleUpdateProfile">
                <div class="row g-3">
                    <!-- First Name -->
                    <div class="col-md-6">
                        <label class="form-label">
                            Họ <span class="text-danger">*</span>
                        </label>
                        <div class="input-group">
                            <span class="input-group-text">
                                <i class="bi bi-person"></i>
                            </span>
                            <input 
                                v-model="profileForm.firstName"
                                type="text" 
                                class="form-control" 
                                placeholder="Nhập họ của bạn"
                                required
                            />
                        </div>
                    </div>

                    <!-- Last Name -->
                    <div class="col-md-6">
                        <label class="form-label">
                            Tên <span class="text-danger">*</span>
                        </label>
                        <div class="input-group">
                            <span class="input-group-text">
                                <i class="bi bi-person"></i>
                            </span>
                            <input 
                                v-model="profileForm.lastName"
                                type="text" 
                                class="form-control" 
                                placeholder="Nhập tên của bạn"
                                required
                            />
                        </div>
                    </div>

                    <!-- Email -->
                    <div class="col-12">
                        <label class="form-label">
                            Email <span class="text-danger">*</span>
                        </label>
                        <div class="input-group">
                            <span class="input-group-text">
                                <i class="bi bi-envelope"></i>
                            </span>
                            <input 
                                v-model="profileForm.email"
                                type="email" 
                                class="form-control" 
                                placeholder="email@example.com"
                                :disabled="user?.provider === 'GOOGLE'"
                                required
                            />
                        </div>
                        <small v-if="user?.provider === 'GOOGLE'" class="text-muted">
                            <i class="bi bi-info-circle"></i>
                            Tài khoản Google không thể thay đổi email
                        </small>
                    </div>

                    <!-- Phone -->
                    <div class="col-12">
                        <label class="form-label">Số điện thoại</label>
                        <div class="input-group">
                            <span class="input-group-text">
                                <i class="bi bi-telephone"></i>
                            </span>
                            <input 
                                v-model="profileForm.phone"
                                type="tel" 
                                class="form-control" 
                                placeholder="0123456789 (không bắt buộc)"
                            />
                        </div>
                    </div>

                    <!-- Submit Button -->
                    <div class="col-12">
                        <button 
                            type="submit" 
                            class="btn-submit"
                            :disabled="updatingProfile">
                            <i class="bi bi-check-circle" v-if="!updatingProfile"></i>
                            <span class="spinner-border spinner-border-sm" v-else></span>
                            {{ updatingProfile ? 'Đang cập nhật...' : 'Cập nhật thông tin' }}
                        </button>
                    </div>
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
        return (firstName + ' ' + lastName).trim() || 'User';
    }
    return 'User';
});

// Methods
const getRoleLabel = (role) => {
    const labels = { ADMIN: 'Admin', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' };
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
        alert('Vui lòng chọn file ảnh (JPG, PNG, GIF)');
        return;
    }

    // Validate file size (2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
        alert('Kích thước file không được vượt quá 2MB');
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
                // Update user in store
                setUser(response.data.user);

                // Update localStorage
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                const updatedUser = {
                    ...currentUser,
                    avatarUrl: response.data.user.avatarUrl
                };
                localStorage.setItem('user', JSON.stringify(updatedUser));

                // Show success notification
                showNotification('Cập nhật avatar thành công!', 'success');

                // Clear preview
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
            // Update user in store
            setUser(response.data.user);

            // Update localStorage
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
            
            // Populate form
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
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `toast-notification toast-${type}`;
    notification.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-circle-fill'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Remove after 3 seconds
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
.my-profile {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

/* Profile Card */
.profile-card {
    background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 8px 24px rgba(251, 140, 0, 0.2);
    color: white;
    text-align: center;
}

/* Avatar Section */
.avatar-section {
    margin-bottom: 1.5rem;
}

.avatar-container {
    display: flex;
    justify-content: center;
    margin-bottom: 1rem;
}

.avatar-wrapper {
    position: relative;
    width: 120px;
    height: 120px;
    cursor: pointer;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.3);
    overflow: hidden;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.avatar-wrapper:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.avatar-image {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.avatar-placeholder {
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    font-weight: 700;
    color: white;
}

.avatar-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.avatar-wrapper:hover .avatar-overlay {
    opacity: 1;
}

.avatar-overlay i {
    font-size: 1.5rem;
}

.avatar-overlay span {
    font-size: 0.875rem;
    font-weight: 600;
}

.avatar-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    margin-bottom: 0.5rem;
}

.btn-upload,
.btn-save-avatar {
    padding: 0.5rem 1.25rem;
    border: 2px solid rgba(255, 255, 255, 0.5);
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    color: white;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.btn-upload:hover,
.btn-save-avatar:hover {
    background: rgba(255, 255, 255, 0.3);
    border-color: white;
    transform: translateY(-2px);
}

.btn-upload:disabled,
.btn-save-avatar:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

.btn-save-avatar {
    background: rgba(76, 175, 80, 0.9);
    border-color: rgba(76, 175, 80, 1);
}

.btn-save-avatar:hover {
    background: rgba(76, 175, 80, 1);
}

.avatar-hint {
    font-size: 0.75rem;
    opacity: 0.9;
    margin: 0;
}

/* User Info Section */
.user-info-section {
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.user-name {
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.75rem;
}

.user-badges {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    flex-wrap: wrap;
}

.badge {
    padding: 0.375rem 0.875rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.375rem;
}

.badge-role {
    background: rgba(255, 255, 255, 0.25);
    border: 1px solid rgba(255, 255, 255, 0.4);
}

.badge-provider {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
}

/* Profile Form Card */
.profile-form-card {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.form-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.25rem;
    font-weight: 700;
    color: #2d3748;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #f0f0f0;
}

.form-title i {
    color: #FB8C00;
    font-size: 1.5rem;
}

.form-label {
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
}

.input-group-text {
    background: linear-gradient(135deg, #FFF8F0 0%, #FFE4CC 100%);
    border: 1px solid #e0e0e0;
    color: #FB8C00;
}

.form-control {
    border: 1px solid #e0e0e0;
    padding: 0.625rem 0.875rem;
    transition: all 0.3s ease;
}

.form-control:focus {
    border-color: #FB8C00;
    box-shadow: 0 0 0 0.2rem rgba(251, 140, 0, 0.1);
}

.form-control:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
}

.btn-submit {
    width: 100%;
    padding: 0.875rem;
    background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
    border: none;
    border-radius: 8px;
    color: white;
    font-weight: 700;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    box-shadow: 0 4px 12px rgba(251, 140, 0, 0.3);
}

.btn-submit:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(251, 140, 0, 0.4);
}

.btn-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-card,
    .profile-form-card {
        padding: 1.5rem;
    }

    .avatar-wrapper {
        width: 100px;
        height: 100px;
    }

    .avatar-placeholder {
        font-size: 2.5rem;
    }

    .user-name {
        font-size: 1.5rem;
    }

    .avatar-actions {
        flex-direction: column;
    }

    .btn-upload,
    .btn-save-avatar {
        width: 100%;
        justify-content: center;
    }
}

/* Toast Notifications */
:global(.toast-notification) {
    position: fixed;
    top: 2rem;
    right: 2rem;
    background: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: 600;
    z-index: 9999;
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.3s ease;
}

:global(.toast-notification.show) {
    opacity: 1;
    transform: translateX(0);
}

:global(.toast-notification.toast-success) {
    border-left: 4px solid #4caf50;
    color: #2d3748;
}

:global(.toast-notification.toast-success i) {
    color: #4caf50;
    font-size: 1.25rem;
}

:global(.toast-notification.toast-error) {
    border-left: 4px solid #f44336;
    color: #2d3748;
}

:global(.toast-notification.toast-error i) {
    color: #f44336;
    font-size: 1.25rem;
}

@media (max-width: 768px) {
    :global(.toast-notification) {
        top: 1rem;
        right: 1rem;
        left: 1rem;
        max-width: calc(100% - 2rem);
    }
}
</style>
