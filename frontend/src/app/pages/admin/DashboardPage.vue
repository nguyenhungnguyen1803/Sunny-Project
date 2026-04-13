<template>
  <div class="dashboard-lux pt-2 animate-fade-in">
    <!-- Welcome Header -->
    <div class="dashboard-header mb-5">
      <div class="row align-items-center">
        <div class="col-md-7">
          <h2 class="fw-800 text-main mb-1 ls-tight">Chào Buổi Sáng, Admin</h2>
          <div class="d-flex align-items-center gap-3">
            <span class="status-indicator active"></span>
            <p class="text-muted smaller ls-wide text-uppercase mb-0">Hệ Thống Đang Hoạt Động Doanh Thu Tăng <span class="text-accent fw-800">{{ (stats.revenueChangePercent || 0).toFixed(1) }}%</span></p>
          </div>
        </div>
        <div class="col-md-5 text-md-end mt-3 mt-md-0">
          <div class="lux-date-pill shadow-sm">
            <i class="bi bi-calendar3 me-2"></i>
            <span>{{ currentDateTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Cards Grid -->
    <div class="row g-4 mb-5">
      <div class="col-12 col-sm-6 col-xl-3" v-for="(card, index) in statCards" :key="card.title">
        <div 
          class="stats-card-lux" 
          :style="{ animationDelay: (index * 100) + 'ms' }"
          :class="{ 'clickable': card.route }"
          @click="handleCardClick(card)"
        >
          <div class="card-glass-body p-4">
            <div class="d-flex justify-content-between align-items-start mb-4">
              <div class="stat-icon-wrap" :class="card.tagType">
                <i :class="card.icon"></i>
              </div>
              <div class="trend-indicator-lux" :class="card.trend">
                <i :class="card.trend === 'up' ? 'bi bi-arrow-up-short' : 'bi bi-arrow-down-short'"></i>
                <span>{{ card.trendText }}</span>
              </div>
            </div>
            <div class="stat-content">
              <span class="text-muted smaller fw-bold ls-widest text-uppercase d-block mb-1">{{ card.title }}</span>
              <h3 class="fw-800 text-main mb-0 ls-tight">{{ card.value }}</h3>
            </div>
            <div class="stat-progress-lux mt-4">
              <div class="progress-track">
                <div class="progress-bar-lux" :style="{ width: card.progress + '%' }" :class="card.tagType"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Section -->
    <div class="row g-4 mb-4">
      <!-- Revenue Chart Polished -->
      <div class="col-12 col-lg-8">
        <div class="lux-data-card p-4 h-100">
          <div class="card-header-lux d-flex justify-content-between align-items-center mb-5">
            <div>
              <h5 class="fw-800 text-main mb-1">BIỂU ĐỒ TĂNG TRƯỞNG</h5>
              <p class="text-muted x-small ls-wide text-uppercase mb-0">Thống Kê Doanh Thu Hệ Thống Thời Gian Thực</p>
            </div>
            <div class="lux-btn-group">
              <button 
                class="lux-pill-btn" 
                :class="{ active: selectedPeriod === 'WEEK' }"
                @click="changePeriod('WEEK')"
              >TUẦN</button>
              <button 
                class="lux-pill-btn" 
                :class="{ active: selectedPeriod === 'MONTH' }"
                @click="changePeriod('MONTH')"
              >THÁNG</button>
              <button 
                class="lux-pill-btn" 
                :class="{ active: selectedPeriod === 'YEAR' }"
                @click="changePeriod('YEAR')"
              >NĂM</button>
            </div>
          </div>
          <div class="chart-container-lux position-relative rounded-4 overflow-hidden border p-3">
            <canvas id="revenueGrowthChart" ref="chartCanvas"></canvas>
            <div v-if="isChartLoading" class="chart-loader-overlay">
              <div class="spinner-grow text-accent opacity-25" role="status"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Orders Table Polished -->
      <div class="col-12 col-lg-4">
        <div class="lux-data-card p-4 h-100">
          <div class="card-header-lux d-flex justify-content-between align-items-center mb-5">
            <div>
              <h5 class="fw-800 text-main mb-1">GIAO DỊCH MỚI</h5>
              <p class="text-muted x-small ls-wide text-uppercase mb-0">Theo Dõi Đơn Hàng Vừa Khởi Tạo</p>
            </div>
            <router-link to="/admin/orders" class="text-accent fw-800 smaller ls-wide td-none hover-link">
              XEM TẤT CẢ <i class="bi bi-arrow-right ms-1"></i>
            </router-link>
          </div>
          
          <div class="recent-list-lux px-1">
            <div 
              v-for="order in recentOrders" 
              :key="order.id" 
              class="order-item-lux d-flex align-items-center justify-content-between p-3 rounded-4 mb-3 border clickable"
              @click="router.push({ path: '/admin/orders', query: { search: order.orderNumber } })"
            >
              <div class="order-left-lux d-flex align-items-center gap-3">
                <div class="order-avatar-lux" :class="getStatusClass(order.status)">
                  {{ order.shippingName.charAt(0) }}
                </div>
                <div class="order-meta">
                  <span class="d-block text-main fw-800 smaller ls-wide">#{{ order.orderNumber }}</span>
                  <span class="text-muted x-small fw-600">{{ order.shippingName }}</span>
                </div>
              </div>
              <div class="order-right-lux text-end">
                <div class="text-main fw-800 small mb-1">{{ formatCurrency(order.totalAmount) }}</div>
                <span class="status-dot-lux" :class="getStatusClass(order.status)">
                  {{ getStatusLabel(order.status) }}
                </span>
              </div>
            </div>
            <div v-if="recentOrders.length === 0" class="text-center py-5 opacity-50">
               <i class="bi bi-inbox fs-2 d-block mb-2"></i>
               <span class="x-small fw-bold ls-wide">CHƯA CÓ GIAO DỊCH MỚI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../../services/axios';
import { ElMessage } from 'element-plus';
import Chart from 'chart.js/auto';

const router = useRouter();
const chartCanvas = ref(null);
const chartInstance = ref(null);
const selectedPeriod = ref('WEEK');
const isChartLoading = ref(false);

const currentDateTime = computed(() => {
  return new Date().toLocaleString('vi-VN', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long',
    day: 'numeric' 
  });
});

const stats = ref({
  totalProducts: 0,
  totalOrders: 0,
  totalUsers: 0,
  totalRevenue: 0
});

const statCards = ref([
  { 
    title: 'Doanh Thu', 
    value: '0đ', 
    tagType: 'success', 
    trend: 'up', 
    trendText: '+12.5%', 
    icon: 'bi bi-wallet2',
    progress: 85,
    route: '/admin/revenue'
  },
  { 
    title: 'Đơn Hàng', 
    value: '0', 
    tagType: 'primary', 
    trend: 'up', 
    trendText: '+5.2%', 
    icon: 'bi bi-bag-check',
    progress: 65,
    route: '/admin/orders' 
  },
  { 
    title: 'Sản Phẩm', 
    value: '0', 
    tagType: 'warning', 
    trend: 'down', 
    trendText: '-1.4%', 
    icon: 'bi bi-box-seam',
    progress: 92,
    route: '/admin/products' 
  },
  { 
    title: 'Thành Viên', 
    value: '0', 
    tagType: 'info', 
    trend: 'up', 
    trendText: '+2.1%', 
    icon: 'bi bi-person-badge',
    progress: 48,
    route: '/admin/users' 
  }
]);

const recentOrders = ref([]);

const getStatusLabel = (s) => (
  { PENDING: 'Chờ xác nhận', PROCESSING: 'Chờ lấy hàng', SHIPPING: 'Đang giao', DELIVERED: 'Hoàn tất', CANCELLED: 'Đã hủy', RETURNED: 'Đổi trả' }[s] || s
);

const getStatusClass = (status) => {
    if (status === 'DELIVERED') return 'status-success';
    if (status === 'PROCESSING' || status === 'SHIPPING') return 'status-warning';
    if (status === 'PENDING') return 'status-info';
    if (status === 'CANCELLED' || status === 'RETURNED') return 'status-danger';
    return '';
};

const formatCurrency = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

const formatPrice = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);
};

const initChart = (chartData) => {
  if (!chartCanvas.value) return;
  
  const ctx = chartCanvas.value.getContext('2d');
  if (chartInstance.value) {
    chartInstance.value.destroy();
  }

  chartInstance.value = new Chart(ctx, {
    type: 'line',
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: 'Doanh thu',
          data: chartData.revenueData,
          borderColor: '#28a745',
          backgroundColor: 'rgba(40, 167, 69, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#28a745',
          pointBorderWidth: 2,
        },
        {
          label: 'Lợi nhuận',
          data: chartData.profitData,
          borderColor: '#00b8d9',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          borderDash: [5, 5]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          padding: 12,
          backgroundColor: 'rgba(26, 26, 26, 0.9)',
          titleFont: { size: 13, weight: '800' },
          bodyFont: { size: 12 },
          callbacks: {
            label: function(context) {
              let label = context.dataset.label || '';
              if (label) {
                label += ': ';
              }
              if (context.parsed.y !== null) {
                label += new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(context.parsed.y);
              }
              return label;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.03)',
            drawBorder: false
          },
          ticks: {
            font: { size: 10, weight: '600' },
            callback: function(value) {
              if (value >= 1000000) return (value / 1000000) + 'M';
              if (value >= 1000) return (value / 1000) + 'K';
              return value;
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: { size: 10, weight: '600' }
          }
        }
      }
    }
  });
};

const fetchChartData = async () => {
  isChartLoading.value = true;
  try {
    const res = await api.get(`/admin/dashboard/revenue-chart?period=${selectedPeriod.value}`);
    await nextTick();
    initChart(res.data);
  } catch (error) {
    console.error('Error fetching chart data:', error);
    ElMessage.error('Không thể tải dữ liệu biểu đồ');
  } finally {
    isChartLoading.value = false;
  }
};

const changePeriod = (period) => {
  selectedPeriod.value = period;
  fetchChartData();
};

const fetchData = async () => {
  try {
    const res = await api.get('/admin/dashboard/stats');
    stats.value = res.data;
    
    // Revenue
    statCards.value[0].value = formatPrice(stats.value.totalRevenue);
    statCards.value[0].trendText = (stats.value.revenueChangePercent >= 0 ? '+' : '') + stats.value.revenueChangePercent.toFixed(1) + '%';
    statCards.value[0].trend = stats.value.revenueChangePercent >= 0 ? 'up' : 'down';
    
    // Orders
    statCards.value[1].value = stats.value.totalOrders.toLocaleString();
    statCards.value[1].trendText = (stats.value.orderChangePercent >= 0 ? '+' : '') + stats.value.orderChangePercent.toFixed(1) + '%';
    statCards.value[1].trend = stats.value.orderChangePercent >= 0 ? 'up' : 'down';

    // Products
    statCards.value[2].value = stats.value.totalProducts.toLocaleString();
    statCards.value[2].trendText = (stats.value.productChangePercent >= 0 ? '+' : '') + stats.value.productChangePercent.toFixed(1) + '%';
    statCards.value[2].trend = stats.value.productChangePercent >= 0 ? 'up' : 'down';

    // Users
    statCards.value[3].value = stats.value.totalUsers.toLocaleString();
    statCards.value[3].trendText = (stats.value.userChangePercent >= 0 ? '+' : '') + stats.value.userChangePercent.toFixed(1) + '%';
    statCards.value[3].trend = stats.value.userChangePercent >= 0 ? 'up' : 'down';

    // Fetch chart data separately
    fetchChartData();

    // Fetch recent orders
    const ordersRes = await api.get('/admin/orders');
    recentOrders.value = ordersRes.data.content ? ordersRes.data.content.slice(0, 5) : ordersRes.data.slice(0, 5);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  }
};

const handleCardClick = (card) => {
  if (card.route) router.push(card.route);
};

onMounted(fetchData);
</script>

<style scoped>
.dashboard-lux {
  padding: 1.5rem 2rem;
  background: #fdfdfd;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.text-main { color: #1a1a1a; }
.text-accent { color: #28a745; }
.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.2em; }
.ls-wide { letter-spacing: 0.05em; }
.ls-tight { letter-spacing: -0.03em; }
.smaller { font-size: 0.75rem; }
.x-small { font-size: 0.65rem; }

.status-indicator {
  width: 10px; height: 10px; border-radius: 50%; display: inline-block;
}
.status-indicator.active { background: #28a745; box-shadow: 0 0 10px rgba(40,167,69,0.4); animation: pulse 2s infinite; }

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 0.8; }
  50% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.8; }
}

.lux-date-pill {
  display: inline-flex; align-items: center; background: white; padding: 0.6rem 1.25rem;
  border-radius: 100px; font-weight: 800; font-size: 0.75rem; color: #1a1a1a; border: 1px solid #eee;
}

/* Stats Cards */
.stats-card-lux {
  background: white; border-radius: 24px; border: 1px solid rgba(0,0,0,0.04);
  box-shadow: 0 10px 30px rgba(0,0,0,0.02); transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  overflow: hidden; position: relative;
}

.stats-card-lux.clickable { cursor: pointer; }

.stats-card-lux:hover {
  transform: translateY(-8px); box-shadow: 0 30px 60px rgba(0,0,0,0.06); border-color: rgba(0,0,0,0.1);
}

.stat-icon-wrap {
  width: 52px; height: 52px; border-radius: 16px; 
  display: flex; align-items: center; justify-content: center; font-size: 1.4rem;
}

.stat-icon-wrap.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.stat-icon-wrap.primary { background: rgba(0, 123, 255, 0.1); color: #007bff; }
.stat-icon-wrap.warning { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
.stat-icon-wrap.info { background: rgba(0, 184, 217, 0.1); color: #00b8d9; }

.trend-indicator-lux {
  font-size: 0.65rem; font-weight: 900; padding: 4px 10px; border-radius: 100px;
  display: flex; align-items: center; gap: 2px;
}
.trend-indicator-lux.up { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.trend-indicator-lux.down { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.progress-track { height: 5px; background: #f0f2f5; border-radius: 10px; overflow: hidden; }
.progress-bar-lux { height: 100%; border-radius: 10px; transition: width 1s cubic-bezier(0.65, 0, 0.35, 1); }
.progress-bar-lux.success { background: #28a745; }
.progress-bar-lux.primary { background: #007bff; }
.progress-bar-lux.warning { background: #ffab00; }
.progress-bar-lux.info { background: #00b8d9; }

/* Data Cards */
.lux-data-card {
  background: white; border-radius: 28px; border: 1px solid rgba(0,0,0,0.04);
  box-shadow: 0 15px 45px rgba(0,0,0,0.03);
}

.bg-light-soft { background: #fcfdfe; }
.chart-visual-lux { min-height: 420px; }

.lux-btn-group { display: flex; background: #f1f3f5; padding: 4px; border-radius: 100px; }
.lux-pill-btn {
  border: none; background: transparent; padding: 7px 18px; border-radius: 100px;
  font-size: 0.65rem; font-weight: 800; letter-spacing: 0.05em; color: #adb5bd; transition: all 0.3s ease;
}
.lux-pill-btn.active { background: white; color: #1a1a1a; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }

/* Chart Styles */
.chart-container-lux canvas { width: 100% !important; height: 380px !important; }
.chart-loader-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(255,255,255,0.6); display: flex; align-items: center; justify-content: center;
  z-index: 5;
}

/* Recent Transactions */
.order-item-lux { border-color: rgba(0,0,0,0.03) !important; transition: all 0.3s ease; background: white; }
.order-item-lux.clickable { cursor: pointer; }
.order-item-lux:hover { transform: translateX(5px); border-color: #1a1a1a !important; box-shadow: 0 5px 15px rgba(0,0,0,0.03); }

.order-avatar-lux {
  width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
  font-weight: 800; font-size: 1rem; color: white;
}
.order-avatar-lux.status-success { background: #28a745; }
.order-avatar-lux.status-warning { background: #ffab00; }
.order-avatar-lux.status-info { background: #007bff; }
.order-avatar-lux.status-danger { background: #dc3545; }

.order-right-lux {
  flex-shrink: 0;
  margin-left: 1rem;
}

.status-dot-lux {
  font-size: 0.6rem; font-weight: 800; letter-spacing: 0.05em; padding: 4px 12px; border-radius: 100px; text-transform: uppercase;
  white-space: nowrap;
  display: inline-block;
}
.status-success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.status-warning { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
.status-info { background: rgba(0, 123, 255, 0.1); color: #007bff; }
.status-danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.td-none { text-decoration: none; }
.hover-link:hover { opacity: 0.7; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.165, 0.84, 0.44, 1); }
</style>
