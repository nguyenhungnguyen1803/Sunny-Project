<template>
    <div class="my-addresses-lux">
        <!-- Page Header -->
        <div class="page-header-lux">
            <div class="header-content">
                <div class="header-icon">
                    <i class="bi bi-geo-alt-fill"></i>
                </div>
                <div class="header-text">
                    <h2>Địa Chỉ Của Tôi</h2>
                    <p>Quản lý địa chỉ giao hàng của bạn</p>
                </div>
            </div>
            <button class="btn-lux btn-gold" @click="showAddForm">
                <i class="bi bi-plus-lg"></i>
                Thêm địa chỉ mới
            </button>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="loading-state">
            <div class="loading-spinner">
                <div class="spinner-ring"></div>
            </div>
            <p>Đang tải địa chỉ...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="!addresses || addresses.length === 0" class="empty-state-lux">
            <div class="empty-icon">
                <i class="bi bi-geo-alt"></i>
            </div>
            <h4>Chưa có địa chỉ nào</h4>
            <p>Thêm địa chỉ giao hàng để thuận tiện cho việc đặt hàng</p>
            <button class="btn-lux btn-gold" @click="showAddForm">
                <i class="bi bi-plus-lg"></i>
                Thêm địa chỉ đầu tiên
            </button>
        </div>

        <!-- Addresses List -->
        <div v-else class="addresses-list-lux">
            <div v-for="address in addresses" :key="address.id" class="address-card-lux" :class="{ 'is-default': address.isDefault }">
                <div class="address-header">
                    <div class="address-badges">
                        <span v-if="address.isDefault" class="badge-default">
                            <i class="bi bi-star-fill"></i>
                            Mặc định
                        </span>
                        <span class="badge-label">{{ address.label || 'Địa chỉ' }}</span>
                    </div>
                    <div class="address-actions">
                        <button class="action-btn" @click="editAddress(address)" title="Sửa">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="action-btn delete" @click="confirmDelete(address)" title="Xóa">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="address-body">
                    <div class="address-info">
                        <p class="recipient-name">
                            <i class="bi bi-person"></i>
                            {{ address.recipientName }}
                        </p>
                        <p class="recipient-phone">
                            <i class="bi bi-telephone"></i>
                            {{ address.phone }}
                        </p>
                        <p class="address-text">
                            <i class="bi bi-geo-alt"></i>
                            {{ formatAddress(address) }}
                        </p>
                    </div>
                    <button 
                        v-if="!address.isDefault"
                        class="btn-lux btn-outline btn-sm"
                        @click="setAsDefault(address.id)">
                        <i class="bi bi-star"></i>
                        Đặt làm mặc định
                    </button>
                </div>
            </div>
        </div>

        <!-- Add/Edit Address Modal -->
        <Teleport to="body">
            <div v-if="showFormModal" class="modal-overlay-lux" @click.self="closeModal">
                <div class="modal-content-lux">
                    <div class="modal-header-lux">
                        <h3>
                            <i class="bi bi-geo-alt"></i>
                            {{ isEditing ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới' }}
                        </h3>
                        <button class="close-btn" @click="closeModal">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>

                    <form @submit.prevent="handleSubmit" class="modal-body-lux">
                        <div class="form-grid">
                            <!-- Label -->
                            <div class="form-group">
                                <label class="form-label">Nhãn địa chỉ</label>
                                <div class="input-wrapper">
                                    <i class="bi bi-tag input-icon"></i>
                                    <input 
                                        v-model="formData.label"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="VD: Nhà, Công ty..."
                                    />
                                </div>
                            </div>

                            <!-- Recipient Name -->
                            <div class="form-group">
                                <label class="form-label">
                                    Tên người nhận <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-person input-icon"></i>
                                    <input 
                                        v-model="formData.recipientName"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="Nhập tên người nhận"
                                        required
                                    />
                                </div>
                            </div>

                            <!-- Phone -->
                            <div class="form-group">
                                <label class="form-label">
                                    Số điện thoại <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-telephone input-icon"></i>
                                    <input 
                                        v-model="formData.phone"
                                        type="tel" 
                                        class="form-input" 
                                        placeholder="0123456789"
                                        required
                                    />
                                </div>
                            </div>

                            <!-- Country -->
                            <div class="form-group">
                                <label class="form-label">
                                    Quốc gia <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-globe input-icon"></i>
                                    <select v-model="formData.country" class="form-input" required>
                                        <option value="">Chọn quốc gia</option>
                                        <option value="Vietnam">Việt Nam</option>
                                        <option value="United States">Hoa Kỳ</option>
                                        <option value="Japan">Nhật Bản</option>
                                        <option value="South Korea">Hàn Quốc</option>
                                        <option value="China">Trung Quốc</option>
                                        <option value="Thailand">Thái Lan</option>
                                        <option value="Singapore">Singapore</option>
                                        <option value="Malaysia">Malaysia</option>
                                        <option value="Indonesia">Indonesia</option>
                                        <option value="Philippines">Philippines</option>
                                        <option value="Other">Khác</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Province/City (State) -->
                            <div class="form-group">
                                <label class="form-label">
                                    Tỉnh/Thành phố <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-building input-icon"></i>
                                    <select 
                                        v-if="formData.country === 'Vietnam'"
                                        v-model="formData.provinceId" 
                                        class="form-input" 
                                        @change="onProvinceChange" 
                                        required>
                                        <option value="">Chọn Tỉnh/Thành phố</option>
                                        <option v-for="p in provinces" :key="p.code" :value="p.code">{{ p.name }}</option>
                                    </select>
                                    <input 
                                        v-else
                                        v-model="formData.state"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="Nhập tỉnh/thành phố"
                                        required
                                    />
                                </div>
                            </div>

                            <!-- District -->
                            <div class="form-group">
                                <label class="form-label">
                                    Quận/Huyện <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-building input-icon"></i>
                                    <select 
                                        v-if="formData.country === 'Vietnam'"
                                        v-model="formData.districtId" 
                                        class="form-input" 
                                        @change="onDistrictChange" 
                                        required>
                                        <option value="">Chọn Quận/Huyện</option>
                                        <option v-for="d in districts" :key="d.code" :value="d.code">{{ d.name }}</option>
                                    </select>
                                    <input 
                                        v-else
                                        v-model="formData.city"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="Nhập quận/huyện"
                                        required
                                    />
                                </div>
                            </div>

                            <!-- Ward -->
                            <div class="form-group" v-if="formData.country === 'Vietnam'">
                                <label class="form-label">
                                    Phường/Xã <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-building input-icon"></i>
                                    <select v-model="formData.wardId" class="form-input" required>
                                        <option value="">Chọn Phường/Xã</option>
                                        <option v-for="w in wards" :key="w.code" :value="w.code">{{ w.name }}</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Postal Code -->
                            <div class="form-group">
                                <label class="form-label">Mã bưu điện</label>
                                <div class="input-wrapper">
                                    <i class="bi bi-mailbox input-icon"></i>
                                    <input 
                                        v-model="formData.postalCode"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="VD: 700000"
                                    />
                                </div>
                            </div>

                            <!-- Address Line 1 -->
                            <div class="form-group full-width">
                                <label class="form-label">
                                    Địa chỉ 1 <span class="required">*</span>
                                </label>
                                <div class="input-wrapper">
                                    <i class="bi bi-house input-icon"></i>
                                    <input 
                                        v-model="formData.addressLine1"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="Số nhà, tên đường..."
                                        required
                                    />
                                </div>
                            </div>

                            <!-- Address Line 2 -->
                            <div class="form-group full-width">
                                <label class="form-label">Địa chỉ 2 (Tùy chọn)</label>
                                <div class="input-wrapper">
                                    <i class="bi bi-house-door input-icon"></i>
                                    <input 
                                        v-model="formData.addressLine2"
                                        type="text" 
                                        class="form-input" 
                                        placeholder="Tòa nhà, căn hộ, tầng..."
                                    />
                                </div>
                            </div>

                            <!-- Set as Default -->
                            <div class="form-group full-width">
                                <label class="checkbox-wrapper">
                                    <input type="checkbox" v-model="formData.isDefault" />
                                    <span class="checkmark"></span>
                                    <span class="checkbox-label">Đặt làm địa chỉ mặc định</span>
                                </label>
                            </div>
                        </div>
                    </form>

                    <div class="modal-footer-lux">
                        <button class="btn-lux btn-outline" @click="closeModal">
                            Hủy
                        </button>
                        <button 
                            class="btn-lux btn-gold" 
                            @click="handleSubmit"
                            :disabled="isSubmitting">
                            <i class="bi bi-check-circle" v-if="!isSubmitting"></i>
                            <span class="spinner-border spinner-border-sm" v-else></span>
                            {{ isSubmitting ? 'Đang lưu...' : (isEditing ? 'Cập nhật' : 'Thêm địa chỉ') }}
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>

        <!-- Delete Confirmation Modal -->
        <Teleport to="body">
            <div v-if="showDeleteModal" class="modal-overlay-lux" @click.self="cancelDelete">
                <div class="modal-content-lux modal-sm">
                    <div class="modal-header-lux">
                        <h3>
                            <i class="bi bi-exclamation-triangle text-warning"></i>
                            Xác nhận xóa
                        </h3>
                    </div>
                    <div class="modal-body-lux">
                        <p class="confirm-text">Bạn có chắc chắn muốn xóa địa chỉ này không?</p>
                    </div>
                    <div class="modal-footer-lux">
                        <button class="btn-lux btn-outline" @click="cancelDelete">
                            Hủy
                        </button>
                        <button class="btn-lux btn-danger" @click="deleteAddress">
                            <i class="bi bi-trash"></i>
                            Xóa
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { addressService } from '../../../services/addressService';

const addresses = ref([]);
const isLoading = ref(false);
const isSubmitting = ref(false);
const showFormModal = ref(false);
const showDeleteModal = ref(false);
const isEditing = ref(false);
const addressToDelete = ref(null);
const editingAddressId = ref(null);

// Location data
const provinces = ref([]);
const districts = ref([]);
const wards = ref([]);

const formData = reactive({
    label: '',
    recipientName: '',
    phone: '',
    country: 'Vietnam',
    provinceId: '',
    provinceName: '',
    districtId: '',
    districtName: '',
    wardId: '',
    wardName: '',
    city: '',
    state: '',
    addressLine1: '',
    addressLine2: '',
    postalCode: '',
    isDefault: false
});

onMounted(() => {
    loadAddresses();
    loadProvinces();
});

const loadAddresses = async () => {
    isLoading.value = true;
    try {
        const response = await addressService.getAddresses();
        if (response.success) {
            addresses.value = response.addresses || [];
        }
    } catch (error) {
        console.error('Load addresses error:', error);
        showNotification('Không thể tải danh sách địa chỉ', 'error');
    } finally {
        isLoading.value = false;
    }
};

const loadProvinces = async () => {
    try {
        const response = await fetch('https://provinces.open-api.vn/api/p/');
        provinces.value = await response.json();
    } catch (error) {
        console.error('Load provinces error:', error);
    }
};

const onProvinceChange = async () => {
    formData.districtId = '';
    formData.wardId = '';
    districts.value = [];
    wards.value = [];
    
    if (formData.provinceId) {
        const province = provinces.value.find(p => p.code === parseInt(formData.provinceId));
        formData.provinceName = province?.name || '';
        
        try {
            const response = await fetch(`https://provinces.open-api.vn/api/p/${formData.provinceId}?depth=2`);
            const data = await response.json();
            districts.value = data.districts || [];
        } catch (error) {
            console.error('Load districts error:', error);
        }
    }
};

const onDistrictChange = async () => {
    formData.wardId = '';
    wards.value = [];
    
    if (formData.districtId) {
        const district = districts.value.find(d => d.code === parseInt(formData.districtId));
        formData.districtName = district?.name || '';
        
        try {
            const response = await fetch(`https://provinces.open-api.vn/api/d/${formData.districtId}?depth=2`);
            const data = await response.json();
            wards.value = data.wards || [];
        } catch (error) {
            console.error('Load wards error:', error);
        }
    }
};

const showAddForm = () => {
    resetForm();
    isEditing.value = false;
    showFormModal.value = true;
};

const editAddress = (address) => {
    isEditing.value = true;
    editingAddressId.value = address.id;
    Object.assign(formData, {
        label: address.label || '',
        recipientName: address.recipientName || '',
        phone: address.phone || '',
        country: address.country || 'Vietnam',
        provinceId: address.provinceId || '',
        provinceName: address.provinceName || '',
        districtId: address.districtId || '',
        districtName: address.districtName || '',
        wardId: address.wardId || '',
        wardName: address.wardName || '',
        city: address.city || '',
        state: address.state || '',
        addressLine1: address.addressLine1 || '',
        addressLine2: address.addressLine2 || '',
        postalCode: address.postalCode || '',
        isDefault: address.isDefault || false
    });
    showFormModal.value = true;
};

const handleSubmit = async () => {
    // Get ward name for Vietnam
    if (formData.country === 'Vietnam' && formData.wardId) {
        const ward = wards.value.find(w => w.code === parseInt(formData.wardId));
        formData.wardName = ward?.name || '';
    }
    
    // Map province/district names to city/state for backend
    if (formData.country === 'Vietnam') {
        formData.city = formData.districtName || formData.city;
        formData.state = formData.provinceName || formData.state;
    }

    isSubmitting.value = true;
    try {
        let response;
        if (isEditing.value) {
            response = await addressService.updateAddress(editingAddressId.value, formData);
        } else {
            response = await addressService.createAddress(formData);
        }
        
        if (response.success) {
            showNotification(isEditing.value ? 'Cập nhật địa chỉ thành công!' : 'Thêm địa chỉ thành công!', 'success');
            closeModal();
            loadAddresses();
        }
    } catch (error) {
        console.error('Submit error:', error);
        showNotification(error.message || 'Không thể lưu địa chỉ', 'error');
    } finally {
        isSubmitting.value = false;
    }
};

const setAsDefault = async (addressId) => {
    try {
        const response = await addressService.setDefaultAddress(addressId);
        if (response.success) {
            showNotification('Đã đặt làm địa chỉ mặc định', 'success');
            loadAddresses();
        }
    } catch (error) {
        console.error('Set default error:', error);
        showNotification('Không thể đặt làm mặc định', 'error');
    }
};

const confirmDelete = (address) => {
    addressToDelete.value = address;
    showDeleteModal.value = true;
};

const cancelDelete = () => {
    addressToDelete.value = null;
    showDeleteModal.value = false;
};

const deleteAddress = async () => {
    if (!addressToDelete.value) return;
    
    try {
        const response = await addressService.deleteAddress(addressToDelete.value.id);
        if (response.success) {
            showNotification('Đã xóa địa chỉ', 'success');
            loadAddresses();
        }
    } catch (error) {
        console.error('Delete error:', error);
        showNotification('Không thể xóa địa chỉ', 'error');
    } finally {
        cancelDelete();
    }
};

const closeModal = () => {
    showFormModal.value = false;
    resetForm();
};

const resetForm = () => {
    Object.assign(formData, {
        label: '',
        recipientName: '',
        phone: '',
        country: 'Vietnam',
        provinceId: '',
        provinceName: '',
        districtId: '',
        districtName: '',
        wardId: '',
        wardName: '',
        city: '',
        state: '',
        addressLine1: '',
        addressLine2: '',
        postalCode: '',
        isDefault: false
    });
    editingAddressId.value = null;
    districts.value = [];
    wards.value = [];
};

const formatAddress = (address) => {
    const parts = [
        address.addressLine1,
        address.addressLine2,
        address.wardName,
        address.city || address.districtName,
        address.state || address.provinceName,
        address.country,
        address.postalCode
    ].filter(Boolean);
    return parts.join(', ');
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
.my-addresses-lux {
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
    display: flex;
    justify-content: space-between;
    align-items: center;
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

/* Loading & Empty States */
.loading-state, .empty-state-lux {
    text-align: center;
    padding: 5rem 2rem;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.spinner-ring {
    width: 50px;
    height: 50px;
    border: 3px solid #f0f0f0;
    border-top-color: #1a1a1a;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
}

@keyframes spin { to { transform: rotate(360deg); } }

.empty-icon {
    width: 100px;
    height: 100px;
    background: #f8f9fa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
}

.empty-icon i { font-size: 3rem; color: #dee2e6; }

/* Addresses List */
.addresses-list-lux {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 1.5rem;
}

.address-card-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 20px;
    padding: 1.5rem;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
    display: flex;
    flex-direction: column;
}

.address-card-lux:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
}

.address-card-lux.is-default {
    border: 2px solid #1a1a1a;
}

.address-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.25rem;
}

.address-badges {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
}

.badge-default {
    background: #1a1a1a;
    color: #fff;
    padding: 0.4rem 0.8rem;
    border-radius: 100px;
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 0.35rem;
}

.badge-label {
    background: #f8f9fa;
    color: #495057;
    padding: 0.4rem 0.8rem;
    border-radius: 100px;
    font-size: 0.75rem;
    font-weight: 700;
}

.address-actions {
    display: flex;
    gap: 0.5rem;
}

.action-btn {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    border: 1px solid #eee;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    color: #666;
}

.action-btn:hover { background: #f8f9fa; color: #1a1a1a; border-color: #1a1a1a; }
.action-btn.delete:hover { border-color: #dc3545; color: #dc3545; background: #fff5f5; }

.address-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.address-info {
    font-size: 0.95rem;
    line-height: 1.6;
}

.recipient-name { font-weight: 800; color: #1a1a1a; font-size: 1.1rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.75rem; }
.recipient-phone { color: #666; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.75rem; }
.address-text { color: #495057; display: flex; align-items: center; gap: 0.75rem; }

.address-info i { color: #adb5bd; width: 1.25rem; }

/* Modal Styles */
.modal-overlay-lux {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 1.5rem;
}

.modal-content-lux {
    background: #fff;
    width: 100%;
    max-width: 650px;
    border-radius: 28px;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.modal-header-lux {
    padding: 1.75rem 2rem;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header-lux h3 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 800;
    color: #1a1a1a;
    display: flex;
    align-items: center;
    gap: 1rem;
}

.modal-body-lux {
    padding: 2rem;
    overflow-y: auto;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
}

.form-group.full-width { grid-column: span 2; }

.form-label { font-size: 0.8rem; font-weight: 800; color: #1a1a1a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; display: block; }
.required { color: var(--sunny-primary, #28a745); }

.input-wrapper { position: relative; }
.input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #adb5bd; }
.form-input { 
    width: 100%; 
    padding: 0.875rem 1rem 0.875rem 2.75rem; 
    background: #fdfdfd; 
    border: 1.5px solid #eee; 
    border-radius: 12px; 
    font-weight: 600; 
    transition: all 0.2s; 
}
.form-input:focus { border-color: #1a1a1a; background: #fff; outline: none; box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.05); }

.checkbox-wrapper { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; }
.checkbox-label { font-weight: 700; color: #1a1a1a; font-size: 0.95rem; }

.modal-footer-lux { padding: 1.5rem 2rem; border-top: 1px solid #f0f0f0; display: flex; gap: 1rem; justify-content: flex-end; }

/* Buttons */
.btn-lux {
    padding: 0.75rem 1.5rem;
    border-radius: 12px;
    font-weight: 700;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
}

.btn-outline {
    background: #fff;
    border: 1.5px solid #ddd;
    color: #1a1a1a;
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

.btn-danger {
    background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
    color: #fff;
    box-shadow: 0 4px 15px rgba(244, 67, 54, 0.3);
}

.btn-danger:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(244, 67, 54, 0.4);
}

.btn-sm {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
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
    .page-header-lux {
        flex-direction: column;
        align-items: stretch;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .form-group.full-width {
        grid-column: span 1;
    }

    .address-body {
        flex-direction: column;
    }

    .modal-content-lux {
        max-height: 95vh;
    }

    .modal-body-lux {
        padding: 1rem 1.5rem;
    }
}
</style>
