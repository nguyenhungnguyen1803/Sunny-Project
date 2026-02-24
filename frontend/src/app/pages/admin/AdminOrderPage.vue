<template>
  <div class="admin-orders-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-cart-check text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Quản Lý Đơn Hàng</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Theo dõi, Xử lý & Phân công Đơn hàng Toàn hệ thống</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="fetchOrders" class="lux-action-btn pulse">
            <i class="bi bi-arrow-clockwise me-2"></i>
            LÀM MỚI DANH SÁCH
          </el-button>
        </div>
      </div>
    </div>

    <!-- Status Tabs Area -->
    <div class="orders-tabs-admin mb-4">
      <div class="tabs-scroll-container">
        <button 
          v-for="tab in statusTabs" 
          :key="tab.value"
          :class="['tab-item-admin', { active: statusFilter === tab.value }]"
          @click="handleTabChange(tab.value)"
        >
          <i v-if="tab.icon" :class="[tab.icon, 'me-2']"></i>
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-3">
            <div class="search-input-lux">
              <i class="bi bi-search search-icon"></i>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Mã đơn, SĐT..." 
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-5">
            <div class="date-filter-lux d-flex align-items-center gap-2">
              <span class="x-small fw-800 text-muted opacity-75 ls-wide">LỌC:</span>
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="-"
                start-placeholder="Từ ngày"
                end-placeholder="Đến ngày"
                size="default"
                format="DD/MM/YYYY"
                value-format="YYYY-MM-DD"
                :shortcuts="dateShortcuts"
                @change="fetchOrders"
                class="lux-date-picker w-100"
              />
            </div>
          </div>
          <div class="col-md-4">
            <div class="filter-pills d-flex gap-2 justify-content-md-end flex-wrap">
              <div class="stat-pill-lux info">
                <span class="label">HIỂN THỊ</span>
                <span class="value fs-6">{{ filteredOrders.length }}</span>
              </div>
              <div class="stat-pill-lux dark">
                <span class="label">TỔNG ĐƠN</span>
                <span class="value fs-6">{{ orders.length }}</span>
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
          :data="filteredOrders"
          v-loading="loading"
          style="width: 100%"
          class="lux-premium-table"
        >
          <el-table-column label="MÃ ĐƠN HÀNG" width="160">
            <template #default="scope">
              <div class="order-id-lux fw-800">
                <span class="text-muted">#</span>{{ scope.row.orderNumber }}
              </div>
              <div class="text-muted x-small ls-tight">{{ formatDate(scope.row.createdAt) }}</div>
            </template>
          </el-table-column>

          <el-table-column label="TÀI KHOẢN" min-width="180">
            <template #default="scope">
              <div class="account-cell-lux">
                <div class="small fw-700 text-dark mb-0">{{ scope.row.customerUsername }}</div>
                <div class="x-small text-muted mb-1">{{ scope.row.customerEmail }}</div>
                <div class="x-small fw-800 text-muted opacity-50 ls-wide">ID: {{ scope.row.userId }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="NGƯỜI NHẬN" min-width="180">
            <template #default="scope">
              <div class="recipient-cell-lux">
                <div class="fw-800 text-main mb-0">{{ scope.row.shippingName }}</div>
                <div class="text-muted small">{{ scope.row.shippingPhone }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ TRỊ" width="160" align="right">
            <template #default="scope">
              <div class="price-cell-lux text-end">
                <div class="fw-800 text-main">{{ formatCurrency(scope.row.totalAmount) }}</div>
                <div class="text-muted x-small ls-wide fw-bold">{{ scope.row.paymentMethod }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="160" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="getStatusType(scope.row.status)">
                <i :class="getStatusIcon(scope.row.status)"></i>
                {{ getStatusLabel(scope.row.status) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="NHÂN VIÊN" width="180">
            <template #default="scope">
              <div v-if="scope.row.assignedStaffId" class="staff-cell-lux d-flex align-items-center gap-2">
                <el-avatar :size="24" icon="el-icon-user" />
                <span class="small fw-700 text-main text-truncate">{{ scope.row.assignedStaffName }}</span>
              </div>
              <div v-else class="text-muted x-small italic fw-bold ls-wide">CHƯA PHÂN CÔNG</div>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="140" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Quản lý chi tiết" placement="top">
                  <button class="lux-icon-btn primary" @click="openManageDrawer(scope.row)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Phân công" placement="top">
                  <button class="lux-icon-btn warning" @click="openAssignDialog(scope.row)">
                    <i class="bi bi-person-plus"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Order Management Drawer -->
    <el-drawer
      v-model="drawerVisible"
      title="QUẢN TRỊ ĐƠN HÀNG"
      size="650px"
      class="lux-premium-drawer"
      destroy-on-close
    >
      <div v-if="currentOrder" class="order-mgmt-container p-4">
        <!-- Status & Timeline Section -->
        <div class="mgmt-section-lux mb-4">
          <div class="section-label-lux mb-3">CAN THIỆP TRẠNG THÁI</div>
          
          <!-- Warning for cancelled orders -->
          <div v-if="currentOrder.status === 'CANCELLED'" class="mb-3">
            <div class="alert alert-warning mb-2">
              <i class="bi bi-exclamation-triangle me-2"></i>
              <strong>Đơn hàng đã bị hủy.</strong> Không thể thay đổi trạng thái.
            </div>
            
            <!-- Cancel Reason Display -->
            <div v-if="currentOrder.cancelReason" class="cancel-reason-box p-3 border rounded-3 bg-light">
              <div class="d-flex align-items-start gap-2">
                <i class="bi bi-chat-left-text text-danger mt-1"></i>
                <div class="flex-grow-1">
                  <div class="x-small fw-bold text-muted mb-1">LÝ DO HỦY ĐƠN:</div>
                  <div class="small text-dark">{{ currentOrder.cancelReason }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="d-flex flex-wrap gap-2 mb-3">
            <button 
              v-for="s in statusOptions" 
              :key="s.value"
              class="lux-status-step-btn"
              :class="{ active: currentOrder.status === s.value }"
              :disabled="currentOrder.status === 'CANCELLED'"
              @click="updateStatus(s.value)"
            >
              <i :class="s.icon"></i>
              {{ s.label }}
            </button>
          </div>
          <div class="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
            <span class="x-small fw-bold text-muted">THANH TOÁN:</span>
            <el-select v-model="currentOrder.paymentStatus" size="small" @change="updatePaymentStatus">
              <el-option label="Chờ thanh toán" value="PENDING" />
              <el-option label="Đã thanh toán" value="PAID" />
              <el-option label="Thất bại" value="FAILED" />
              <el-option label="Đã hoàn tiền" value="REFUNDED" />
            </el-select>
          </div>
        </div>

        <!-- Financial Info Section -->
        <div class="mgmt-section-lux mb-4">
          <div class="section-label-lux mb-3">THÔNG TIN TÀI CHÍNH</div>
          <div class="lux-form-grid bg-dark-soft p-4 rounded-4 text-white">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="x-small ls-wide mb-1 opacity-75">Tạm tính</label>
                <el-input-number v-model="currentOrder.subtotal" :controls="false" class="lux-dark-num-input" disabled />
              </div>
              <div class="col-md-6">
                <label class="x-small ls-wide mb-1 opacity-75">Phí vận chuyển</label>
                <el-input-number v-model="currentOrder.shippingFee" :controls="false" class="lux-dark-num-input" @change="recalculateTotal" />
              </div>
              <div class="col-md-6">
                <label class="x-small ls-wide mb-1 opacity-75">Chiết khấu / Voucher</label>
                <el-input-number v-model="currentOrder.discountAmount" :controls="false" class="lux-dark-num-input" @change="recalculateTotal" />
              </div>
              <div class="col-md-6">
                <label class="x-small ls-wide mb-1 opacity-100 fw-bold">TỔNG CỘNG</label>
                <div class="total-display text-accent fs-4 fw-800">{{ formatCurrency(currentOrder.totalAmount) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Shipping & Logistics Section -->
        <div class="mgmt-section-lux mb-4">
          <div class="section-label-lux mb-3">TÀI KHOẢN ĐẶT HÀNG</div>
          <div class="account-summary-lux p-3 border rounded-4 bg-light d-flex gap-3 align-items-center">
            <div class="avatar-circle-lux bg-dark text-white fw-800">
              {{ currentOrder.customerUsername?.charAt(0).toUpperCase() }}
            </div>
            <div>
              <div class="fw-800 text-main">{{ currentOrder.customerUsername }}</div>
              <div class="small text-muted">{{ currentOrder.customerEmail }}</div>
              <div class="x-small text-muted">ID: {{ currentOrder.userId }}</div>
            </div>
          </div>
        </div>

        <div class="mgmt-section-lux mb-4">
          <div class="section-label-lux mb-3">THÔNG TIN GIAO NHẬN & PHÁP LÝ</div>
          <el-form label-position="top">
            <div class="row g-3">
              <div class="col-md-6">
                <el-form-item label="Người nhận">
                  <el-input v-model="currentOrder.shippingName" />
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Điện thoại">
                  <el-input v-model="currentOrder.shippingPhone" />
                </el-form-item>
              </div>
              <div class="col-12">
                <el-form-item label="Địa chỉ đầy đủ">
                  <el-input v-model="currentOrder.shippingAddressText" type="textarea" rows="2" />
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Phương thức thanh toán">
                  <el-select v-model="currentOrder.paymentMethod" class="w-100">
                    <el-option label="COD - Thanh toán khi nhận hàng" value="COD" />
                    <el-option label="Chuyển khoản Ngân hàng" value="BANK_TRANSFER" />
                    <el-option label="Ví VNPAY" value="VNPAY" />
                    <el-option label="Paypal" value="PAYPAL" />
                  </el-select>
                </el-form-item>
              </div>
              <div class="col-md-6">
                <el-form-item label="Nhân viên phụ trách">
                  <div class="staff-badge-box p-2 border rounded-3 d-flex align-items-center gap-2">
                    <el-avatar :size="24" icon="el-icon-user" />
                    <span class="small fw-800">{{ currentOrder.assignedStaffName || 'Chưa phân công' }}</span>
                    <el-button link type="primary" size="small" @click="openAssignDialog(currentOrder)" class="ms-auto">THAY ĐỔI</el-button>
                  </div>
                </el-form-item>
              </div>
              <div class="col-12">
                <el-form-item label="Ghi chú quản trị / Sự cố (Đổi trả, Thất lạc...)">
                  <el-input v-model="currentOrder.note" type="textarea" rows="3" placeholder="Ghi chú thông tin can thiệp đặc biệt tại đây..." />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </div>

        <!-- Order Items Summary -->
        <div class="mgmt-section-lux">
          <div class="section-label-lux mb-3">SẢN PHẨM TRONG ĐƠN</div>
          <div class="lux-items-card p-3 border rounded-4">
            <div v-for="item in currentOrder.items" :key="item.id" class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
              <div>
                <div class="fw-700 text-main">{{ item.productName }}</div>
                <div class="x-small text-muted">{{ item.productSku }} | {{ item.size }} - {{ item.color }}</div>
              </div>
              <div class="text-end">
                <div class="fw-800">{{ item.quantity }} x {{ formatCurrency(item.price) }}</div>
                <div class="small fw-700 text-accent">{{ formatCurrency(item.totalPrice) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="d-flex gap-3 justify-content-end p-4 border-top">
          <el-button @click="drawerVisible = false">HỦY BỎ</el-button>
          <el-button type="primary" class="lux-save-btn" @click="handleSaveOrder">LƯU THÔNG TIN CAN THIỆP</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- Staff Assignment Dialog -->
    <el-dialog
      v-model="assignDialogVisible"
      title="PHÂN CÔNG NHÂN VIÊN"
      width="400px"
      class="lux-premium-dialog"
    >
      <div class="p-3">
        <label class="x-small fw-800 ls-wide text-muted mb-2 d-block">CHỌN NHÂN VIÊN PHỤ TRÁCH</label>
        <el-select v-model="selectedStaffId" filterable placeholder="Tìm kiếm nhân viên..." class="w-100">
          <el-option
            v-for="s in staffMembers"
            :key="s.id"
            :label="s.firstName + ' ' + s.lastName"
            :value="s.id"
          >
            <div class="d-flex align-items-center gap-2">
              <el-avatar :size="20" :src="s.avatarUrl" />
              <span>{{ s.firstName + ' ' + s.lastName }}</span>
            </div>
          </el-option>
        </el-select>
      </div>
      <template #footer>
        <div class="d-flex gap-2 justify-content-end p-3">
          <el-button @click="assignDialogVisible = false">HỦY</el-button>
          <el-button type="primary" @click="handleAssign">XÁC NHẬN PHÂN CÔNG</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../../services/axios';
import { ElMessage } from 'element-plus';
import Swal from 'sweetalert2';

const orders = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const statusFilter = ref('ALL');
const drawerVisible = ref(false);
const currentOrder = ref(null);
const assignDialogVisible = ref(false);
const staffMembers = ref([]);
const selectedStaffId = ref(null);

// Date filter
const today = new Date();
const dateRange = ref([
  today.toISOString().split('T')[0],
  today.toISOString().split('T')[0]
]);

const dateShortcuts = [
  {
    text: 'Hôm nay',
    value: () => {
      const end = new Date();
      const start = new Date();
      return [start, end];
    },
  },
  {
    text: 'Hôm qua',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24);
      end.setTime(end.getTime() - 3600 * 1000 * 24);
      return [start, end];
    },
  },
  {
    text: '7 ngày qua',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      return [start, end];
    },
  },
  {
    text: 'Tháng này',
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(1);
      return [start, end];
    },
  },
];

const statusTabs = [
  { label: 'Tất cả', value: 'ALL', icon: 'bi bi-grid-fill' },
  { label: 'Chờ xác nhận', value: 'PENDING', icon: 'bi bi-clock' },
  { label: 'Chờ lấy hàng', value: 'PROCESSING', icon: 'bi bi-gear-wide-connected' },
  { label: 'Đang giao hàng', value: 'SHIPPING', icon: 'bi bi-truck' },
  { label: 'Đã hoàn tất', value: 'DELIVERED', icon: 'bi bi-check2-all' },
  { label: 'Đã hủy', value: 'CANCELLED', icon: 'bi bi-x-circle' },
  { label: 'Đổi trả', value: 'RETURNED', icon: 'bi bi-arrow-counterclockwise' },
];

const statusOptions = [
  { label: 'CHỜ XÁC NHẬN', value: 'PENDING', icon: 'bi bi-clock' },
  { label: 'CHỜ LẤY HÀNG', value: 'PROCESSING', icon: 'bi bi-gear-wide-connected' },
  { label: 'ĐANG GIAO', value: 'SHIPPING', icon: 'bi bi-truck' },
  { label: 'ĐÃ GIAO', value: 'DELIVERED', icon: 'bi bi-check2-all' },
  { label: 'HỦY/HOÀN', value: 'CANCELLED', icon: 'bi bi-x-circle' },
  { label: 'ĐỔI TRẢ', value: 'RETURNED', icon: 'bi bi-arrow-counterclockwise' },
];

const fetchOrders = async () => {
  loading.value = true;
  orders.value = [];
  try {
    const currentStatus = (statusFilter.value || 'ALL').toUpperCase();
    const params = { status: currentStatus };
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = `${dateRange.value[0]}T00:00:00`;
      params.endDate = `${dateRange.value[1]}T23:59:59`;
    }

    const response = await api.get('/admin/orders', { params });
    orders.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách đơn hàng');
  } finally {
    loading.value = false;
  }
};

const handleTabChange = (status) => {
  statusFilter.value = status;
  fetchOrders();
};

const fetchStaff = async () => {
  try {
    const response = await api.get('/admin/users');
    staffMembers.value = response.data.filter(u => u.role === 'STAFF');
  } catch (error) {
    console.error('Error fetching staff');
  }
};

const filteredOrders = computed(() => {
  if (!orders.value) return [];
  
  let list = [...orders.value];
  
  // 1. Double check status filtering (Safe-guard)
  const currentFilter = (statusFilter.value || 'ALL').toUpperCase();
  if (currentFilter !== 'ALL') {
    list = list.filter(o => o.status && o.status.toUpperCase() === currentFilter);
  }
  
  // 2. Search filtering
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase().trim();
    if (q) {
      list = list.filter(o => 
        (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
        (o.shippingName && o.shippingName.toLowerCase().includes(q)) ||
        (o.shippingPhone && o.shippingPhone.includes(q)) ||
        (o.customerUsername && o.customerUsername.toLowerCase().includes(q))
      );
    }
  }
  
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
});

const getStatusLabel = (s) => (
  { PENDING: 'Chờ xác nhận', PROCESSING: 'Chờ lấy hàng', SHIPPING: 'Đang giao hàng', DELIVERED: 'Đã hoàn thành', CANCELLED: 'Đã hủy', RETURNED: 'Đã trả hàng' }[s] || s
);

const getStatusType = (s) => (
  { PENDING: 'info', PROCESSING: 'primary', SHIPPING: 'warning', DELIVERED: 'success', CANCELLED: 'danger', RETURNED: 'danger' }[s] || ''
);

const getStatusIcon = (s) => (
  { PENDING: 'bi bi-clock', PROCESSING: 'bi bi-gear-wide-connected', SHIPPING: 'bi bi-truck', DELIVERED: 'bi bi-check2-all', CANCELLED: 'bi bi-x-circle', RETURNED: 'bi bi-arrow-left-right' }[s] || ''
);

const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const formatCurrency = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

const openManageDrawer = (order) => {
  currentOrder.value = JSON.parse(JSON.stringify(order));
  drawerVisible.value = true;
};

const openAssignDialog = (order) => {
  currentOrder.value = order;
  selectedStaffId.value = order.assignedStaffId;
  assignDialogVisible.value = true;
};

const updateStatus = async (newStatus) => {
  try {
    const response = await api.put(`/admin/orders/${currentOrder.value.id}/status`, { status: newStatus });
    currentOrder.value.status = newStatus;
    ElMessage.success('Đã cập nhật trạng thái đơn hàng');
    fetchOrders();
  } catch (error) {
    ElMessage.error('Không thể cập nhật trạng thái');
  }
};

const updatePaymentStatus = async (newVal) => {
  try {
    await api.put(`/admin/orders/${currentOrder.value.id}/status`, { 
      status: currentOrder.value.status,
      paymentStatus: newVal 
    });
    ElMessage.success('Đã cập nhật trạng thái thanh toán');
    fetchOrders();
  } catch (error) {
    ElMessage.error('Không thể cập nhật thanh toán');
  }
};

const recalculateTotal = () => {
  currentOrder.value.totalAmount = currentOrder.value.subtotal + currentOrder.value.shippingFee - currentOrder.value.discountAmount;
};

const handleSaveOrder = async () => {
  try {
    await api.put(`/admin/orders/${currentOrder.value.id}`, currentOrder.value);
    Swal.fire({
      icon: 'success',
      title: 'Đã lưu thay đổi',
      text: 'Thông tin đơn hàng đã được cập nhật thành công.',
      background: '#1a1a1a',
      color: '#fff',
      timer: 2000,
      showConfirmButton: false
    });
    drawerVisible.value = false;
    fetchOrders();
  } catch (error) {
    ElMessage.error('Lỗi khi lưu thông tin đơn hàng');
  }
};

const handleAssign = async () => {
  try {
    await api.put(`/admin/orders/${currentOrder.value.id}/assign`, { staffId: selectedStaffId.value });
    ElMessage.success('Đã phân công nhân viên xử lý');
    assignDialogVisible.value = false;
    fetchOrders();
  } catch (error) {
    console.error('Assignment error:', error);
    ElMessage.error(error.response?.data?.message || 'Lỗi hệ thống khi phân công');
  }
};

onMounted(() => {
  fetchOrders();
  fetchStaff();
});
</script>

<style scoped>
.admin-orders-lux {
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

/* Status Tabs Admin */
.orders-tabs-admin {
  background: white;
  border-radius: 16px;
  padding: 0.5rem;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
}

.tabs-scroll-container {
  display: flex;
  overflow-x: auto;
  gap: 0.5rem;
  padding-bottom: 2px;
}

.tabs-scroll-container::-webkit-scrollbar {
  height: 3px;
}

.tabs-scroll-container::-webkit-scrollbar-thumb {
  background: rgba(0, 82, 204, 0.2);
  border-radius: 10px;
}

.tab-item-admin {
  padding: 0.8rem 1.5rem;
  border: none;
  background: transparent;
  color: #666;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  border-radius: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.tab-item-admin:hover {
  background: #f8f9fa;
  color: #1a1a1a;
}

.tab-item-admin.active {
  background: #1a1a1a;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.title-icon-lux {
  width: 48px; height: 48px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(0, 123, 255, 0.1); }
.text-accent { color: #007bff; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.fw-700 { font-weight: 700; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-action-btn {
  background: #1a1a1a !important; border: none !important; border-radius: 12px !important;
  padding: 1rem 2rem !important; font-weight: 700 !important; letter-spacing: 0.05em !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.lux-data-card {
  background: white; border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05);
}

.search-input-lux { position: relative; display: flex; align-items: center; }
.search-icon { position: absolute; left: 1.25rem; color: #adb5bd; }
.lux-input-field {
  width: 100%; padding: 0.9rem 1rem 0.9rem 3rem; border: 1px solid #eee;
  border-radius: 15px; background: #f8f9fa; font-size: 0.95rem; transition: all 0.3s;
}

.lux-date-picker {
  border-radius: 12px !important;
  border: 1px solid #eee !important;
  background: #f8f9fa !important;
}

.lux-date-picker :deep(.el-range-input) {
  background: transparent !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-weight: 700 !important;
  font-size: 0.85rem !important;
}

.lux-date-picker :deep(.el-range-separator) {
  color: #adb5bd !important;
}

.stat-pill-lux {
  display: flex; flex-direction: column; padding: 0.6rem 1.25rem;
  border-radius: 12px; min-width: 120px;
}
.stat-pill-lux.info { background: #f0f4ff; color: #0052cc; }
.stat-pill-lux.warning { background: #fff9ea; color: #ffab00; }
.stat-pill-lux .label { font-size: 0.65rem; font-weight: 800; opacity: 0.7; }
.stat-pill-lux .value { font-size: 1.1rem; font-weight: 800; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important; color: #1a1a1a !important; font-weight: 800 !important;
  text-transform: uppercase !important; font-size: 0.75rem !important; padding: 1.25rem 0 !important;
}

.order-id-lux { color: #0052cc; font-size: 1.1rem; }

.lux-status-badge {
  display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.8rem;
  border-radius: 8px; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.025em;
}
.lux-status-badge.primary { background: rgba(0, 82, 204, 0.1); color: #0052cc; }
.lux-status-badge.warning { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }
.lux-status-badge.info { background: rgba(101, 84, 192, 0.1); color: #6554c0; }

.lux-icon-btn {
  width: 36px; height: 36px; border-radius: 10px; border: none;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.lux-icon-btn.primary { background: #f0f4ff; color: #0052cc; }
.lux-icon-btn.warning { background: #fff9ea; color: #ffab00; }

.lux-status-step-btn {
  padding: 0.6rem 1.2rem; border-radius: 10px; border: 1px solid #eee;
  background: white; font-size: 0.75rem; font-weight: 800; display: flex;
  align-items: center; gap: 0.5rem; transition: all 0.3s;
}
.lux-status-step-btn.active { background: #1a1a1a; color: white; border-color: #1a1a1a; }

.bg-dark-soft { background: #2d3436; }
.lux-dark-num-input :deep(.el-input__wrapper) { background: #444 !important; border: none !important; }
.lux-dark-num-input :deep(.el-input__inner) { color: white !important; font-weight: 800 !important; }

.section-label-lux { font-size: 0.7rem; font-weight: 950; color: #1a1a1a; letter-spacing: 0.2em; border-left: 3px solid #1a1a1a; padding-left: 10px; }

.lux-save-btn {
  background: #1a1a1a !important; border: none !important; font-weight: 800 !important;
  border-radius: 12px !important; padding: 1.2rem 2.5rem !important;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }

.avatar-circle-lux {
  width: 48px; height: 48px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.25rem; flex-shrink: 0;
}

.account-summary-lux { transition: all 0.3s ease; }
.account-summary-lux:hover { background: #f1f3f5 !important; transform: translateY(-2px); }

.lux-status-step-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #f5f5f5 !important;
  color: #999 !important;
  border-color: #ddd !important;
}

.cancel-reason-box {
  background: #fff3cd !important;
  border-color: #ffc107 !important;
}

.cancel-reason-box .bi-chat-left-text {
  font-size: 1.2rem;
}
</style>
