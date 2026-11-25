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
          <span class="badge rounded-pill ms-1" :class="statusFilter === tab.value ? 'bg-primary' : 'bg-secondary'">{{ getTabCount(tab.value) }}</span>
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

          <el-table-column label="TRẠNG THÁI" width="200" align="center">
            <template #default="scope">
              <div class="d-flex flex-column gap-1 align-items-center">
                <span class="lux-status-badge" :class="getStatusType(scope.row.status)">
                  <i :class="getStatusIcon(scope.row.status)"></i>
                  {{ getStatusLabel(scope.row.status) }}
                </span>
                
                <!-- Return Request Badge -->
                <el-tag 
                  v-if="getReturnRequest(scope.row.id)" 
                  size="small" 
                  effect="dark"
                  :type="getReturnBadgeType(getReturnRequest(scope.row.id).status)"
                  class="animate-pulse"
                >
                  <i class="bi bi-arrow-return-left me-1"></i>
                  {{ getReturnStatusLabel(getReturnRequest(scope.row.id).status) }}
                </el-tag>
              </div>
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
                    <el-option label="Chuyển khoản / Internet Banking" value="INTERNET_BANKING" />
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

        <!-- NEW: Return Request Section -->
        <div v-if="currentReturnRequest" class="mgmt-section-lux mb-4 return-request-box p-4 border-accent-gold">
          <div class="section-label-lux mb-3 text-accent-gold">YÊU CẦU TRẢ HÀNG / HOÀN TIỀN</div>
          
          <div class="rr-content mb-4">
            <div class="d-flex justify-content-between mb-3">
              <span class="lux-status-badge" :class="getReturnBadgeType(currentReturnRequest.status)">
                Trạng thái: {{ getReturnStatusLabel(currentReturnRequest.status) }}
              </span>
              <span class="text-muted smaller">{{ formatDate(currentReturnRequest.createdAt) }}</span>
            </div>

            <div class="mb-3">
              <div class="x-small fw-800 text-muted mb-1 ls-wide">LÝ DO:</div>
              <div class="fw-700 text-main">{{ currentReturnRequest.reason }}</div>
              <div v-if="currentReturnRequest.customReason" class="mt-2 p-2 bg-light border-start border-4 border-warning italic small">
                "{{ currentReturnRequest.customReason }}"
              </div>
            </div>

            <div v-if="currentReturnRequest.imageUrls?.length" class="mb-3">
              <div class="x-small fw-800 text-muted mb-2 ls-wide">HÌNH ẢNH MINH CHỨNG:</div>
              <div class="d-flex flex-wrap gap-2">
                <el-image 
                  v-for="(url, idx) in currentReturnRequest.imageUrls" 
                  :key="idx"
                  :src="url" 
                  :preview-src-list="currentReturnRequest.imageUrls"
                  class="rr-preview-img rounded-3"
                  fit="cover"
                />
              </div>
            </div>

            <div v-if="currentReturnRequest.adminNote" class="mb-3">
              <div class="x-small fw-800 text-muted mb-1 ls-wide">GHI CHÚ ADMIN:</div>
              <div class="p-2 bg-dark-soft text-white rounded-3 small">
                {{ currentReturnRequest.adminNote }}
              </div>
            </div>
          </div>

          <!-- Return Actions -->
          <div v-if="currentReturnRequest.status === 'PENDING'" class="rr-actions-grid gap-2">
            <el-input 
              v-model="adminReturnNote" 
              placeholder="Ghi chú phản hồi cho khách..." 
              type="textarea" 
              rows="2" 
              class="mb-3"
            />
            <div class="d-flex gap-2">
              <el-button type="danger" plain class="flex-grow-1" @click="handleRejectReturn">Từ chối Trả hàng</el-button>
              <el-button type="success" class="flex-grow-1" @click="handleApproveReturn">Phê duyệt Trả hàng</el-button>
            </div>
          </div>

          <div v-else-if="currentReturnRequest.status === 'APPROVED'" class="rr-actions mt-3">
            <div class="alert alert-info py-2 px-3 small mb-3">
              <i class="bi bi-info-circle me-2"></i>
              Đã phê duyệt. Đang chờ khách trả hàng và xác nhận hoàn tiền.
            </div>
            <el-button type="primary" class="w-100" @click="handleCompleteReturn">Xác nhận Đã nhận hàng & Hoàn tiền</el-button>
          </div>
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
          <el-button type="success" plain @click="handlePrintInvoice(currentOrder)">
            <i class="bi bi-printer me-2"></i> IN HÓA ĐƠN
          </el-button>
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
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import api from '../../../services/axios';
import { ElMessage } from 'element-plus';
import Swal from 'sweetalert2';

const orders = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const statusFilter = ref('PENDING');
const drawerVisible = ref(false);
const currentOrder = ref(null);
const assignDialogVisible = ref(false);
const staffMembers = ref([]);
const selectedStaffId = ref(null);

// Return Request Extension
const returnRequests = ref([]);
const currentReturnRequest = ref(null);
const adminReturnNote = ref('');

// Optimization: Map for fast lookup
const returnRequestMap = computed(() => {
  const map = {};
  if (Array.isArray(returnRequests.value)) {
    returnRequests.value.forEach(r => {
      map[r.orderId] = r;
    });
  }
  return map;
});

// Date filter
const today = new Date();
const y = today.getFullYear();
const m = String(today.getMonth() + 1).padStart(2, '0');
const d = String(today.getDate()).padStart(2, '0');
const firstDayStr = `${y}-${m}-01`;
const todayStr = `${y}-${m}-${d}`;

const dateRange = ref([
  firstDayStr,
  todayStr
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
    // Luôn lấy tất cả để đếm số lượng cho các tab
    const params = { status: 'ALL' };
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = `${dateRange.value[0]}T00:00:00`;
      params.endDate = `${dateRange.value[1]}T23:59:59`;
    }

    const response = await api.get('/admin/orders', { params });
    orders.value = Array.isArray(response.data) ? response.data : [];
    
    // Fetch return requests concurrently
    fetchReturnRequests();
  } catch (error) {
    ElMessage.error('Không thể tải danh sách đơn hàng');
  } finally {
    loading.value = false;
  }
};

const fetchReturnRequests = async () => {
  try {
    const res = await api.get('/admin/return-requests');
    if (res?.data?.success) {
      returnRequests.value = Array.isArray(res.data.returnRequests) ? res.data.returnRequests : [];
    }
  } catch (error) {
    console.error('Error fetching return requests', error);
  }
};

const getReturnRequest = (orderId) => {
  return returnRequestMap.value[orderId] || null;
};

const getReturnStatusLabel = (s) => (
  { PENDING: 'Chờ duyệt hoàn', APPROVED: 'Chờ trả hàng', REJECTED: 'Từ chối hoàn', COMPLETED: 'Đã trả/hoàn' }[s] || s
);

const getReturnBadgeType = (s) => (
  { PENDING: 'warning', APPROVED: 'primary', REJECTED: 'danger', COMPLETED: 'success' }[s] || 'info'
);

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

const getTabCount = (statusVal) => {
  if (!Array.isArray(orders.value)) return 0;
  if (statusVal === 'ALL') return orders.value.length;
  return orders.value.filter(o => String(o.status).toUpperCase() === statusVal).length;
};

const filteredOrders = computed(() => {
  if (!Array.isArray(orders.value)) return [];
  
  let list = [...orders.value];
  
  // 1. Double check status filtering (Safe-guard)
  const currentFilter = (statusFilter.value || 'ALL').toUpperCase();
  if (currentFilter !== 'ALL') {
    list = list.filter(o => o.status && String(o.status).toUpperCase() === currentFilter);
  }
  
  // 2. Search filtering
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase().trim();
    if (q) {
      list = list.filter(o => 
        (o.orderNumber && String(o.orderNumber).toLowerCase().includes(q)) ||
        (o.shippingName && String(o.shippingName).toLowerCase().includes(q)) ||
        (o.shippingPhone && String(o.shippingPhone).includes(q)) ||
        (o.customerUsername && String(o.customerUsername).toLowerCase().includes(q))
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
  currentReturnRequest.value = getReturnRequest(order.id);
  adminReturnNote.value = currentReturnRequest.value?.adminNote || '';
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

const handlePrintInvoice = (order) => {
    if (!order) return;
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
        ElMessage.error('Vui lòng cho phép popup để in hóa đơn');
        return;
    }

    const invoiceHTML = generateInvoiceHTML(order);
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    
    printWindow.onload = () => {
        printWindow.print();
    };
};

const generateInvoiceHTML = (order) => {
    const items = order.orderItems || order.items || [];
    const itemsHTML = items.map(item => `
        <tr>
            <td>${item.productName || item.name}</td>
            <td>${item.productSku || item.sku || 'N/A'}</td>
            <td>${item.size || 'N/A'}</td>
            <td>${item.color || 'N/A'}</td>
            <td class="text-center">${item.quantity}</td>
        </tr>
    `).join('');

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Hóa đơn giao hàng - ${order.orderNumber || '#' + order.id}</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: Arial, sans-serif; padding: 40px; background: #fff; }
                .invoice { max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #d4af37; }
                .header h1 { color: #d4af37; font-size: 32px; margin-bottom: 10px; }
                .header p { color: #666; }
                .section { margin-bottom: 30px; }
                .section h2 { color: #1a1a1a; font-size: 18px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #eee; }
                .info-row { display: flex; margin-bottom: 10px; }
                .info-row label { font-weight: bold; width: 150px; color: #666; }
                .info-row span { color: #1a1a1a; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
                th { background: #f8f9fa; font-weight: bold; color: #1a1a1a; }
                .text-center { text-align: center; }
                .total { text-align: right; margin-top: 20px; font-size: 24px; font-weight: bold; color: #d4af37; }
                .footer { margin-top: 50px; text-align: center; color: #999; font-size: 14px; }
                @media print {
                    body { padding: 20px; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="invoice">
                <div class="header">
                    <h1>HÓA ĐƠN GIAO HÀNG</h1>
                    <p>Mã đơn hàng: ${order.orderNumber || '#' + order.id}</p>
                    <p>Ngày tạo: ${formatDate(order.createdAt)}</p>
                </div>

                <div class="section">
                    <h2>Thông tin người nhận</h2>
                    <div class="info-row">
                        <label>Tên người nhận:</label>
                        <span>${order.shippingName || 'N/A'}</span>
                    </div>
                    <div class="info-row">
                        <label>Số điện thoại:</label>
                        <span>${order.shippingPhone || 'N/A'}</span>
                    </div>
                    <div class="info-row">
                        <label>Địa chỉ:</label>
                        <span>${order.shippingAddressText || order.shippingAddress || 'N/A'}</span>
                    </div>
                    ${order.note ? `
                    <div class="info-row">
                        <label>Ghi chú:</label>
                        <span>${order.note}</span>
                    </div>
                    ` : ''}
                </div>

                <div class="section">
                    <h2>Danh sách sản phẩm</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Tên sản phẩm</th>
                                <th>SKU</th>
                                <th>Size</th>
                                <th>Màu sắc</th>
                                <th class="text-center">Số lượng</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHTML}
                        </tbody>
                    </table>
                </div>

                <div class="section">
                    <h2>Thanh toán</h2>
                    <div class="info-row">
                        <label>Phương thức:</label>
                        <span>${getPaymentMethodLabel(order.paymentMethod)}</span>
                    </div>
                    <div class="total">
                        Tổng tiền: ${formatCurrency(order.totalAmount)}
                    </div>
                </div>

                <div class="footer">
                    <p>Cảm ơn quý khách đã mua hàng!</p>
                    <p>Vui lòng kiểm tra hàng trước khi thanh toán</p>
                </div>
            </div>
        </body>
        </html>
    `;
};

const getPaymentMethodLabel = (method) => {
    const labels = {
        'COD': 'Thanh toán khi nhận hàng (COD)',
        'INTERNET_BANKING': 'Chuyển khoản ngân hàng',
        'VNPAY': 'VNPay',
        'CARD': 'Thẻ tín dụng/ghi nợ'
    };
    return labels[method] || 'COD';
};

// ======= Return Request Operations =======
const handleApproveReturn = async () => {
  try {
    await api.put(`/admin/return-requests/${currentReturnRequest.value.id}/approve`, { 
      adminNote: adminReturnNote.value 
    });
    ElMessage.success('Đã phê duyệt yêu cầu trả hàng');
    fetchOrders();
    drawerVisible.value = false;
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Lỗi khi phê duyệt');
  }
};

const handleRejectReturn = async () => {
  try {
    await api.put(`/admin/return-requests/${currentReturnRequest.value.id}/reject`, { 
      adminNote: adminReturnNote.value 
    });
    ElMessage.success('Đã từ chối yêu cầu trả hàng');
    fetchOrders();
    drawerVisible.value = false;
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Lỗi khi từ chối');
  }
};

const handleCompleteReturn = async () => {
  try {
    const res = await api.put(`/admin/return-requests/${currentReturnRequest.value.id}/complete`);
    if (res.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Thành công',
        text: 'Đã xác nhận nhận hàng và hoàn tiền cho khách!',
        background: '#1a1a1a',
        color: '#fff'
      });
      fetchOrders();
      drawerVisible.value = false;
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Lỗi khi hoàn tất');
  }
};

const route = useRoute();

watch(() => route.query.search, (newSearch) => {
  if (newSearch) {
    searchQuery.value = newSearch;
    statusFilter.value = 'ALL';
    dateRange.value = null;
    fetchOrders();
  }
});

onMounted(() => {
  if (route.query.search) {
    searchQuery.value = route.query.search;
    statusFilter.value = 'ALL';
    dateRange.value = null; // Clear date range so it finds it anywhere
  }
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
  white-space: nowrap;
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

/* Return Request UI */
.return-request-box {
  background: #fffdf5 !important;
  border: 1px dashed #d4af37 !important;
  border-radius: 20px;
}

.text-accent-gold {
  color: #d4af37 !important;
}

.border-accent-gold {
  border-color: #d4af37 !important;
}

.rr-preview-img {
  width: 80px;
  height: 80px;
  border: 1px solid #ddd;
  cursor: pointer;
  transition: transform 0.2s;
}

.rr-preview-img:hover {
  transform: scale(1.05);
}

.animate-pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}
</style>
