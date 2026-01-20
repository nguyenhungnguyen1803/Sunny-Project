<script setup>
import { ref, onMounted, reactive } from 'vue';
import { addressService } from '../../../services/addressService';
import { useToast } from 'vue-toastification';
import { ElMessageBox } from 'element-plus';

const toast = useToast();

const addresses = ref([]);
const isLoading = ref(false);
const showAddressModal = ref(false);
const isEditing = ref(false);
const isSaving = ref(false);

const addressForm = reactive({
    id: null,
    recipientName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'Vietnam',
    postalCode: '',
    isDefault: false
});

onMounted(() => {
    loadAddresses();
});

const loadAddresses = async () => {
    isLoading.value = true;
    try {
        const response = await addressService.getAddresses();
        if (response.success) {
            addresses.value = response.addresses;
        }
    } catch (error) {
        console.error('Load addresses error:', error);
        toast.error(error.message || 'Không thể tải danh sách địa chỉ!');
    } finally {
        isLoading.value = false;
    }
};

const openAddModal = () => {
    isEditing.value = false;
    resetForm();
    showAddressModal.value = true;
};

const openEditModal = (address) => {
    isEditing.value = true;
    addressForm.id = address.id;
    addressForm.recipientName = address.recipientName;
    addressForm.phone = address.phone;
    addressForm.addressLine1 = address.addressLine1;
    addressForm.addressLine2 = address.addressLine2 || '';
    addressForm.city = address.city;
    addressForm.state = address.state || '';
    addressForm.country = address.country || 'Vietnam';
    addressForm.postalCode = address.postalCode || '';
    addressForm.isDefault = address.isDefault;
    showAddressModal.value = true;
};

const resetForm = () => {
    addressForm.id = null;
    addressForm.recipientName = '';
    addressForm.phone = '';
    addressForm.addressLine1 = '';
    addressForm.addressLine2 = '';
    addressForm.city = '';
    addressForm.state = '';
    addressForm.country = 'Vietnam';
    addressForm.postalCode = '';
    addressForm.isDefault = false;
};

const validateForm = () => {
    if (!addressForm.recipientName.trim()) {
        toast.error('Vui lòng nhập tên người nhận!');
        return false;
    }
    if (!addressForm.phone.trim()) {
        toast.error('Vui lòng nhập số điện thoại!');
        return false;
    }
    if (!addressForm.addressLine1.trim()) {
        toast.error('Vui lòng nhập địa chỉ!');
        return false;
    }
    if (!addressForm.city.trim()) {
        toast.error('Vui lòng nhập thành phố!');
        return false;
    }
    return true;
};

const handleSave = async () => {
    if (!validateForm()) return;

    isSaving.value = true;
    try {
        let response;
        if (isEditing.value) {
            response = await addressService.updateAddress(addressForm.id, addressForm);
        } else {
            response = await addressService.createAddress(addressForm);
        }

        if (response.success) {
            toast.success(response.message);
            await loadAddresses();
            showAddressModal.value = false;
            resetForm();
        }
    } catch (error) {
        console.error('Save address error:', error);
        toast.error(error.message || 'Không thể lưu địa chỉ!');
    } finally {
        isSaving.value = false;
    }
};

const handleDelete = async (addressId) => {
    try {
        await ElMessageBox.confirm(
            'Bạn có chắc chắn muốn xóa địa chỉ này?',
            'Xác nhận xóa',
            {
                confirmButtonText: 'Xóa',
                cancelButtonText: 'Hủy',
                type: 'warning',
            }
        );

        const response = await addressService.deleteAddress(addressId);
        if (response.success) {
            toast.success(response.message);
            await loadAddresses();
        }
    } catch (error) {
        if (error !== 'cancel') {
            console.error('Delete address error:', error);
            toast.error(error.message || 'Không thể xóa địa chỉ!');
        }
    }
};

const handleSetDefault = async (addressId) => {
    try {
        const response = await addressService.setDefaultAddress(addressId);
        if (response.success) {
            toast.success(response.message);
            await loadAddresses();
        }
    } catch (error) {
        console.error('Set default error:', error);
        toast.error(error.message || 'Không thể đặt địa chỉ mặc định!');
    }
};

const getFullAddress = (address) => {
    const parts = [
        address.addressLine1,
        address.addressLine2,
        address.city,
        address.state,
        address.country
    ].filter(Boolean);
    return parts.join(', ');
};
</script>

<template>
    <div class="profile-content">
        <div class="content-header">
            <div>
                <h3 class="content-title">
                    <i class="bi bi-geo-alt me-2"></i>
                    My Addresses
                </h3>
                <p class="content-subtitle">Quản lý địa chỉ giao hàng của bạn</p>
            </div>
            <button @click="openAddModal" class="btn btn-primary">
                <i class="bi bi-plus-circle me-2"></i>
                Thêm địa chỉ mới
            </button>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="!addresses || addresses.length === 0" class="empty-state">
            <i class="bi bi-map empty-icon"></i>
            <h4>Chưa có địa chỉ nào</h4>
            <p>Thêm địa chỉ giao hàng để dễ dàng đặt hàng</p>
        </div>

        <!-- Addresses List -->
        <div v-else class="addresses-list">
            <div v-for="address in addresses" :key="address.id" class="address-card">
                <div class="address-header">
                    <div>
                        <strong>{{ address.recipientName }}</strong>
                        <span v-if="address.isDefault" class="badge bg-success ms-2">Mặc định</span>
                    </div>
                    <div class="address-actions">
                        <button @click="openEditModal(address)" class="btn btn-sm btn-outline-primary me-2">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button @click="handleDelete(address.id)" class="btn btn-sm btn-outline-danger">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="address-body">
                    <p class="mb-1">
                        <i class="bi bi-telephone me-2"></i>
                        {{ address.phone }}
                    </p>
                    <p class="mb-2">
                        <i class="bi bi-geo-alt me-2"></i>
                        {{ getFullAddress(address) }}
                    </p>
                    <button 
                        v-if="!address.isDefault" 
                        @click="handleSetDefault(address.id)"
                        class="btn btn-sm btn-outline-secondary"
                    >
                        Đặt làm mặc định
                    </button>
                </div>
            </div>
        </div>

        <!-- Address Modal -->
        <el-dialog
            v-model="showAddressModal"
            :title="isEditing ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'"
            width="600px"
        >
            <el-form :model="addressForm" label-position="top">
                <el-form-item label="Tên người nhận *" required>
                    <el-input 
                        v-model="addressForm.recipientName"
                        placeholder="Nhập tên người nhận"
                    />
                </el-form-item>

                <el-form-item label="Số điện thoại *" required>
                    <el-input 
                        v-model="addressForm.phone"
                        placeholder="Nhập số điện thoại"
                    />
                </el-form-item>

                <el-form-item label="Địa chỉ *" required>
                    <el-input 
                        v-model="addressForm.addressLine1"
                        placeholder="Số nhà, tên đường"
                    />
                </el-form-item>

                <el-form-item label="Địa chỉ chi tiết">
                    <el-input 
                        v-model="addressForm.addressLine2"
                        placeholder="Phường, quận (tùy chọn)"
                    />
                </el-form-item>

                <div class="row">
                    <div class="col-md-6">
                        <el-form-item label="Thành phố *" required>
                            <el-input 
                                v-model="addressForm.city"
                                placeholder="Thành phố"
                            />
                        </el-form-item>
                    </div>
                    <div class="col-md-6">
                        <el-form-item label="Tỉnh/Thành">
                            <el-input 
                                v-model="addressForm.state"
                                placeholder="Tỉnh/Thành (tùy chọn)"
                            />
                        </el-form-item>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6">
                        <el-form-item label="Quốc gia">
                            <el-input 
                                v-model="addressForm.country"
                                placeholder="Quốc gia"
                            />
                        </el-form-item>
                    </div>
                    <div class="col-md-6">
                        <el-form-item label="Mã bưu điện">
                            <el-input 
                                v-model="addressForm.postalCode"
                                placeholder="Mã bưu điện (tùy chọn)"
                            />
                        </el-form-item>
                    </div>
                </div>

                <el-form-item>
                    <el-checkbox v-model="addressForm.isDefault">
                        Đặt làm địa chỉ mặc định
                    </el-checkbox>
                </el-form-item>
            </el-form>

            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="showAddressModal = false">Hủy</el-button>
                    <el-button 
                        type="primary" 
                        @click="handleSave"
                        :loading="isSaving"
                    >
                        {{ isSaving ? 'Đang lưu...' : 'Lưu' }}
                    </el-button>
                </span>
            </template>
        </el-dialog>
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
    display: flex;
    justify-content: space-between;
    align-items: center;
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

/* Empty State */
.empty-state {
    text-align: center;
    padding: 4rem 2rem;
}

.empty-icon {
    font-size: 5rem;
    color: #cbd5e0;
    margin-bottom: 1.5rem;
}

.empty-state h4 {
    color: #4a5568;
    font-weight: 600;
    margin-bottom: 0.5rem;
}

.empty-state p {
    color: #718096;
    margin: 0;
}

/* Addresses List */
.addresses-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
}

.address-card {
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.3s ease;
}

.address-card:hover {
    border-color: #667eea;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.address-header {
    padding: 1rem 1.25rem;
    background: #f7fafc;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
}

.address-actions {
    display: flex;
    gap: 0.5rem;
}

.address-body {
    padding: 1.25rem;
}

.address-body p {
    color: #4a5568;
    line-height: 1.6;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-content {
        padding: 1.5rem;
    }

    .content-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }

    .addresses-list {
        grid-template-columns: 1fr;
    }
}
</style>
