<template>
  <div class="dashboard container-fluid py-4">
    <!-- Stats Cards Grid -->
    <div class="row g-4 mb-4">
      <div class="col-12 col-sm-6 col-xl-3" v-for="card in statCards" :key="card.title">
        <el-card 
          shadow="hover" 
          class="stats-card h-100 border-0 shadow-sm transition-hover"
          :class="{ 'cursor-pointer': card.route }"
          @click="handleCardClick(card)"
        >
          <template #header>
            <div class="d-flex justify-content-between align-items-center mb-0">
              <span class="text-secondary fw-semibold">{{ card.title }}</span>
              <el-tag :type="card.tagType" effect="dark" size="small" class="rounded-pill">{{ card.tag }}</el-tag>
            </div>
          </template>
          <div class="stats-value h3 mb-2 fw-bold text-dark">{{ card.value }}</div>
          <div class="stats-footer d-flex align-items-center">
            <span :class="['trend d-flex align-items-center gap-1 fw-medium', card.trend === 'up' ? 'text-success' : 'text-danger']">
              <el-icon v-if="card.trend === 'up'"><Top /></el-icon>
              <el-icon v-else><Bottom /></el-icon>
              {{ card.trendText }}
            </span>
          </div>
        </el-card>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="row g-4">
      <div class="col-12 col-lg-8">
        <el-card shadow="hover" class="border-0 shadow-sm h-100">
          <template #header>
            <div class="d-flex justify-content-between align-items-center">
              <span class="fw-bold">Biểu đồ doanh thu</span>
              <div class="btn-group btn-group-sm" role="group">
                <button type="button" class="btn btn-outline-secondary">Tuần</button>
                <button type="button" class="btn btn-primary">Tháng</button>
                <button type="button" class="btn btn-outline-secondary">Năm</button>
              </div>
            </div>
          </template>
          <div class="chart-placeholder rounded-3 bg-light d-flex align-items-center justify-content-center" style="min-height: 400px;">
             <el-empty description="Hệ thống đang đồng bộ dữ liệu biểu đồ..." />
          </div>
        </el-card>
      </div>
      <div class="col-12 col-lg-4">
        <el-card shadow="hover" class="border-0 shadow-sm h-100">
          <template #header>
            <div class="d-flex justify-content-between align-items-center">
              <span class="fw-bold">Đơn hàng gần đây</span>
              <el-button link type="primary" size="small">Xem tất cả</el-button>
            </div>
          </template>
          <div class="table-responsive">
            <el-table :data="recentOrders" style="width: 100%" size="default" class="rounded-2">
              <el-table-column prop="id" label="ID" width="70" />
              <el-table-column prop="customer" label="Khách hàng" min-width="120" />
              <el-table-column prop="amount" label="Tổng tiền" width="120" />
              <el-table-column prop="status" label="Trạng thái" width="130">
                  <template #default="scope">
                      <el-tag :type="getStatusType(scope.row.status)" size="small" effect="plain" class="rounded-pill">
                          {{ scope.row.status }}
                      </el-tag>
                  </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { Top, Bottom } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const router = useRouter();

const stats = ref({
  totalProducts: 0,
  totalOrders: 0,
  totalUsers: 0,
  totalRevenue: 0
});

const formatPrice = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const statCards = ref([
  { title: 'Tổng doanh thu', value: '0đ', tag: 'Năm', tagType: 'success', trend: 'up', trendText: '+12% so với tháng trước', route: null },
  { title: 'Đơn hàng', value: '0', tag: 'Mới', tagType: '', trend: 'up', trendText: '5 đơn chờ xử lý', route: null },
  { title: 'Sản phẩm', value: '0', tag: 'Kho', tagType: 'warning', trend: 'down', trendText: '2 sản phẩm hết hàng', route: '/admin/products' },
  { title: 'Người dùng', value: '0', tag: 'Tổng', tagType: 'info', trend: 'up', trendText: 'Gia tăng ổn định', route: '/admin/users' }
]);

const recentOrders = ref([
    { id: '1024', customer: 'Nguyễn Văn A', amount: '450.000đ', status: 'Đã giao' },
    { id: '1025', customer: 'Trần Thị B', amount: '1.200.000đ', status: 'Đang xử lý' },
    { id: '1026', customer: 'Lê Văn C', amount: '290.000đ', status: 'Chờ xác nhận' },
    { id: '1027', customer: 'Phạm Minh D', amount: '850.000đ', status: 'Đã hủy' },
]);

const getStatusType = (status) => {
    if (status === 'Đã giao') return 'success';
    if (status === 'Đang xử lý') return 'warning';
    if (status === 'Chờ xác nhận') return 'info';
    if (status === 'Đã hủy') return 'danger';
    return '';
};

const fetchData = async () => {
  try {
    const res = await axios.get('http://localhost:8080/api/admin/dashboard/stats', {
      withCredentials: true
    });
    stats.value = res.data;
    
    // Update cards with real data
    statCards.value[0].value = formatPrice(stats.value.totalRevenue || 0);
    statCards.value[0].trendText = 'Doanh thu tạm thời (chưa có đơn hàng)';
    
    statCards.value[1].value = stats.value.totalOrders.toString();
    statCards.value[1].trendText = stats.value.totalOrders > 0 
      ? `${stats.value.totalOrders} đơn hàng` 
      : 'Chưa có đơn hàng';
    
    statCards.value[2].value = stats.value.totalProducts.toString();
    statCards.value[2].trendText = stats.value.totalProducts > 0
      ? `${stats.value.totalProducts} sản phẩm trong kho`
      : 'Chưa có sản phẩm';
    
    statCards.value[3].value = stats.value.totalUsers.toString();
    statCards.value[3].trendText = `${stats.value.totalCustomers || 0} khách hàng, ${stats.value.totalStaff || 0} nhân viên`;
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu dashboard:', error);
    ElMessage.error('Không thể tải dữ liệu dashboard');
  }
};

const handleCardClick = (card) => {
  if (card.route) {
    router.push(card.route);
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}
.transition-hover {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.transition-hover:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
}
.stats-card :deep(.el-card__header) {
  padding: 1rem 1.25rem;
  border-bottom: 0px;
}
.chart-placeholder {
  border: 1px dashed #dee2e6;
}
</style>
