<template>
  <div class="admin-vouchers-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-ticket-perforated text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Quản Lý Khuyến Mãi</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Thiết Lập & Theo Dõi Chiến Dịch Voucher</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="openAddDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            TẠO VOUCHER MỚI
          </el-button>
        </div>
      </div>
    </div>

    <!-- Search & Filter Area -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-5">
            <div class="search-input-lux">
              <i class="bi bi-search search-icon"></i>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Tìm theo mã voucher hoặc mô tả..." 
                @input="handleSearch"
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-7">
            <div class="filter-pills d-flex gap-3 justify-content-md-end">
              <div class="stat-pill-lux info">
                <span class="label">TỔNG CỘNG</span>
                <span class="value">{{ vouchers.length }}</span>
              </div>
              <div class="stat-pill-lux success">
                <span class="label">ĐANG CHẠY</span>
                <span class="value">{{ vouchers.filter(v => isVoucherActive(v)).length }}</span>
              </div>
              <div class="stat-pill-lux danger">
                <span class="label">HẾT HẠN/TẮT</span>
                <span class="value">{{ vouchers.filter(v => !isVoucherActive(v)).length }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table Section -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="vouchers"
          v-loading="loading"
          style="width: 100%"
          :empty-text="'Không tìm thấy voucher nào'"
          class="lux-premium-table"
        >
          <el-table-column label="THÔNG TIN VOUCHER" min-width="250">
            <template #default="scope">
              <div class="voucher-cell-lux d-flex align-items-center gap-3 py-2">
                <div class="voucher-icon-wrap bg-light-soft text-accent">
                  <i class="bi bi-ticket-detailed"></i>
                </div>
                <div class="voucher-meta-lux">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="code-tag-lux">{{ scope.row.code }}</span>
                    <span v-if="scope.row.discountType === 'PERCENTAGE'" class="type-badge-lux">%</span>
                    <span v-else class="type-badge-lux">đ</span>
                  </div>
                  <h6 class="fw-700 text-main mb-1">{{ scope.row.description || 'Không có mô tả' }}</h6>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ TRỊ GIẢM" width="200">
            <template #default="scope">
              <div class="discount-cell-lux">
                <div class="fw-800 text-accent fs-5">
                  {{ scope.row.discountType === 'PERCENTAGE' ? `${scope.row.discountValue}%` : formatPrice(scope.row.discountValue) }}
                </div>
                <div class="x-small text-muted ls-wide">
                  Đơn tối thiểu: {{ formatPrice(scope.row.minOrderAmount) }}
                  <span v-if="scope.row.maxDiscountAmount && scope.row.discountType === 'PERCENTAGE'">
                    <br>Giảm tối đa: {{ formatPrice(scope.row.maxDiscountAmount) }}
                  </span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="THỜI GIAN ÁP DỤNG" width="250">
            <template #default="scope">
              <div class="date-cell-lux">
                <div class="d-flex align-items-center gap-2 mb-1">
                  <i class="bi bi-calendar-event smaller text-muted"></i>
                  <span class="smaller fw-600">{{ formatDate(scope.row.startDate) }}</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-calendar-x smaller text-muted"></i>
                  <span class="smaller fw-600">{{ formatDate(scope.row.endDate) }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="LƯỢT DÙNG" width="180" align="center">
            <template #default="scope">
              <div class="usage-cell-lux">
                <div class="usage-count mb-1">
                  <span class="fw-800 text-main">{{ scope.row.usageCount }}</span>
                  <span class="text-muted mx-1">/</span>
                  <span class="text-muted">{{ scope.row.usageLimit || '∞' }}</span>
                </div>
                <div class="usage-progress-lux">
                  <div 
                    class="progress-bar" 
                    :style="{ 
                      width: calculateUsagePercent(scope.row) + '%', 
                      background: calculateUsagePercent(scope.row) > 90 ? '#ff4d4f' : '#28a745' 
                    }"
                  ></div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="180" align="center">
            <template #default="scope">
              <div class="status-wrap-lux">
                <span class="lux-status-badge mb-2" :class="getVoucherStatus(scope.row).type">
                  <i :class="getVoucherStatus(scope.row).icon"></i>
                  {{ getVoucherStatus(scope.row).text }}
                </span>
                <el-switch 
                  v-model="scope.row.isActive" 
                  @change="handleToggleStatus(scope.row)"
                  size="small"
                  active-color="#28a745"
                />
              </div>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="120" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Chỉnh sửa" placement="top" effect="dark">
                  <button class="lux-icon-btn primary" @click="openEditDialog(scope.row)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Danh sách sử dụng" placement="top" effect="dark">
                  <button class="lux-icon-btn info" @click="openUsageDialog(scope.row)">
                    <i class="bi bi-people"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Xóa" placement="top" effect="dark">
                  <button class="lux-icon-btn danger" @click="handleDelete(scope.row)">
                    <i class="bi bi-trash3"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Voucher Form Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'CẬP NHẬT VOUCHER' : 'TẠO VOUCHER MỚI'"
      width="700px"
      class="lux-premium-dialog"
      destroy-on-close
    >
      <div class="dialog-scroll-area p-2">
        <el-form
          :model="voucherForm"
          :rules="formRules"
          ref="voucherFormRef"
          label-position="top"
          class="lux-form-grid"
        >
          <div class="row g-4">
            <div class="col-md-6">
              <el-form-item label="Mã Voucher" prop="code" class="lux-form-item">
                <el-input 
                  v-model="voucherForm.code" 
                  placeholder="Vđ: SUNNY10, GIAM50K..." 
                  :disabled="isEditMode"
                  class="text-uppercase"
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Loại giảm giá" prop="discountType" class="lux-form-item">
                <el-select v-model="voucherForm.discountType" style="width: 100%">
                  <el-option label="Phần trăm (%)" value="PERCENTAGE" />
                  <el-option label="Số tiền cố định (đ)" value="FIXED_AMOUNT" />
                </el-select>
              </el-form-item>
            </div>

            <div class="col-12">
              <el-form-item label="Mô tả khuyến mãi" prop="description" class="lux-form-item">
                <el-input 
                  v-model="voucherForm.description" 
                  type="textarea" 
                  rows="2" 
                  placeholder="Nhập nội dung hiển thị cho khách hàng..." 
                />
              </el-form-item>
            </div>

            <div class="col-md-6">
              <el-form-item label="Giá trị giảm" prop="discountValue" class="lux-form-item">
                <el-input-number 
                  v-model="voucherForm.discountValue" 
                  :min="0" 
                  style="width: 100%" 
                  :controls="false"
                >
                  <template #append>{{ voucherForm.discountType === 'PERCENTAGE' ? '%' : 'đ' }}</template>
                </el-input-number>
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Giảm tối đa (Nếu là %)" class="lux-form-item">
                <el-input-number 
                  v-model="voucherForm.maxDiscountAmount" 
                  :min="0" 
                  style="width: 100%" 
                  :controls="false"
                  :disabled="voucherForm.discountType === 'FIXED_AMOUNT'"
                />
              </el-form-item>
            </div>

            <div class="col-md-6">
              <el-form-item label="Đơn tối thiểu" class="lux-form-item">
                <el-input-number v-model="voucherForm.minOrderAmount" :min="0" style="width: 100%" :controls="false" />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Giới hạn lượt dùng" class="lux-form-item">
                <el-input-number v-model="voucherForm.usageLimit" :min="0" style="width: 100%" />
              </el-form-item>
            </div>

            <div class="col-md-6">
              <el-form-item label="Ngày Bắt Đầu" prop="startDate" class="lux-form-item">
                <el-date-picker
                  v-model="voucherForm.startDate"
                  type="datetime"
                  placeholder="Chọn thời gian"
                  style="width: 100%"
                  format="DD/MM/YYYY HH:mm"
                  value-format="YYYY-MM-DDTHH:mm:ss"
                />
              </el-form-item>
            </div>
            <div class="col-md-6">
              <el-form-item label="Ngày Kết Thúc" prop="endDate" class="lux-form-item">
                <el-date-picker
                  v-model="voucherForm.endDate"
                  type="datetime"
                  placeholder="Chọn thời gian"
                  style="width: 100%"
                  format="DD/MM/YYYY HH:mm"
                  value-format="YYYY-MM-DDTHH:mm:ss"
                />
              </el-form-item>
            </div>

            <div class="col-md-6">
              <el-form-item label="Lượt dùng mỗi khách" class="lux-form-item">
                <el-input-number v-model="voucherForm.perUserLimit" :min="1" style="width: 100%" />
              </el-form-item>
            </div>
            <div class="col-md-6 d-flex align-items-center pt-4">
              <el-checkbox v-model="voucherForm.isActive" label="Kích hoạt ngay" border />
            </div>
          </div>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="dialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="handleSubmit" :disabled="submitting">
            <span v-if="!submitting">{{ isEditMode ? 'LƯU THAY ĐỔI' : 'TẠO VOUCHER' }}</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG LƯU...</span>
          </button>
        </div>
      </template>
    </el-dialog>


    <!-- Usage List Dialog -->
    <el-dialog
      v-model="usageDialogVisible"
      title="DANH SÁCH SỬ DỤNG VOUCHER"
      width="800px"
      class="lux-premium-dialog"
      destroy-on-close
    >
      <div v-loading="usageLoading" class="p-2">
         <el-table :data="usageList" style="width: 100%" class="lux-premium-table" empty-text="Chưa có ai sử dụng voucher này">
            <el-table-column prop="orderNumber" label="MÃ ĐƠN HÀNG" width="150" fw-bold />
            <el-table-column prop="customerName" label="KHÁCH HÀNG" min-width="180">
                <template #default="scope">
                    <div>
                        <div class="fw-700">{{ scope.row.customerName }}</div>
                        <div class="text-muted x-small">{{ scope.row.customerEmail }}</div>
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="THỜI GIAN" width="180">
                <template #default="scope">
                    {{ formatDate(scope.row.usageDate) }}
                </template>
            </el-table-column>
             <el-table-column label="GIẢM GIÁ" width="150" align="right">
                 <template #default="scope">
                     <span class="text-accent fw-700">-{{ formatPrice(scope.row.discountAmount) }}</span>
                 </template>
             </el-table-column>
             <el-table-column label="TỔNG ĐƠN" width="150" align="right">
                 <template #default="scope">
                     <span class="fw-700">{{ formatPrice(scope.row.orderTotal) }}</span>
                 </template>
             </el-table-column>
             <el-table-column label="TRẠNG THÁI" width="120" align="center">
                 <template #default="scope">
                     <span v-if="scope.row.orderStatus === 'CANCELLED'" class="badge bg-danger text-white">ĐÃ HỦY</span>
                     <span v-else class="badge bg-success text-white">HOÀN THÀNH</span>
                 </template>
             </el-table-column>
         </el-table>
      </div>
       <template #footer>
        <div class="dialog-lux-footer d-flex justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="usageDialogVisible = false">ĐÓNG</button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import voucherService from '../../../services/voucherService';
import dayjs from 'dayjs';

const vouchers = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const dialogVisible = ref(false);
const isEditMode = ref(false);
const submitting = ref(false);
const voucherFormRef = ref(null);
const usageDialogVisible = ref(false);
const usageLoading = ref(false);
const usageList = ref([]);

const voucherForm = ref({
  code: '',
  description: '',
  discountType: 'PERCENTAGE',
  discountValue: 0,
  minOrderAmount: 0,
  maxDiscountAmount: null,
  startDate: '',
  endDate: '',
  usageLimit: null,
  perUserLimit: 1,
  isActive: true
});

const formRules = {
  code: [{ required: true, message: 'Nhập mã voucher', trigger: 'blur' }],
  discountType: [{ required: true, message: 'Chọn loại giảm giá', trigger: 'change' }],
  discountValue: [{ required: true, message: 'Nhập giá trị giảm', trigger: 'blur' }],
  startDate: [{ required: true, message: 'Chọn ngày bắt đầu', trigger: 'change' }],
  endDate: [{ required: true, message: 'Chọn ngày kết thúc', trigger: 'change' }]
};

const fetchVouchers = async () => {
  loading.value = true;
  try {
    vouchers.value = await voucherService.getAllVouchers({ search: searchQuery.value });
  } catch (error) {
    ElMessage.error('Không thể tải danh sách voucher');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => fetchVouchers();

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const formatDate = (date) => {
  return dayjs(date).format('HH:mm DD/MM/YYYY');
};

const calculateUsagePercent = (voucher) => {
  if (!voucher.usageLimit) return 0;
  return Math.min((voucher.usageCount / voucher.usageLimit) * 100, 100);
};

const isVoucherActive = (voucher) => {
  if (!voucher.isActive) return false;
  const now = dayjs();
  return now.isAfter(dayjs(voucher.startDate)) && now.isBefore(dayjs(voucher.endDate));
};

const getVoucherStatus = (voucher) => {
  const now = dayjs();
  if (!voucher.isActive) return { type: 'danger', text: 'ĐÃ TẮT', icon: 'bi bi-pause-circle' };
  if (now.isBefore(dayjs(voucher.startDate))) return { type: 'warning', text: 'SẮP DIỄN RA', icon: 'bi bi-clock' };
  if (now.isAfter(dayjs(voucher.endDate))) return { type: 'danger', text: 'HẾT HẠN', icon: 'bi bi-calendar-x' };
  if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) return { type: 'danger', text: 'HẾT LƯỢT', icon: 'bi bi-slash-circle' };
  return { type: 'success', text: 'ĐANG CHẠY', icon: 'bi bi-lightning-charge' };
};

const openAddDialog = () => {
  isEditMode.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (voucher) => {
  isEditMode.value = true;
  voucherForm.value = { ...voucher };
  dialogVisible.value = true;
};

const resetForm = () => {
  voucherForm.value = {
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscountAmount: null,
    startDate: dayjs().format('YYYY-MM-DDTHH:mm:ss'),
    endDate: dayjs().add(7, 'day').format('YYYY-MM-DDTHH:mm:ss'),
    usageLimit: null,
    perUserLimit: 1,
    isActive: true
  };
};

const handleSubmit = async () => {
  if (!voucherFormRef.value) return;
  await voucherFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const payload = { ...voucherForm.value };
        payload.code = payload.code.toUpperCase();
        
        if (isEditMode.value) {
          await voucherService.updateVoucher(payload.id, payload);
          ElMessage.success('Cập nhật voucher thành công');
        } else {
          await voucherService.createVoucher(payload);
          ElMessage.success('Tạo voucher thành công');
        }
        dialogVisible.value = false;
        fetchVouchers();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        submitting.value = false;
      }
    }
  });
};



const openUsageDialog = async (voucher) => {
    usageDialogVisible.value = true;
    usageLoading.value = true;
    try {
        usageList.value = await voucherService.getVoucherUsage(voucher.id);
    } catch (error) {
        ElMessage.error('Không thể tải danh sách sử dụng');
    } finally {
        usageLoading.value = false;
    }
};

const handleToggleStatus = async (voucher) => {
  try {
    await voucherService.toggleVoucherStatus(voucher.id);
    ElMessage.success(`${voucher.isActive ? 'Kích hoạt' : 'Tắt'} voucher thành công`);
  } catch (error) {
    voucher.isActive = !voucher.isActive; // Revert switch if failed
    ElMessage.error('Không thể cập nhật trạng thái');
  }
};

const handleDelete = (voucher) => {
  ElMessageBox.confirm(`Xác nhận xóa voucher ${voucher.code}?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'XÓA NGAY',
    cancelButtonText: 'HỦY',
    confirmButtonClass: 'lux-danger-btn'
  }).then(async () => {
    try {
      await voucherService.deleteVoucher(voucher.id);
      ElMessage.success('Đã xóa voucher');
      fetchVouchers();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Không thể xóa voucher';
      ElMessage.error(errorMsg);
    }
  }).catch(() => {});
};

onMounted(fetchVouchers);
</script>

<style scoped>
.admin-vouchers-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.title-icon-lux {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(255, 140, 0, 0.1); }
.text-accent { color: #ff8c00; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.fw-700 { font-weight: 700; }
.fw-600 { font-weight: 600; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-action-btn {
  background: #111 !important;
  border: none !important;
  border-radius: 12px !important;
  padding: 1rem 2rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.lux-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
  background: #333 !important;
}

.lux-data-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.05);
}

.search-input-lux {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 1.25rem;
  color: #adb5bd;
}

.lux-input-field {
  width: 100%;
  padding: 0.9rem 1rem 0.9rem 3rem;
  border: 1px solid #eee;
  border-radius: 15px;
  background: #f8f9fa;
  font-size: 0.95rem;
  transition: all 0.3s;
}

.lux-input-field:focus {
  outline: none;
  background: white;
  border-color: #ff8c00;
  box-shadow: 0 0 0 4px rgba(255, 140, 0, 0.05);
}

.stat-pill-lux {
  display: flex;
  flex-direction: column;
  padding: 0.6rem 1.25rem;
  border-radius: 12px;
  min-width: 120px;
}

.stat-pill-lux.info { background: #fff7eb; color: #ff8c00; }
.stat-pill-lux.success { background: #e6fffa; color: #00875a; }
.stat-pill-lux.danger { background: #fff0f0; color: #de350b; }

.stat-pill-lux .label { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.05em; opacity: 0.7; }
.stat-pill-lux .value { font-size: 1.1rem; font-weight: 800; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important;
  color: #1a1a1a !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  font-size: 0.75rem !important;
  letter-spacing: 0.05em !important;
  padding: 1.25rem 0 !important;
}

.voucher-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.bg-light-soft { background: #f8f9fa; }

.code-tag-lux {
  font-family: 'JetBrains Mono', monospace;
  background: #111;
  color: white;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.type-badge-lux {
  background: #ff8c00;
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 800;
}

.usage-progress-lux {
  width: 80px;
  height: 4px;
  background: #eee;
  border-radius: 2px;
  overflow: hidden;
  margin: 0 auto;
}

.usage-progress-lux .progress-bar {
  height: 100%;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.lux-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.025em;
  white-space: nowrap;
}

.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.warning { background: rgba(255, 140, 0, 0.1); color: #ff8c00; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.lux-icon-btn.primary { background: #f0f4ff; color: #0052cc; }
.lux-icon-btn.info { background: #e6fffa; color: #00875a; }
.lux-icon-btn.danger { background: #fff0f0; color: #de350b; }
.lux-icon-btn:hover { transform: translateY(-2px); filter: brightness(0.9); }

.lux-premium-dialog :deep(.el-dialog) {
  border-radius: 24px !important;
  overflow: hidden;
  box-shadow: 0 30px 60px rgba(0,0,0,0.2) !important;
}

.lux-secondary-btn {
  padding: 0.8rem 1.5rem;
  border-radius: 12px;
  border: 1px solid #eee;
  background: white;
  font-weight: 700;
  font-size: 0.85rem;
  color: #666;
  transition: all 0.2s;
}

.lux-secondary-btn:hover { background: #f8f9fa; color: #111; }

.lux-primary-btn {
  padding: 0.8rem 2rem;
  border-radius: 12px;
  border: none;
  background: #111;
  color: white;
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  transition: all 0.2s;
}

.lux-primary-btn:hover { background: #333; transform: translateY(-1px); }
.lux-primary-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.text-uppercase :deep(input) {
  text-transform: uppercase;
}
</style>
