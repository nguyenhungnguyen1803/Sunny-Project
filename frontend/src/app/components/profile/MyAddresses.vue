<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue';
import { addressService } from '../../../services/addressService';
import { locationService } from '../../../services/locationService';
import { useToast } from 'vue-toastification';
import { ElMessageBox } from 'element-plus';

const toast = useToast();

const addresses = ref([]);
const isLoading = ref(false);
const showAddressModal = ref(false);
const isEditing = ref(false);
const isSaving = ref(false);

// Location data
const countries = ref([]);
const provinces = ref([]);
const districts = ref([]);
const wards = ref([]);

// Loading states
const loadingProvinces = ref(false);
const loadingDistricts = ref(false);
const loadingWards = ref(false);

const addressForm = reactive({
    id: null,
    recipientName: '',
    phone: '',
    phoneCode: '+84', // Mã vùng điện thoại
    addressLine1: '', // Số nhà, tên đường
    addressLine2: '', // Ghi chú bổ sung
    country: 'VN', // Mã quốc gia
    countryName: 'Vietnam',
    province: '', // Tỉnh/Thành phố
    provinceName: '',
    district: '', // Quận/Huyện
    districtName: '',
    ward: '', // Phường/Xã
    wardName: '',
    city: '', // For backward compatibility
    state: '', // For backward compatibility
    postalCode: '',
    isDefault: false
});

// Computed full phone number
const fullPhoneNumber = computed(() => {
    if (!addressForm.phone) return '';
    return `${addressForm.phoneCode} ${addressForm.phone}`;
});

// Filter function for country select
const filterCountry = (query, item) => {
    if (!query) return true;
    const searchTerm = query.toLowerCase();
    return (
        item.name.toLowerCase().includes(searchTerm) ||
        item.dialCode?.includes(searchTerm) ||
        item.code?.toLowerCase().includes(searchTerm)
    );
};

onMounted(async () => {
    await loadCountries();
    await loadAddresses();
});

const loadCountries = async () => {
    try {
        countries.value = await locationService.getCountries();
    } catch (error) {
        console.error('Load countries error:', error);
        toast.error('Không thể tải danh sách quốc gia!');
    }
};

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

// Watch country change to load provinces and set phone code
watch(() => addressForm.country, async (newCountry) => {
    if (!newCountry) return;
    
    // Find selected country and set phone code
    const country = countries.value.find(c => c.code === newCountry);
    if (country) {
        addressForm.phoneCode = country.dialCode;
        addressForm.countryName = country.name;
    }
    
    // Reset dependent fields
    addressForm.province = '';
    addressForm.district = '';
    addressForm.ward = '';
    provinces.value = [];
    districts.value = [];
    wards.value = [];
    
    // Load provinces for selected country
    if (newCountry === 'VN') {
        await loadProvinces();
    }
});

// Watch province change to load districts
watch(() => addressForm.province, async (newProvince) => {
    if (!newProvince) {
        districts.value = [];
        wards.value = [];
        return;
    }
    
    // Set province name
    const province = provinces.value.find(p => p.code == newProvince);
    if (province) {
        addressForm.provinceName = province.name;
        addressForm.city = province.name; // For backward compatibility
    }
    
    // Reset dependent fields
    addressForm.district = '';
    addressForm.ward = '';
    wards.value = [];
    
    await loadDistricts(newProvince);
});

// Watch district change to load wards
watch(() => addressForm.district, async (newDistrict) => {
    if (!newDistrict) {
        wards.value = [];
        return;
    }
    
    // Set district name
    const district = districts.value.find(d => d.code == newDistrict);
    if (district) {
        addressForm.districtName = district.name;
        addressForm.state = district.name; // For backward compatibility
    }
    
    // Reset dependent field
    addressForm.ward = '';
    
    await loadWards(newDistrict);
});

// Watch ward change to set name
watch(() => addressForm.ward, (newWard) => {
    if (!newWard) return;
    
    const ward = wards.value.find(w => w.code == newWard);
    if (ward) {
        addressForm.wardName = ward.name;
    }
});

const loadProvinces = async () => {
    loadingProvinces.value = true;
    try {
        provinces.value = await locationService.getProvinces(addressForm.country);
    } catch (error) {
        console.error('Load provinces error:', error);
    } finally {
        loadingProvinces.value = false;
    }
};

const loadDistricts = async (provinceCode) => {
    loadingDistricts.value = true;
    try {
        districts.value = await locationService.getDistricts(provinceCode, addressForm.country);
    } catch (error) {
        console.error('Load districts error:', error);
    } finally {
        loadingDistricts.value = false;
    }
};

const loadWards = async (districtCode) => {
    loadingWards.value = true;
    try {
        wards.value = await locationService.getWards(districtCode, addressForm.country);
    } catch (error) {
        console.error('Load wards error:', error);
    } finally {
        loadingWards.value = false;
    }
};

const openAddModal = () => {
    isEditing.value = false;
    resetForm();
    showAddressModal.value = true;
};

const openEditModal = async (address) => {
    isEditing.value = true;
    
    // Set country first
    addressForm.country = address.country || 'VN';
    
    // Wait for country-specific data to load
    if (addressForm.country === 'VN') {
        await loadProvinces();
        
        // Find and set province
        if (address.city) {
            const province = provinces.value.find(p => 
                p.name === address.city || p.fullName === address.city
            );
            if (province) {
                addressForm.province = province.code;
                await loadDistricts(province.code);
                
                // Find and set district
                if (address.state) {
                    const district = districts.value.find(d => 
                        d.name === address.state || d.fullName === address.state
                    );
                    if (district) {
                        addressForm.district = district.code;
                        await loadWards(district.code);
                    }
                }
            }
        }
    }
    
    // Set form values
    addressForm.id = address.id;
    addressForm.recipientName = address.recipientName;
    
    // Parse phone number
    const fullPhone = address.phone || '';
    const phoneMatch = fullPhone.match(/^(\+\d+)\s*(.+)$/);
    if (phoneMatch) {
        addressForm.phoneCode = phoneMatch[1];
        addressForm.phone = phoneMatch[2];
    } else {
        addressForm.phone = fullPhone;
    }
    
    addressForm.addressLine1 = address.addressLine1;
    addressForm.addressLine2 = address.addressLine2 || '';
    addressForm.city = address.city;
    addressForm.state = address.state || '';
    addressForm.postalCode = address.postalCode || '';
    addressForm.isDefault = address.isDefault;
    
    showAddressModal.value = true;
};

const resetForm = () => {
    addressForm.id = null;
    addressForm.recipientName = '';
    addressForm.phone = '';
    addressForm.phoneCode = '+84';
    addressForm.addressLine1 = '';
    addressForm.addressLine2 = '';
    addressForm.country = 'VN';
    addressForm.countryName = 'Vietnam';
    addressForm.province = '';
    addressForm.provinceName = '';
    addressForm.district = '';
    addressForm.districtName = '';
    addressForm.ward = '';
    addressForm.wardName = '';
    addressForm.city = '';
    addressForm.state = '';
    addressForm.postalCode = '';
    addressForm.isDefault = false;
    
    provinces.value = [];
    districts.value = [];
    wards.value = [];
};

const formatPhoneInput = () => {
    // Remove all non-digit characters
    addressForm.phone = addressForm.phone.replace(/\D/g, '');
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
    
    // Validate phone number format (10-11 digits for Vietnam)
    if (addressForm.country === 'VN') {
        const phoneDigits = addressForm.phone.replace(/\D/g, '');
        if (!/^\d{10,11}$/.test(phoneDigits)) {
            toast.error('Số điện thoại phải có 10-11 chữ số!');
            return false;
        }
    } else if (!locationService.validatePhoneNumber(addressForm.phone, addressForm.country)) {
        toast.error('Số điện thoại không hợp lệ!');
        return false;
    }
    
    if (!addressForm.addressLine1.trim()) {
        toast.error('Vui lòng nhập địa chỉ!');
        return false;
    }
    
    // For Vietnam, require province
    if (addressForm.country === 'VN' && !addressForm.province) {
        toast.error('Vui lòng chọn Tỉnh/Thành phố!');
        return false;
    }
    
    // For Vietnam, require district
    if (addressForm.country === 'VN' && !addressForm.district) {
        toast.error('Vui lòng chọn Quận/Huyện!');
        return false;
    }
    
    // Validate postal code if provided
    if (addressForm.postalCode && !locationService.validatePostalCode(addressForm.postalCode, addressForm.country)) {
        toast.error('Mã bưu điện không hợp lệ!');
        return false;
    }
    
    return true;
};

const handleSave = async () => {
    if (!validateForm()) return;

    isSaving.value = true;
    try {
        // Prepare data for backend
        const saveData = {
            recipientName: addressForm.recipientName,
            phone: fullPhoneNumber.value,
            addressLine1: addressForm.addressLine1,
            addressLine2: addressForm.addressLine2,
            city: addressForm.provinceName || addressForm.city, // Tỉnh/Thành phố
            state: addressForm.districtName || addressForm.state, // Quận/Huyện
            country: addressForm.countryName,
            postalCode: addressForm.postalCode,
            isDefault: addressForm.isDefault
        };
        
        // Add ward info to addressLine2 if available
        if (addressForm.wardName) {
            saveData.addressLine2 = addressForm.wardName + 
                (addressForm.addressLine2 ? ', ' + addressForm.addressLine2 : '');
        }

        let response;
        if (isEditing.value) {
            response = await addressService.updateAddress(addressForm.id, saveData);
        } else {
            response = await addressService.createAddress(saveData);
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
                    <i class="bi bi-geo-alt me-2 text-sunny"></i>
                    Địa chỉ của tôi
                </h3>
                <p class="content-subtitle">Quản lý địa chỉ giao hàng của bạn</p>
            </div>
            <button @click="openAddModal" class="btn btn-sunny">
                <i class="bi bi-plus-circle me-2"></i>
                Thêm địa chỉ mới
            </button>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-sunny" role="status">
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
                        <button @click="openEditModal(address)" class="btn btn-sm btn-outline-sunny me-2">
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
            width="650px"
            :close-on-click-modal="false"
        >
            <el-form :model="addressForm" label-position="top">
                <!-- Recipient Name -->
                <el-form-item label="Tên người nhận *" required>
                    <el-input 
                        v-model="addressForm.recipientName"
                        placeholder="Nhập tên người nhận"
                        clearable
                    />
                </el-form-item>

                <!-- Country Selection -->
                <el-form-item label="Quốc gia *" required>
                    <el-select
                        v-model="addressForm.country"
                        placeholder="Chọn quốc gia"
                        filterable
                        :filter-method="filterCountry"
                        style="width: 100%"
                    >
                        <el-option
                            v-for="country in countries"
                            :key="country.code"
                            :label="`${country.name} ${country.dialCode}`"
                            :value="country.code"
                        >
                            <span>{{ country.flag }} {{ country.name }}</span>
                            <span style="float: right; color: #8492a6; font-size: 13px">
                                {{ country.dialCode }}
                            </span>
                        </el-option>
                    </el-select>
                </el-form-item>

                <!-- Phone Number -->
                <el-form-item label="Số điện thoại *" required>
                    <div class="row g-2">
                        <div class="col-4">
                            <el-input
                                v-model="addressForm.phoneCode"
                                placeholder="+84"
                                disabled
                            >
                                <template #prepend>
                                    <i class="bi bi-telephone"></i>
                                </template>
                            </el-input>
                        </div>
                        <div class="col-8">
                            <el-input 
                                v-model="addressForm.phone"
                                placeholder="Ví dụ: 0912345678"
                                clearable
                                maxlength="11"
                                @input="formatPhoneInput"
                            />
                        </div>
                    </div>
                    <small class="text-muted d-block mt-1">
                        <i class="bi bi-info-circle me-1"></i>
                        Ví dụ: {{ addressForm.country === 'VN' ? '0912345678' : '1234567890' }}
                    </small>
                </el-form-item>

                <!-- Vietnam Address Fields -->
                <template v-if="addressForm.country === 'VN'">
                    <!-- Province/City -->
                    <el-form-item label="Tỉnh/Thành phố *" required>
                        <el-select
                            v-model="addressForm.province"
                            placeholder="Chọn Tỉnh/Thành phố"
                            filterable
                            :loading="loadingProvinces"
                            style="width: 100%"
                        >
                            <el-option
                                v-for="province in provinces"
                                :key="province.code"
                                :label="province.name"
                                :value="province.code"
                            />
                        </el-select>
                    </el-form-item>

                    <!-- District -->
                    <el-form-item label="Quận/Huyện *" required>
                        <el-select
                            v-model="addressForm.district"
                            placeholder="Chọn Quận/Huyện"
                            filterable
                            :loading="loadingDistricts"
                            :disabled="!addressForm.province"
                            style="width: 100%"
                        >
                            <el-option
                                v-for="district in districts"
                                :key="district.code"
                                :label="district.name"
                                :value="district.code"
                            />
                        </el-select>
                    </el-form-item>

                    <!-- Ward -->
                    <el-form-item label="Phường/Xã">
                        <el-select
                            v-model="addressForm.ward"
                            placeholder="Chọn Phường/Xã (tùy chọn)"
                            filterable
                            :loading="loadingWards"
                            :disabled="!addressForm.district"
                            clearable
                            style="width: 100%"
                        >
                            <el-option
                                v-for="ward in wards"
                                :key="ward.code"
                                :label="ward.name"
                                :value="ward.code"
                            />
                        </el-select>
                    </el-form-item>
                </template>

                <!-- Generic Address Fields for Other Countries -->
                <template v-else>
                    <div class="row">
                        <div class="col-md-6">
                            <el-form-item label="City/State">
                                <el-input 
                                    v-model="addressForm.city"
                                    placeholder="Enter city or state"
                                    clearable
                                />
                            </el-form-item>
                        </div>
                        <div class="col-md-6">
                            <el-form-item label="Province/Region">
                                <el-input 
                                    v-model="addressForm.state"
                                    placeholder="Optional"
                                    clearable
                                />
                            </el-form-item>
                        </div>
                    </div>
                </template>

                <!-- Street Address -->
                <el-form-item label="Địa chỉ (Số nhà, tên đường) *" required>
                    <el-input 
                        v-model="addressForm.addressLine1"
                        placeholder="Ví dụ: 123 Nguyễn Huệ"
                        clearable
                    />
                </el-form-item>

                <!-- Additional Details -->
                <el-form-item label="Thông tin bổ sung">
                    <el-input 
                        v-model="addressForm.addressLine2"
                        type="textarea"
                        :rows="2"
                        placeholder="Tòa nhà, căn hộ, tầng, ghi chú giao hàng... (tùy chọn)"
                    />
                </el-form-item>

                <!-- Postal Code -->
                <el-form-item label="Mã bưu điện">
                    <el-input 
                        v-model="addressForm.postalCode"
                        placeholder="Nhập mã bưu điện (tùy chọn)"
                        clearable
                    />
                </el-form-item>

                <!-- Default Checkbox -->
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
                        class="btn-sunny-el"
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

.text-sunny {
    color: #FB8C00;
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
    border-color: #FB8C00;
    box-shadow: 0 4px 12px rgba(251, 140, 0, 0.15);
}

.address-header {
    padding: 1rem 1.25rem;
    background: #FFF8F0;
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

/* Custom Element Plus Button Color */
:deep(.btn-sunny-el) {
    background-color: #FB8C00 !important;
    border-color: #FB8C00 !important;
}

:deep(.btn-sunny-el:hover) {
    background-color: #F57C00 !important;
    border-color: #F57C00 !important;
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
