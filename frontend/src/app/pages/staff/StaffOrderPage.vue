<template>
  <div class="staff-orders container-fluid">
    <div class="row mb-4">
      <div class="col">
        <div class="card border-0 shadow-sm rounded-3">
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h4 class="card-title fw-bold mb-0">Danh sách đơn hàng cần xử lý</h4>
              <div class="d-flex gap-2">
                <el-radio-group v-model="statusFilter" size="large">
                  <el-radio-button label="">Tất cả</el-radio-button>
                  <el-radio-button label="PROCESSING">Đang xử lý</el-radio-button>
                  <el-radio-button label="SHIPPING">Đang giao</el-radio-button>
                  <el-radio-button label="DELIVERED">Đã giao</el-radio-button>
                </el-radio-group>
              </div>
            </div>

            <el-table 
              v-loading="loading" 
              :data="filteredOrders" 
              style="width: 100%" 
              stripe
              class="rounded-2 overflow-hidden"
            >
              <el-table-column prop="id" label="Mã đơn" width="100">
                <template #default="scope">
                  <span class="fw-bold text-primary">#{{ scope.row.id }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="createdAt" label="Ngày đặt" width="160">
                <template #default="scope">
                  {{ formatDate(scope.row.createdAt) }}
                </template>
              </el-table-column>
              <el-table-column prop="shippingName" label="Khách hàng" />
              <el-table-column prop="totalAmount" label="Tổng tiền" width="150">
                <template #default="scope">
                  <span class="fw-bold fs-5">{{ formatCurrency(scope.row.totalAmount) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="Trạng thái" width="150">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)" effect="dark" class="rounded-pill">
                    {{ getStatusLabel(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Thao tác" width="200" align="right">
                <template #default="scope">
                  <el-button 
                    v-if="scope.row.status === 'PENDING'" 
                    type="primary" 
                    size="small" 
                    class="rounded-pill"
                    @click="updateStatus(scope.row, 'PROCESSING')"
                  >Xác nhận</el-button>
                  <el-button 
                    v-if="scope.row.status === 'PROCESSING'" 
                    type="warning" 
                    size="small" 
                    class="rounded-pill"
                    @click="updateStatus(scope.row, 'SHIPPING')"
                  >Giao hàng</el-button>
                  <el-button 
                    v-if="scope.row.status === 'SHIPPING'" 
                    type="success" 
                    size="small" 
                    class="rounded-pill"
                    @click="updateStatus(scope.row, 'DELIVERED')"
                  >Hoàn tất</el-button>
                  <el-button type="info" link size="small" @click="viewDetail(scope.row)">Chi tiết</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Dialog -->
    <el-dialog v-model="detailVisible" title="Chi tiết đơn hàng" width="600px">
      <div v-if="currentOrder" class="order-detail-info">
        <div class="row mb-3">
          <div class="col-4 text-secondary">Thông tin khách:</div>
          <div class="col-8 fw-bold">{{ currentOrder.shippingName }}</div>
        </div>
        <div class="row mb-3">
          <div class="col-4 text-secondary">Số điện thoại:</div>
          <div class="col-8">{{ currentOrder.shippingPhone }}</div>
        </div>
        <div class="row mb-3">
          <div class="col-4 text-secondary">Địa chỉ:</div>
          <div class="col-8">{{ currentOrder.shippingAddressText }}</div>
        </div>
        <el-divider />
        <div class="row mb-3 text-uppercase small fw-bold">Nội dung đơn hàng</div>
        <div class="bg-light p-3 rounded-3 mb-3">
            Ghi chú: {{ currentOrder.note || 'Không có ghi chú' }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';

const orders = ref([]);
const loading = ref(false);
const statusFilter = ref('');
const detailVisible = ref(false);
const currentOrder = ref(null);

const fetchOrders = async () => {
    loading.value = true;
    try {
        const response = await axios.get('http://localhost:8080/api/staff/orders');
        orders.value = response.data;
    } catch (error) {
        console.error('Lỗi khi tải đơn hàng:', error);
    } finally {
        loading.value = false;
    }
};

const filteredOrders = computed(() => {
    if (!statusFilter.value) return orders.value;
    return orders.value.filter(o => o.status === statusFilter.value);
});

const getStatusLabel = (status) => {
    const labels = {
        PENDING: 'Đang chờ',
        PROCESSING: 'Đang xử lý',
        SHIPPING: 'Đang giao',
        DELIVERED: 'Đã giao',
        CANCELLED: 'Đã hủy'
    };
    return labels[status] || status;
};

const getStatusType = (status) => {
    const types = {
        PENDING: 'info',
        PROCESSING: 'primary',
        SHIPPING: 'warning',
        DELIVERED: 'success',
        CANCELLED: 'danger'
    };
    return types[status] || '';
};

const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('vi-VN');
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const updateStatus = async (order, newStatus) => {
    try {
        await axios.patch(`http://localhost:8080/api/staff/orders/${order.id}/status`, { status: newStatus });
        Swal.fire({
            title: 'Thành công!',
            text: 'Trạng thái đơn hàng đã được cập nhật.',
            icon: 'success',
            toast: true,
            position: 'top-end',
            timer: 3000,
            showConfirmButton: false
        });
        fetchOrders(); // Refresh list
    } catch (error) {
        Swal.fire('Lỗi', error.response?.data || 'Không thể cập nhật trạng thái', 'error');
    }
};

const viewDetail = (order) => {
    currentOrder.value = order;
    detailVisible.value = true;
};

onMounted(fetchOrders);
</script>

<style scoped>
.staff-orders {
    min-height: 80vh;
}
</style>
