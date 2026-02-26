<template>
  <div class="revenue-page-lux pt-2 animate-fade-in">
    <!-- Breadcrumb -->
    <nav aria-label="breadcrumb" class="mb-4">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><router-link to="/admin/dashboard">Dashboard</router-link></li>
        <li class="breadcrumb-item">Doanh thu</li>
        <li class="breadcrumb-item active">Chi tiết</li>
      </ol>
    </nav>

    <!-- Header -->
    <div class="page-header mb-4">
      <h2 class="fw-800 text-main mb-1">Chi Tiết Doanh Thu</h2>
      <p class="text-muted small">Phân tích doanh thu chi tiết theo đơn hàng, sản phẩm  và lợi nhuận</p>
    </div>

    <!-- Global Filters -->
    <div class="filter-panel lux-card p-4 mb-4">
      <div class="row g-3">
        <div class="col-md-3">
          <label class="form-label fw-bold small">Từ ngày</label>
          <input 
            type="datetime-local" 
            class="form-control" 
            v-model="filters.startDate"
          />
        </div>
        <div class="col-md-3">
          <label class="form-label fw-bold small">Đến ngày</label>
          <input 
            type="datetime-local" 
            class="form-control" 
            v-model="filters.endDate"
          />
        </div>
        <div class="col-md-2">
          <label class="form-label fw-bold small">Trạng thái</label>
          <select class="form-select" v-model="filters.status">
            <option value="DELIVERED">Đã giao</option>
            <option value="SHIPPING">Đang giao</option>
            <option value="PROCESSING">Đang xử lý</option>
            <option value="PENDING">Chờ xác nhận</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label fw-bold small">Danh mục</label>
          <select class="form-select" v-model="filters.categoryId">
            <option :value="null">Tất cả</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>
        <div class="col-md-2 d-flex align-items-end gap-2">
          <button class="btn btn-primary flex-fill" @click="applyFilters">
            <i class="bi bi-filter me-1"></i> Áp dụng
          </button>
          <button class="btn btn-outline-secondary" @click="resetFilters">
            <i class="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="row g-4 mb-4">
      <div class="col-md-3" v-for="(kpi, index) in kpiCards" :key="index">
        <div class="kpi-card lux-card p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="kpi-icon" :class="kpi.iconClass">
              <i :class="kpi.icon"></i>
            </div>
            <div class="kpi-change" :class="kpi.changeClass">
              <i :class="kpi.changeIcon"></i>
              <span>{{ kpi.change }}</span>
            </div>
          </div>
          <h6 class="text-muted small text-uppercase fw-bold mb-1">{{ kpi.label }}</h6>
          <h3 class="fw-800 text-main mb-0">{{ kpi.value }}</h3>
        </div>
      </div>
    </div>

    <!-- Revenue Chart -->
    <div class="lux-card p-4 mb-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-800 text-main mb-1">Biểu Đồ Doanh Thu</h5>
          <p class="text-muted x-small mb-0">Theo dõi xu hướng doanh thu theo thời gian</p>
        </div>
        <div class="btn-group">
          <button 
            class="btn btn-sm"
            :class="chartGroupBy === 'DAY' ? 'btn-primary' : 'btn-outline-secondary'"
            @click="changeChartGroup('DAY')"
          >Ngày</button>
          <button 
            class="btn btn-sm"
            :class="chartGroupBy === 'WEEK' ? 'btn-primary' : 'btn-outline-secondary'"
            @click="changeChartGroup('WEEK')"
          >Tuần</button>
          <button 
            class="btn btn-sm"
            :class="chartGroupBy === 'MONTH' ? 'btn-primary' : 'btn-outline-secondary'"
            @click="changeChartGroup('MONTH')"
          >Tháng</button>
        </div>
      </div>
      <canvas ref="revenueChart" height="80"></canvas>
    </div>

    <!-- Revenue by Orders Table -->
    <div class="lux-card p-4 mb-4" id="orders-section">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-800 text-main mb-1">Doanh Thu Theo Đơn Hàng</h5>
          <p class="text-muted x-small mb-0">Chi tiết doanh thu từng đơn hàng</p>
        </div>
        <button class="btn btn-sm btn-outline-primary" @click="exportData('EXCEL')">
          <i class="bi bi-file-earmark-excel me-1"></i> Xuất Excel
        </button>
      </div>
      
      <div class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Mã Đơn</th>
              <th>Ngày Giao</th>
              <th>Khách Hàng</th>
              <th class="text-end">Tổng Tiền</th>
              <th class="text-end">Giá Vốn</th>
              <th class="text-end">Lợi Nhuận</th>
              <th class="text-end">Biên LN</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in orders" :key="order.orderId" class="clickable" @click="viewOrderDetail(order.orderId)">
              <td><span class="badge bg-primary">{{ order.orderNumber }}</span></td>
              <td>{{ formatDateTime(order.deliveryDate) }}</td>
              <td>{{ order.customerName }}</td>
              <td class="text-end fw-bold">{{ formatCurrency(order.totalAmount) }}</td>
              <td class="text-end text-muted">{{ formatCurrency(order.costPrice) }}</td>
              <td class="text-end" :class="order.profit >= 0 ? 'text-success' : 'text-danger'">
                {{ formatCurrency(order.profit) }}
              </td>
              <td class="text-end">
                <span class="badge" :class="getProfitBadgeClass(order.profitMarginPercent)">
                  {{ order.profitMarginPercent.toFixed(1) }}%
                </span>
              </td>
            </tr>
            <tr v-if="orders.length === 0">
              <td colspan="7" class="text-center text-muted py-4">Không có dữ liệu</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <nav v-if="totalOrders > pageSize">
        <ul class="pagination justify-content-center mb-0">
          <li class="page-item" :class="{ disabled: currentPage === 0 }">
            <a class="page-link" @click="changePage(currentPage - 1)">Trước</a>
          </li>
          <li class="page-item" v-for="page in totalPages" :key="page"
              :class="{ active: page - 1 === currentPage }">
            <a class="page-link" @click="changePage(page - 1)">{{ page }}</a>
          </li>
          <li class="page-item" :class="{ disabled: currentPage === totalPages - 1 }">
            <a class="page-link" @click="changePage(currentPage + 1)">Sau</a>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Revenue by Products Table -->
    <div class="lux-card p-4 mb-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 class="fw-800 text-main mb-1">Doanh Thu Theo Sản Phẩm</h5>
          <p class="text-muted x-small mb-0">Phân tích doanh thu và lợi nhuận theo sản phẩm</p>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th style="width: 30px"></th>
              <th>Sản Phẩm</th>
              <th class="text-center">SL Bán</th>
              <th class="text-end">Doanh Thu</th>
              <th class="text-end">Giá Vốn</th>
              <th class="text-end">Lợi Nhuận</th>
              <th class="text-end">Biên LN</th>
              <th class="text-center">Tồn Kho</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="product in products" :key="product.productId">
              <tr class="clickable" @click="toggleProductExpand(product.productId)">
                <td>
                  <i class="bi" :class="expandedProducts.includes(product.productId) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
                </td>
                <td>
                  <div class="fw-bold">{{ product.productName }}</div>
                  <small class="text-muted">{{ product.productSku }}</small>
                </td>
                <td class="text-center fw-bold">{{ product.totalQuantitySold }}</td>
                <td class="text-end fw-bold">{{ formatCurrency(product.totalRevenue) }}</td>
                <td class="text-end text-muted">{{ formatCurrency(product.totalCost) }}</td>
                <td class="text-end" :class="product.totalProfit >= 0 ? 'text-success' : 'text-danger'">
                  {{ formatCurrency(product.totalProfit) }}
                </td>
                <td class="text-end">
                  <span class="badge" :class="getProfitBadgeClass(product.profitMarginPercent)">
                    {{ product.profitMarginPercent.toFixed(1) }}%
                  </span>
                </td>
                <td class="text-center">
                  <span :class="product.lowStock ? 'text-danger fw-bold' : ''">
                    {{ product.currentStock }}
                  </span>
                </td>
              </tr>
              
              <!-- Variant Rows -->
              <tr v-if="expandedProducts.includes(product.productId)" 
                  v-for="variant in product.variants" 
                  :key="variant.variantId"
                  class="variant-row">
                <td></td>
                <td class="ps-4">
                  <small class="text-muted">
                    <i class="bi bi-arrow-return-right me-1"></i>
                    {{ variant.variantName }} - {{ variant.size }} / {{ variant.color }}
                  </small>
                </td>
                <td class="text-center small">{{ variant.quantitySold }}</td>
                <td class="text-end small">{{ formatCurrency(variant.revenue) }}</td>
                <td class="text-end small text-muted">{{ formatCurrency(variant.cost) }}</td>
                <td class="text-end small" :class="variant.profit >= 0 ? 'text-success' : 'text-danger'">
                  {{ formatCurrency(variant.profit) }}
                </td>
                <td class="text-end small">{{ variant.profitMarginPercent.toFixed(1) }}%</td>
                <td class="text-center small">{{ variant.currentStock }}</td>
              </tr>
            </template>
            <tr v-if="products.length === 0">
              <td colspan="8" class="text-center text-muted py-4">Không có dữ liệu</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Profit Analysis -->
    <div class="lux-card p-4 mb-4">
      <h5 class="fw-800 text-main mb-4">Phân Tích Lợi Nhuận</h5>
      
      <div class="row g-4 mb-4">
        <div class="col-md-4">
          <div class="profit-gauge text-center p-4 border rounded">
            <h6 class="text-muted small text-uppercase mb-2">Biên Lợi Nhuận Tổng</h6>
            <h1 class="fw-800 mb-0" :class="profitAnalysis.overallProfitMargin >= 0 ? 'text-success' : 'text-danger'">
              {{ profitAnalysis.overallProfitMargin?.toFixed(1) || 0 }}%
            </h1>
          </div>
        </div>
        <div class="col-md-4">
          <div class="text-center p-4 border rounded">
            <h6 class="text-muted small text-uppercase mb-2">Tổng Doanh Thu</h6>
            <h3 class="fw-800 mb-0">{{ formatCurrency(profitAnalysis.totalRevenue || 0) }}</h3>
          </div>
        </div>
        <div class="col-md-4">
          <div class="text-center p-4 border rounded">
            <h6 class="text-muted small text-uppercase mb-2">Tổng Lợi Nhuận</h6>
            <h3 class="fw-800 mb-0 text-success">{{ formatCurrency(profitAnalysis.totalProfit || 0) }}</h3>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <!-- Top Profitable Products -->
        <div class="col-md-6">
          <h6 class="fw-bold mb-3 text-success">
            <i class="bi bi-trophy-fill me-2"></i>Top 5 Sản Phẩm Lợi Nhuận Cao
          </h6>
          <div class="profit-list">
            <div v-for="(product, idx) in profitAnalysis.topProfitableProducts || []" 
                 :key="product.productId"
                 class="profit-item p-3 mb-2 border rounded bg-light">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <span class="badge bg-success me-2">{{ idx + 1 }}</span>
                  <span class="fw-bold">{{ product.productName }}</span>
                </div>
                <div class="text-end">
                  <div class="text-success fw-bold">{{ product.profitMarginPercent.toFixed(1) }}%</div>
                  <small class="text-muted">{{ formatCurrency(product.profit) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Least Profitable Products -->
        <div class="col-md-6">
          <h6 class="fw-bold mb-3 text-warning">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>Top 5 Sản Phẩm Lợi Nhuận Thấp
          </h6>
          <div class="profit-list">
            <div v-for="(product, idx) in profitAnalysis.leastProfitableProducts || []" 
                 :key="product.productId"
                 class="profit-item p-3 mb-2 border rounded bg-light">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <span class="badge bg-warning me-2">{{ idx + 1 }}</span>
                  <span class="fw-bold">{{ product.productName }}</span>
                </div>
                <div class="text-end">
                  <div class="fw-bold" :class="product.profitMarginPercent >= 0 ? 'text-warning' : 'text-danger'">
                    {{ product.profitMarginPercent.toFixed(1) }}%
                  </div>
                  <small class="text-muted">{{ formatCurrency(product.profit) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Negative Margin Warning -->
      <div v-if="profitAnalysis.negativeMarginProducts && profitAnalysis.negativeMarginProducts.length > 0" 
           class="alert alert-danger mt-4">
        <h6 class="alert-heading">
          <i class="bi bi-exclamation-octagon-fill me-2"></i>
          Cảnh Báo: {{ profitAnalysis.negativeMarginProducts.length }} Sản Phẩm Lỗ
        </h6>
        <ul class="mb-0">
          <li v-for="product in profitAnalysis.negativeMarginProducts" :key="product.productId">
            <strong>{{ product.productName }}</strong>: {{ product.profitMarginPercent.toFixed(1) }}% 
            ({{ formatCurrency(product.profit) }})
          </li>
        </ul>
      </div>
    </div>

    <!-- Cancelled Orders -->
    <div class="lux-card p-4">
      <div class="d-flex justify-content-between align-items-center mb-3" @click="showCancelledOrders = !showCancelledOrders" style="cursor: pointer;">
        <div>
          <h5 class="fw-800 text-main mb-1">
            <i class="bi" :class="showCancelledOrders ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
            Đơn Hủy / Hoàn (Tham Chiếu)
          </h5>
          <p class="text-muted x-small mb-0">Không tính vào doanh thu</p>
        </div>
        <span class="badge bg-secondary">{{ cancelledOrders.length }} đơn</span>
      </div>

      <div v-show="showCancelledOrders" class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Mã Đơn</th>
              <th>Trạng Thái</th>
              <th class="text-end">Giá Trị</th>
              <th>Lý Do</th>
              <th>Khách Hàng</th>
              <th>Ngày Hủy</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in cancelledOrders" :key="order.orderId">
              <td><span class="badge bg-secondary">{{ order.orderNumber }}</span></td>
              <td>
                <span class="badge" :class="order.status === 'CANCELLED' ? 'bg-danger' : 'bg-warning'">
                  {{ order.status === 'CANCELLED' ? 'Đã hủy' : 'Hoàn trả' }}
                </span>
              </td>
              <td class="text-end">{{ formatCurrency(order.totalAmount) }}</td>
              <td><small>{{ order.cancelReason || 'N/A' }}</small></td>
              <td>{{ order.customerName }}</td>
              <td>{{ formatDateTime(order.cancelledAt) }}</td>
            </tr>
            <tr v-if="cancelledOrders.length === 0">
              <td colspan="6" class="text-center text-muted py-3">Không có đơn hủy/hoàn</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { revenueService } from '../../../services/revenueService';
import api from '../../../services/axios';
import Chart from 'chart.js/auto';

const router = useRouter();

// Data
const filters = ref({
  startDate: getDefaultStartDate(),
  endDate: getDefaultEndDate(),
  status: 'DELIVERED',
  categoryId: null,
  productId: null
});

const stats = ref({});
const orders = ref([]);
const products = ref([]);
const profitAnalysis = ref({});
const cancelledOrders = ref([]);
const categories = ref([]);
const chartGroupBy = ref('DAY');
const expandedProducts = ref([]);
const showCancelledOrders = ref(false);

const currentPage = ref(0);
const pageSize = ref(10);
const totalOrders = ref(0);

const revenueChart = ref(null);
let chartInstance = null;

// Computed
const kpiCards = computed(() => [
  {
    label: 'Tổng Doanh Thu',
    value: formatCurrency(stats.value.totalRevenue || 0),
    change: '+12.5%',
    changeClass: 'text-success',
    changeIcon: 'bi bi-arrow-up',
    icon: 'bi bi-wallet2',
    iconClass: 'bg-success'
  },
  {
    label: 'Tổng Đơn Hàng',
    value: (stats.value.totalOrders || 0).toLocaleString(),
    change: '+5.2%',
    changeClass: 'text-success',
    changeIcon: 'bi bi-arrow-up',
    icon: 'bi bi-bag-check',
    iconClass: 'bg-primary'
  },
  {
    label: 'Đơn Hàng TB',
    value: formatCurrency(stats.value.avgOrderValue || 0),
    change: '+3.1%',
    changeClass: 'text-success',
    changeIcon: 'bi bi-arrow-up',
    icon: 'bi bi-graph-up-arrow',
    iconClass: 'bg-info'
  },
  {
    label: 'Tổng Lợi Nhuận',
    value: formatCurrency(stats.value.totalProfit || 0),
    change: stats.value.profitMarginPercent ? `${stats.value.profitMarginPercent.toFixed(1)}% biên` : '0%',
    changeClass: 'text-success',
    changeIcon: 'bi bi-percent',
    icon: 'bi bi-trophy',
    iconClass: 'bg-warning'
  }
]);

const totalPages = computed(() => Math.ceil(totalOrders.value / pageSize.value));

// Methods
function getDefaultStartDate() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const tzOffset = startOfDay.getTimezoneOffset() * 60000;
  return new Date(startOfDay.getTime() - tzOffset).toISOString().slice(0, 16);
}

function getDefaultEndDate() {
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);
}

function formatDateTime(dateString) {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getProfitBadgeClass(margin) {
  if (margin >= 30) return 'bg-success';
  if (margin >= 15) return 'bg-info';
  if (margin >= 0) return 'bg-warning';
  return 'bg-danger';
}

async function applyFilters() {
  await Promise.all([
    fetchSummary(),
    fetchChartData(),
    fetchOrders(),
    fetchProducts(),
    fetchProfitAnalysis(),
    fetchCancelledOrders()
  ]);
}

function resetFilters() {
  filters.value = {
    startDate: getDefaultStartDate(),
    endDate: getDefaultEndDate(),
    status: 'DELIVERED',
    categoryId: null,
    productId: null
  };
  applyFilters();
}

async function fetchSummary() {
  try {
    stats.value = await revenueService.getSummary(filters.value);
  } catch (error) {
    console.error('Error fetching summary:', error);
  }
}

async function fetchChartData() {
  try {
    const data = await revenueService.getChartData({
      ...filters.value,
      groupBy: chartGroupBy.value
    });
    
    renderChart(data);
  } catch (error) {
    console.error('Error fetching chart data:', error);
  }
}

async function fetchOrders() {
  try {
    const response = await revenueService.getOrdersBreakdown({
      ...filters.value,
      page: currentPage.value,
      size: pageSize.value
    });
    
    orders.value = response.content || [];
    totalOrders.value = response.totalElements || 0;
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
}

async function fetchProducts() {
  try {
    products.value = await revenueService.getProductsBreakdown(filters.value);
  } catch (error) {
    console.error('Error fetching products:', error);
  }
}

async function fetchProfitAnalysis() {
  try {
    profitAnalysis.value = await revenueService.getProfitAnalysis(filters.value);
  } catch (error) {
    console.error('Error fetching profit analysis:', error);
  }
}

async function fetchCancelledOrders() {
  try {
    cancelledOrders.value = await revenueService.getCancelledOrders(filters.value);
  } catch (error) {
    console.error('Error fetching cancelled orders:', error);
  }
}

async function fetchCategories() {
  try {
    const response = await api.get('/admin/categories');
    categories.value = response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
  }
}

function renderChart(data) {
  const ctx = revenueChart.value.getContext('2d');
  
  if (chartInstance) {
    chartInstance.destroy();
  }
  
  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'Doanh Thu',
          data: data.revenueData,
          borderColor: '#28a745',
          backgroundColor: 'rgba(40, 167, 69, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Lợi Nhuận',
          data: data.profitData,
          borderColor: '#007bff',
          backgroundColor: 'rgba(0, 123, 255, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': ' + formatCurrency(context.parsed.y);
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return (value / 1000000).toFixed(0) + 'M';
            }
          }
        }
      }
    }
  });
}

function changeChartGroup(group) {
  chartGroupBy.value = group;
  fetchChartData();
}

function changePage(page) {
  if (page >= 0 && page < totalPages.value) {
    currentPage.value = page;
    fetchOrders();
    // Scroll to table
    document.getElementById('orders-section').scrollIntoView({ behavior: 'smooth' });
  }
}

function toggleProductExpand(productId) {
  const index = expandedProducts.value.indexOf(productId);
  if (index > -1) {
    expandedProducts.value.splice(index, 1);
  } else {
    expandedProducts.value.push(productId);
  }
}

function viewOrderDetail(orderId) {
  router.push(`/admin/orders`);
}

async function exportData(format) {
  try {
    await revenueService.exportData({
      ...filters.value,
      format
    });
  } catch (error) {
    console.error('Error exporting data:', error);
    alert('Lỗi khi xuất dữ liệu!');
  }
}

onMounted(() => {
  fetchCategories();
  applyFilters();
});
</script>

<style scoped>
.revenue-page-lux {
  padding: 1.5rem 2rem;
  background: #fdfdfd;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.small { font-size: 0.875rem; }
.x-small { font-size: 0.75rem; }

.breadcrumb {
  background: transparent;
  padding: 0;
  margin: 0;
  font-size: 0.875rem;
}

.breadcrumb-item + .breadcrumb-item::before {
  content: "›";
  color: #6c757d;
}

.lux-card {
  background: white;
  border-radius: 20px;
  border: 1px solid rgba(0,0,0,0.04);
  box-shadow: 0 10px 30px rgba(0,0,0,0.02);
}

.filter-panel {
  position: sticky;
  top: 20px;
  z-index: 100;
}

.kpi-card {
  transition: all 0.3s ease;
}

.kpi-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0,0,0,0.05);
}

.kpi-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.kpi-icon.bg-success { background: #28a745; }
.kpi-icon.bg-primary { background: #007bff; }
.kpi-icon.bg-info { background: #17a2b8; }
.kpi-icon.bg-warning { background: #ffc107; }

.kpi-change {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 50px;
}

.table-hover tbody tr:hover {
  background-color: rgba(0,0,0,0.02);
  cursor: pointer;
}

.clickable {
  cursor: pointer;
}

.variant-row {
  background-color: #f8f9fa;
  font-size: 0.9rem;
}

.profit-gauge {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.alert {
  border-radius: 12px;
  border: none;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
