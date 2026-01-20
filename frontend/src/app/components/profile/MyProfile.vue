<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useToast } from 'vue-toastification';
import useStore from '../../store/index';
import { userService } from '../../../services/userService';

const toast = useToast();
const { user, setUser } = useStore();

const isEditing = ref(false);
const isLoading = ref(false);

const profileForm = reactive({
    fullName: '',
    email: ''
});

const originalData = ref({});

onMounted(() => {
    loadProfile();
});

const loadProfile = () => {
    if (user.value) {
        // Combine firstName and lastName into fullName
        const firstName = user.value.firstName || '';
        const lastName = user.value.lastName || '';
        profileForm.fullName = (firstName + ' ' + lastName).trim();
        profileForm.email = user.value.email || '';
        originalData.value = { ...profileForm };
    }
};

const handleEdit = () => {
    isEditing.value = true;
};

const handleCancel = () => {
    // Restore original data
    profileForm.fullName = originalData.value.fullName;
    profileForm.email = originalData.value.email;
    isEditing.value = false;
};

const handleSave = async () => {
    // Validation
    if (!profileForm.fullName || !profileForm.fullName.trim()) {
        toast.error('Vui lòng nhập họ tên!');
        return;
    }

    isLoading.value = true;

    try {
        const response = await userService.updateUserProfile({
            fullName: profileForm.fullName.trim()
        });

        if (response.success) {
            // Update user in store
            const updatedUser = { ...user.value, fullName: profileForm.fullName.trim() };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            originalData.value = { ...profileForm };
            isEditing.value = false;
            toast.success('Cập nhật thông tin thành công!');
        } else {
            toast.error(response.message || 'Cập nhật thất bại!');
        }
    } catch (error) {
        console.error('Update profile error:', error);
        toast.error(error.message || 'Đã có lỗi xảy ra!');
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
    <div class="profile-content">
        <div class="content-header">
            <h3 class="content-title">
                <i class="bi bi-person-circle me-2"></i>
                My Profile
            </h3>
            <p class="content-subtitle">Quản lý thông tin cá nhân của bạn</p>
        </div>

        <div class="profile-card">
            <div class="card-body">
                <!-- View Mode -->
                <div v-if="!isEditing" class="view-mode">
                    <div class="info-group">
                        <label class="info-label">Họ và tên</label>
                        <p class="info-value">{{ profileForm.fullName || 'Chưa cập nhật' }}</p>
                    </div>

                    <div class="info-group">
                        <label class="info-label">Email</label>
                        <p class="info-value">{{ profileForm.email || 'Chưa cập nhật' }}</p>
                    </div>

                    <div class="action-buttons">
                        <button @click="handleEdit" class="btn btn-primary btn-edit">
                            <i class="bi bi-pencil-square me-2"></i>
                            Edit Profile
                        </button>
                    </div>
                </div>

                <!-- Edit Mode -->
                <div v-else class="edit-mode">
                    <div class="form-group mb-4">
                        <label for="fullName" class="form-label">
                            Họ và tên <span class="text-danger">*</span>
                        </label>
                        <input 
                            v-model="profileForm.fullName"
                            type="text" 
                            class="form-control form-control-lg"
                            id="fullName"
                            placeholder="Nhập họ và tên"
                            :disabled="isLoading"
                        />
                    </div>

                    <div class="form-group mb-4">
                        <label for="email" class="form-label">Email</label>
                        <input 
                            v-model="profileForm.email"
                            type="email" 
                            class="form-control form-control-lg"
                            id="email"
                            disabled
                        />
                        <small class="text-muted">Email không thể thay đổi</small>
                    </div>

                    <div class="action-buttons">
                        <button 
                            @click="handleSave" 
                            class="btn btn-success me-2"
                            :disabled="isLoading"
                        >
                            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                            <i v-else class="bi bi-check-circle me-2"></i>
                            {{ isLoading ? 'Đang lưu...' : 'Save' }}
                        </button>
                        <button 
                            @click="handleCancel" 
                            class="btn btn-outline-secondary"
                            :disabled="isLoading"
                        >
                            <i class="bi bi-x-circle me-2"></i>
                            Cancel
                        </button>
                    </div>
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

.profile-card {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 1.5rem;
}

/* View Mode */
.info-group {
    margin-bottom: 1.75rem;
}

.info-label {
    font-size: 0.875rem;
    font-weight: 600;
    color: #718096;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 0.5rem;
    display: block;
}

.info-value {
    font-size: 1.125rem;
    color: #2d3748;
    font-weight: 500;
    margin: 0;
    padding: 0.75rem 1rem;
    background: white;
    border-radius: 6px;
    border: 1px solid #e2e8f0;
}

/* Edit Mode */
.form-label {
    font-weight: 600;
    color: #2d3748;
    margin-bottom: 0.5rem;
}

.form-control {
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.75rem 1rem;
    transition: all 0.3s ease;
}

.form-control:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-control:disabled {
    background-color: #f7fafc;
    cursor: not-allowed;
}

/* Buttons */
.action-buttons {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 2px solid #e2e8f0;
    display: flex;
    gap: 1rem;
}

.btn {
    padding: 0.75rem 2rem;
    font-weight: 600;
    border-radius: 8px;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    font-size: 0.95rem;
}

.btn-edit {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
}

.btn-edit:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-success {
    background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
    border: none;
}

.btn-success:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(72, 187, 120, 0.4);
}

.btn-outline-secondary {
    border: 2px solid #cbd5e0;
    color: #4a5568;
}

.btn-outline-secondary:hover {
    background: #f7fafc;
    border-color: #a0aec0;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-content {
        padding: 1.5rem;
    }

    .content-title {
        font-size: 1.5rem;
    }

    .action-buttons {
        flex-direction: column;
    }

    .btn {
        width: 100%;
        justify-content: center;
    }
}
</style>
