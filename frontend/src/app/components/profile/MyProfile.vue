<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useToast } from 'vue-toastification';
import useStore from '../../store/index';
import { userService } from '../../../services/userService';
import axios from 'axios';

const toast = useToast();
const { user, setUser } = useStore();

const isEditing = ref(false);
const isLoading = ref(false);
const avatarFileInput = ref(null);

const profileForm = reactive({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    avatarUrl: ''
});

const originalData = ref({});

onMounted(() => {
    loadProfile();
});

const loadProfile = async () => {
    try {
        const response = await axios.get('http://localhost:8080/api/users/profile', {
            withCredentials: true
        });
        
        if (response.data.success) {
            const userData = response.data.user;
            profileForm.firstName = userData.firstName || '';
            profileForm.lastName = userData.lastName || '';
            profileForm.email = userData.email || '';
            profileForm.phone = userData.phone || '';
            profileForm.avatarUrl = userData.avatarUrl || '';
            
            // Update store
            setUser(userData);
            
            originalData.value = { ...profileForm };
        }
    } catch (error) {
        console.error('Load profile error:', error);
        toast.error('Không thể tải thông tin người dùng');
    }
};

const handleEdit = () => {
    isEditing.value = true;
};

const handleCancel = () => {
    // Restore original data
    Object.assign(profileForm, originalData.value);
    isEditing.value = false;
    
    // Reset file input if exists
    if (avatarFileInput.value) {
        avatarFileInput.value.value = '';
    }
};

// Avatar Upload Handler
const handleAvatarUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
        toast.error('Kích thước ảnh không được vượt quá 2MB!');
        return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn file ảnh!');
        return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
        profileForm.avatarUrl = e.target.result;
    };
    reader.onerror = () => {
        toast.error('Không thể đọc file ảnh!');
    };
    reader.readAsDataURL(file);
};

const removeAvatar = () => {
    profileForm.avatarUrl = '';
    if (avatarFileInput.value) {
        avatarFileInput.value.value = '';
    }
};

const formatPhoneInput = () => {
    // Remove all non-digit characters
    profileForm.phone = profileForm.phone.replace(/\D/g, '');
};

const handleSave = async () => {
    // Validation
    if (!profileForm.firstName || !profileForm.firstName.trim()) {
        toast.error('Vui lòng nhập họ!');
        return;
    }
    
    if (!profileForm.lastName || !profileForm.lastName.trim()) {
        toast.error('Vui lòng nhập tên!');
        return;
    }
    
    // Validate phone number if provided (10-11 digits only)
    if (profileForm.phone && profileForm.phone.trim()) {
        const phoneDigits = profileForm.phone.replace(/\D/g, '');
        if (!/^\d{10,11}$/.test(phoneDigits)) {
            toast.error('Số điện thoại phải có 10-11 chữ số!');
            return;
        }
    }

    isLoading.value = true;

    try {
        const response = await axios.put(
            'http://localhost:8080/api/users/profile',
            {
                firstName: profileForm.firstName.trim(),
                lastName: profileForm.lastName.trim(),
                email: profileForm.email,
                phone: profileForm.phone,
                avatarUrl: profileForm.avatarUrl
            },
            { withCredentials: true }
        );

        if (response.data.success) {
            const updatedUser = response.data.user;
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            originalData.value = { ...profileForm };
            isEditing.value = false;
            toast.success('Cập nhật thông tin thành công!');
        }
    } catch (error) {
        console.error('Update profile error:', error);
        toast.error(error.response?.data?.message || 'Cập nhật thất bại!');
    } finally {
        isLoading.value = false;
    }
};

const getInitials = (firstName, lastName) => {
    if (!firstName && !lastName) return 'U';
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
};
</script>

<template>
    <div class="profile-content">
        <!-- Header -->
        <div class="content-header">
            <h3 class="content-title">
                <i class="bi bi-person-circle me-2 text-sunny"></i>
                Hồ sơ cá nhân
            </h3>
            <p class="content-subtitle">Quản lý thông tin cá nhân và bảo mật tài khoản</p>
        </div>

        <!-- Profile Card -->
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <!-- View Mode -->
                <div v-if="!isEditing">
                    <!-- Avatar Display -->
                    <div class="text-center mb-4">
                        <div v-if="profileForm.avatarUrl || user?.avatarUrl" 
                             class="avatar-preview mx-auto"
                             :style="{ backgroundImage: `url(${profileForm.avatarUrl || user?.avatarUrl})` }">
                        </div>
                        <div v-else class="avatar-preview avatar-placeholder mx-auto">
                            <span class="avatar-initials">
                                {{ getInitials(user?.firstName, user?.lastName) }}
                            </span>
                        </div>
                        
                        <!-- Provider Badge -->
                        <div class="mt-3">
                            <span v-if="user?.provider === 'GOOGLE'" class="badge bg-danger">
                                <i class="bi bi-google me-1"></i> Google Account
                            </span>
                            <span v-else class="badge bg-secondary">
                                <i class="bi bi-person-badge me-1"></i> Local Account
                            </span>
                        </div>
                    </div>

                    <!-- Info Groups -->
                    <div class="row g-3">
                        <div class="col-md-6">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="bi bi-person me-1"></i> Họ
                                </label>
                                <p class="info-value">{{ profileForm.firstName || 'Chưa cập nhật' }}</p>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="bi bi-person me-1"></i> Tên
                                </label>
                                <p class="info-value">{{ profileForm.lastName || 'Chưa cập nhật' }}</p>
                            </div>
                        </div>
                        
                        <div class="col-md-12">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="bi bi-envelope me-1"></i> Email
                                </label>
                                <p class="info-value">{{ profileForm.email || 'Chưa cập nhật' }}</p>
                            </div>
                        </div>
                        
                        <div class="col-md-12">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="bi bi-telephone me-1"></i> Số điện thoại
                                </label>
                                <p class="info-value">{{ profileForm.phone || 'Chưa cập nhật' }}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Edit Button -->
                    <div class="text-center mt-4 pt-3 border-top">
                        <button @click="handleEdit" class="btn btn-sunny btn-lg px-5">
                            <i class="bi bi-pencil-square me-2"></i>
                            Chỉnh sửa thông tin
                        </button>
                    </div>
                </div>

                <!-- Edit Mode -->
                <div v-else>
                    <!-- Avatar Upload Section -->
                    <div class="mb-4 pb-4 border-bottom">
                        <label class="form-label fw-semibold mb-3">Avatar</label>
                        <div class="d-flex align-items-center gap-3 flex-wrap">
                            <!-- Avatar Preview -->
                            <div class="position-relative">
                                <div v-if="profileForm.avatarUrl" 
                                     class="avatar-preview"
                                     :style="{ backgroundImage: `url(${profileForm.avatarUrl})` }">
                                </div>
                                <div v-else class="avatar-preview avatar-placeholder">
                                    <span class="avatar-initials">
                                        {{ getInitials(profileForm.firstName, profileForm.lastName) }}
                                    </span>
                                </div>
                                
                                <!-- Google Badge -->
                                <span v-if="user?.provider === 'GOOGLE'" 
                                      class="position-absolute bottom-0 end-0 badge bg-danger">
                                    <i class="bi bi-google"></i>
                                </span>
                            </div>

                            <!-- Upload Controls - Available for ALL users -->
                            <div class="flex-grow-1">
                                <input 
                                    ref="avatarFileInput"
                                    type="file" 
                                    accept="image/*"
                                    class="d-none"
                                    @change="handleAvatarUpload"
                                />
                                <div class="d-flex gap-2 flex-wrap">
                                    <button 
                                        type="button"
                                        class="btn btn-outline-sunny btn-sm"
                                        @click="$refs.avatarFileInput.click()"
                                        :disabled="isLoading"
                                    >
                                        <i class="bi bi-upload me-1"></i>
                                        Tải ảnh lên
                                    </button>
                                    <button 
                                        v-if="profileForm.avatarUrl"
                                        type="button"
                                        class="btn btn-outline-danger btn-sm"
                                        @click="removeAvatar"
                                        :disabled="isLoading"
                                    >
                                        <i class="bi bi-trash me-1"></i>
                                        Xóa ảnh
                                    </button>
                                </div>
                                <small class="text-muted d-block mt-2">
                                    <i class="bi bi-info-circle me-1"></i>
                                    JPG, PNG hoặc GIF (tối đa 2MB)
                                    <span v-if="user?.provider === 'GOOGLE'" class="text-primary">
                                        · Ảnh tùy chỉnh sẽ thay thế ảnh Google
                                    </span>
                                </small>
                            </div>
                        </div>
                    </div>

                    <!-- Form Fields -->
                    <div class="row g-3">
                        <!-- First Name -->
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">
                                Họ <span class="text-danger">*</span>
                            </label>
                            <div class="input-group">
                                <span class="input-group-text bg-light border-end-0">
                                    <i class="bi bi-person text-muted"></i>
                                </span>
                                <input
                                    v-model="profileForm.firstName"
                                    type="text"
                                    class="form-control form-control-lg border-start-0"
                                    placeholder="Nhập họ"
                                    required
                                    :disabled="isLoading"
                                />
                            </div>
                        </div>

                        <!-- Last Name -->
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">
                                Tên <span class="text-danger">*</span>
                            </label>
                            <div class="input-group">
                                <span class="input-group-text bg-light border-end-0">
                                    <i class="bi bi-person text-muted"></i>
                                </span>
                                <input
                                    v-model="profileForm.lastName"
                                    type="text"
                                    class="form-control form-control-lg border-start-0"
                                    placeholder="Nhập tên"
                                    required
                                    :disabled="isLoading"
                                />
                            </div>
                        </div>

                        <!-- Email -->
                        <div class="col-md-12">
                            <label class="form-label fw-semibold">Email</label>
                            <div class="input-group">
                                <span class="input-group-text bg-light border-end-0">
                                    <i class="bi bi-envelope text-muted"></i>
                                </span>
                                <input
                                    v-model="profileForm.email"
                                    type="email"
                                    class="form-control form-control-lg border-start-0"
                                    disabled
                                />
                            </div>
                            <small class="text-muted">
                                <i class="bi bi-info-circle me-1"></i>
                                Email không thể thay đổi
                            </small>
                        </div>

                        <!-- Phone -->
                        <div class="col-md-12">
                            <label class="form-label fw-semibold">Số điện thoại</label>
                            <div class="input-group">
                                <span class="input-group-text bg-light border-end-0">
                                    <i class="bi bi-telephone text-muted"></i>
                                </span>
                                <input
                                    v-model="profileForm.phone"
                                    type="tel"
                                    class="form-control form-control-lg border-start-0"
                                    placeholder="0123456789 (10-11 chữ số)"
                                    :disabled="isLoading"
                                    maxlength="11"
                                    @input="formatPhoneInput"
                                />
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="d-flex gap-2 mt-4 pt-3 border-top justify-content-center">
                        <button 
                            @click="handleSave" 
                            class="btn btn-sunny btn-lg px-4"
                            :disabled="isLoading"
                        >
                            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                            <i v-else class="bi bi-check-circle me-2"></i>
                            {{ isLoading ? 'Đang lưu...' : 'Lưu thay đổi' }}
                        </button>
                        <button 
                            @click="handleCancel" 
                            class="btn btn-outline-secondary btn-lg px-4"
                            :disabled="isLoading"
                        >
                            <i class="bi bi-x-circle me-2"></i>
                            Hủy
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.profile-content {
    background: transparent;
}

.content-header {
    margin-bottom: 2rem;
    text-align: center;
}

.content-title {
    font-size: 2rem;
    font-weight: 700;
    color: #2d3748;
    margin: 0 0 0.5rem 0;
    display: inline-flex;
    align-items: center;
}

.text-sunny {
    color: #FB8C00;
}

.content-subtitle {
    color: #718096;
    margin: 0;
    font-size: 1rem;
}

.card {
    border-radius: 12px;
    transition: box-shadow 0.3s ease;
}

.card:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
}

/* Avatar Styles */
.avatar-preview {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    border: 4px solid #FB8C00;
    box-shadow: 0 4px 12px rgba(251, 140, 0, 0.3);
    transition: all 0.3s ease;
}

.avatar-preview:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 16px rgba(251, 140, 0, 0.4);
}

.avatar-placeholder {
    background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
    display: flex;
    align-items: center;
    justify-content: center;
}

.avatar-initials {
    font-size: 2.5rem;
    font-weight: bold;
    color: white;
    text-transform: uppercase;
}

/* Info Display */
.info-group {
    margin-bottom: 0;
}

.info-label {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #718096;
    margin-bottom: 0.5rem;
    display: block;
}

.info-value {
    font-size: 1rem;
    color: #2d3748;
    font-weight: 500;
    margin: 0;
    padding: 0.75rem 1rem;
    background: #f8f9fa;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}

/* Form Styles */
.form-label {
    color: #2d3748;
    margin-bottom: 0.5rem;
}

.input-group-text {
    background-color: #f8f9fa;
    border-right: 0;
}

.form-control {
    border-radius: 8px;
    transition: all 0.3s ease;
}

.form-control:focus {
    border-color: #FB8C00;
    box-shadow: 0 0 0 0.2rem rgba(251, 140, 0, 0.25);
}

.input-group:focus-within .input-group-text {
    border-color: #FB8C00;
}

.form-control:disabled {
    background-color: #f7fafc;
    cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
    .content-title {
        font-size: 1.5rem;
    }
    
    .avatar-preview {
        width: 100px;
        height: 100px;
    }
    
    .avatar-initials {
        font-size: 2rem;
    }
    
    .d-flex.gap-2.mt-4 {
        flex-direction: column;
    }
    
    .d-flex.gap-2.mt-4 .btn {
        width: 100%;
    }
}
</style>
