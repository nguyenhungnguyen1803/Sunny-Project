<template>
  <div class="staff-orders-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-cart-check text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Xử Lý Đơn Hàng</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Vận Hành & Giao Nhận</p>
        </div>
        
        <div class="header-actions">
          <div class="lux-filter-capsule">
            <el-radio-group v-model="statusFilter" size="large" @change="handleFilter">
              <el-radio-button label="">TẤT CẢ</el-radio-button>
              <el-radio-button label="PROCESSING">CHỜ LẤY HÀNG</el-radio-button>
              <el-radio-button label="SHIPPING">GIAO HÀNG</el-radio-button>
              <el-radio-button label="DELIVERED">HOÀN TẤT</el-radio-button>
            </el-radio-group>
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
                <span class="text-muted">#</span>{{ scope.row.id }}
              </div>
              <div class="text-muted x-small ls-tight">{{ formatDate(scope.row.createdAt) }}</div>
            </template>
          </el-table-column>

          <el-table-column label="THÀNH VIÊN" min-width="250">
            <template #default="scope">
              <div class="customer-cell-lux">
                <div class="fw-800 text-main mb-0">{{ scope.row.shippingName }}</div>
                <div class="text-muted small">{{ scope.row.shippingPhone }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ TRỊ" width="180" align="right">
            <template #default="scope">
              <div class="price-cell-lux text-end">
                <div class="fw-800 text-main fs-5">{{ formatCurrency(scope.row.totalAmount) }}</div>
                <div class="text-muted x-small ls-wide fw-bold">THANH TOÁN COD</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="180" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="getStatusType(scope.row.status)">
                <i :class="getStatusIcon(scope.row.status)"></i>
                {{ getStatusLabel(scope.row.status) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="QUY TRÌNH XỬ LÝ" width="220" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <button 
                  v-if="scope.row.status === 'PENDING'" 
                  class="lux-action-btn success x-small-btn"
                  @click="updateStatus(scope.row, 'PROCESSING')"
                >XÁC NHẬN</button>
                
                <button 
                  v-if="scope.row.status === 'PROCESSING'" 
                  class="lux-action-btn warning x-small-btn"
                  @click="updateStatus(scope.row, 'SHIPPING')"
                >GIAO HÀNG</button>
                
                <button 
                  v-if="scope.row.status === 'SHIPPING'" 
                  class="lux-action-btn primary x-small-btn"
                  @click="updateStatus(scope.row, 'DELIVERED')"
                >HOÀN TẤT</button>

                <el-tooltip content="Chi tiết đơn hàng" placement="top">
                  <button class="lux-icon-btn info" @click="viewDetail(scope.row)">
                    <i class="bi bi-info-circle"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Order Detail Dialog -->
    <el-dialog
      v-model="detailVisible"
      title="CHI TIẾT ĐƠN VẬN"
      width="600px"
      class="lux-premium-dialog"
    >
      <div v-if="currentOrder" class="order-detail-lux p-2">
        <div class="detail-section-lux mb-4">
          <div class="section-title-lux mb-3">
            <i class="bi bi-person-lines-fill me-2"></i>THÔNG TIN GIAO NHẬN
          </div>
          <div class="info-row-lux mb-2">
            <span class="label">Người nhận:</span>
            <span class="value fw-800">{{ currentOrder.shippingName }}</span>
          </div>
          <div class="info-row-lux mb-2">
            <span class="label">Điện thoại:</span>
            <span class="value">{{ currentOrder.shippingPhone }}</span>
          </div>
          <div class="info-row-lux">
            <span class="label">Địa chỉ:</span>
            <span class="value">{{ currentOrder.shippingAddressText }}</span>
          </div>
        </div>

        <el-divider class="lux-divider" />

        <div class="detail-section-lux mb-4">
          <div class="section-title-lux mb-3">
            <i class="bi bi-journal-text me-2"></i>GHI CHÚ VẬN HÀNH
          </div>
          <div class="lux-note-box">
            {{ currentOrder.note || 'Không có yêu cầu đặc biệt từ khách hàng.' }}
          </div>
        </div>

        <div class="detail-section-lux">
          <div class="info-row-lux justify-content-between align-items-center mb-2">
            <span class="label">Tổng giá trị:</span>
            <span class="value text-accent fs-4 fw-800">{{ formatCurrency(currentOrder.totalAmount) }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-lux-footer p-4 border-top text-end">
          <button class="lux-secondary-btn" @click="detailVisible = false">ĐÓNG</button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../../services/axios';
import Swal from 'sweetalert2';
import { ElMessage } from 'element-plus';

const orders = ref([]);
const loading = ref(false);
const statusFilter = ref('');
const detailVisible = ref(false);
const currentOrder = ref(null);

const fetchOrders = async () => {
  loading.value = true;
  try {
    const response = await api.get('/staff/orders');
    orders.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách đơn hàng');
  } finally {
    loading.value = false;
  }
};

const filteredOrders = computed(() => {
  if (!statusFilter.value) return orders.value;
  return orders.value.filter(o => o.status === statusFilter.value);
});

const getStatusLabel = (s) => (
  { PENDING: 'Chờ xử lý', PROCESSING: 'Chờ lấy hàng', SHIPPING: 'Đang giao hàng', DELIVERED: 'Đã hoàn tất', CANCELLED: 'Đã hủy' }[s] || s
);

const getStatusType = (s) => (
  { PENDING: 'info', PROCESSING: 'primary', SHIPPING: 'warning', DELIVERED: 'success', CANCELLED: 'danger' }[s] || ''
);

const getStatusIcon = (s) => (
  { PENDING: 'bi bi-clock', PROCESSING: 'bi bi-gear-wide-connected', SHIPPING: 'bi bi-truck', DELIVERED: 'bi bi-check2-all', CANCELLED: 'bi bi-x-circle' }[s] || ''
);

const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
const formatCurrency = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

const updateStatus = async (order, newStatus) => {
  try {
    await api.patch(`/staff/orders/${order.id}/status`, { status: newStatus });
    Swal.fire({
      title: 'Tác vụ hoàn tất!',
      text: 'Trạng thái đơn hàng đã được cập nhật thành công.',
      icon: 'success',
      toast: true,
      position: 'top-end',
      timer: 3000,
      showConfirmButton: false,
      background: '#1a1a1a',
      color: '#fff'
    });
    fetchOrders();
  } catch (error) {
    ElMessage.error('Cập nhật trạng thái thất bại');
  }
};

const viewDetail = (order) => {
  currentOrder.value = order;
  detailVisible.value = true;
};

onMounted(fetchOrders);
</script>

<style scoped>
.staff-orders-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
}

.title-icon-lux {
  width: 48px; height: 48px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(0, 123, 255, 0.1); }
.text-accent { color: #007bff; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-filter-capsule :deep(.el-radio-button__inner) {
  border-radius: 12px !important; margin-left: 5px; border: 1px solid #eee !important;
  font-weight: 800 !important; font-size: 0.75rem !important; padding: 0.8rem 1.5rem !important;
  background: white !important; color: #1a1a1a !important; box-shadow: none !important;
}

.lux-filter-capsule :deep(.is-active .el-radio-button__inner) {
  background: #1a1a1a !important; color: white !important; border-color: #1a1a1a !important;
}

.lux-data-card {
  background: white; border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05);
}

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
.lux-status-badge.info { background: rgba(101, 84, 192, 0.1); color: #6554c0; }

.lux-action-btn {
  border: none; border-radius: 8px; padding: 0.5rem 1rem; font-weight: 800;
  font-size: 0.7rem; letter-spacing: 0.05em; transition: all 0.3s;
}

.lux-action-btn.success { background: #28a745; color: white; }
.lux-action-btn.warning { background: #ffab00; color: #1a1a1a; }
.lux-action-btn.primary { background: #0052cc; color: white; }
.lux-action-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 10px rgba(0,0,0,0.1); }

.lux-icon-btn {
  width: 34px; height: 34px; border-radius: 8px; border: none;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.lux-icon-btn.info { background: #f0f4ff; color: #0052cc; }

.lux-premium-dialog :deep(.el-dialog) { border-radius: 20px !important; }
.section-title-lux { font-weight: 800; color: #1a1a1a; font-size: 0.9rem; border-left: 4px solid #1a1a1a; padding-left: 10px; }
.info-row-lux { display: flex; gap: 1rem; }
.info-row-lux .label { font-size: 0.8rem; color: #adb5bd; min-width: 100px; }
.info-row-lux .value { font-size: 0.9rem; color: #1a1a1a; font-weight: 600; }

.lux-note-box { background: #f8f9fa; padding: 1.5rem; border-radius: 12px; font-size: 0.85rem; font-style: italic; border: 1px dashed #eee; }

.lux-secondary-btn {
  background: white; color: #1a1a1a; border: 1px solid #eee;
  padding: 0.8rem 2rem; border-radius: 12px; font-weight: 800; transition: all 0.3s;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
</style>
