<template>
  <div class="admin-inventory-audit-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-clipboard-check text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Duyệt Kiểm Kê Kho</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Phê Duyệt & Xử Lý Chênh Lệch Tồn Kho</p>
        </div>

        <div class="header-actions d-flex gap-3">
          <el-button 
            type="success" 
            @click="handleBulkApprove" 
            :disabled="!selectedRows.length"
            class="lux-action-btn success-btn"
          >
            <i class="bi bi-check-all me-2"></i>
            DUYỆT TẤT CẢ CHỌN ({{ selectedRows.length }})
          </el-button>
          <el-button 
            type="danger" 
            @click="handleBulkReject" 
            :disabled="!selectedRows.length"
            class="lux-action-btn danger-btn"
          >
            <i class="bi bi-x-circle me-2"></i>
            TỪ CHỐI TẤT CẢ CHỌN
          </el-button>
        </div>
      </div>
    </div>

    <!-- Dashboard Summary Cards -->
    <div class="row g-4 mb-5">
      <div class="col-md-3">
        <div class="lux-stat-card-mini p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="stat-icon warning"><i class="bi bi-hourglass-split"></i></div>
            <span class="x-small fw-bold ls-widest text-uppercase opacity-50">CHỜ XỬ LÝ</span>
          </div>
          <h3 class="fw-800 text-main mb-1">{{ stats.pendingCount || 0 }}</h3>
          <p class="text-muted x-small mb-0 ls-wide">Bản ghi cần phê duyệt</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="lux-stat-card-mini p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="stat-icon danger"><i class="bi bi-graph-down-arrow"></i></div>
            <span class="x-small fw-bold ls-widest text-uppercase opacity-50">TỔNG SỐ LƯỢNG BÁN RA</span>
          </div>
          <h3 class="fw-800 text-danger mb-1">{{ stats.totalLossToday || 0 }}</h3>
          <p class="text-muted x-small mb-0 ls-wide">Số lượng bán ra (Hôm nay)</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="lux-stat-card-mini p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="stat-icon success"><i class="bi bi-graph-up-arrow"></i></div>
            <span class="x-small fw-bold ls-widest text-uppercase opacity-50">TỔNG DƯ THỪA</span>
          </div>
          <h3 class="fw-800 text-success mb-1">{{ stats.totalSurplusToday || 0 }}</h3>
          <p class="text-muted x-small mb-0 ls-wide">Số lượng thừa (Hôm nay)</p>
        </div>
      </div>
      <div class="col-md-3">
        <div class="lux-stat-card-mini p-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="stat-icon info"><i class="bi bi-file-earmark-text"></i></div>
            <span class="x-small fw-bold ls-widest text-uppercase opacity-50">PHIẾU HÔM NAY</span>
          </div>
          <h3 class="fw-800 text-main mb-1">{{ stats.totalAuditsToday || 0 }}</h3>
          <p class="text-muted x-small mb-0 ls-wide">Tổng số phiếu đã tạo</p>
        </div>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="x-small fw-bold ls-wide text-uppercase mb-2 d-block">Tìm kiếm</label>
            <el-input 
              v-model="filters.search" 
              placeholder="Tên SP hoặc SKU..." 
              clearable 
              @clear="handleFilter"
              @keyup.enter="handleFilter"
            >
              <template #prefix><i class="bi bi-search"></i></template>
            </el-input>
          </div>
          <div class="col-md-2">
            <label class="x-small fw-bold ls-wide text-uppercase mb-2 d-block">Trạng thái</label>
            <el-select v-model="filters.status" placeholder="Chọn trạng thái" @change="handleFilter" style="width: 100%">
              <el-option label="Tất cả" value="ALL" />
              <el-option label="Chờ duyệt" value="PENDING" />
              <el-option label="Đã duyệt" value="APPROVED" />
              <el-option label="Đã hủy" value="REJECTED" />
            </el-select>
          </div>
          <div class="col-md-2">
            <label class="x-small fw-bold ls-wide text-uppercase mb-2 d-block">Nhân viên</label>
            <el-select v-model="filters.staffId" placeholder="Chọn nhân viên" clearable @change="handleFilter" style="width: 100%">
              <el-option v-for="staff in staffList" :key="staff.id" :label="staff.fullName" :value="staff.id" />
            </el-select>
          </div>
          <div class="col-md-3">
            <label class="x-small fw-bold ls-wide text-uppercase mb-2 d-block">Khoảng thời gian</label>
            <el-date-picker
              v-model="filters.dateRange"
              type="daterange"
              range-separator="-"
              start-placeholder="Từ ngày"
              end-placeholder="Đến ngày"
              format="DD/MM/YYYY"
              value-format="YYYY-MM-DD"
              @change="handleFilter"
              style="width: 100%"
            />
          </div>
          <div class="col-md-2">
            <el-checkbox v-model="filters.onlyDiscrepancy" label="Chỉ hiện chênh lệch" @change="handleFilter" />
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table Section -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="audits"
          v-loading="loading"
          @selection-change="handleSelectionChange"
          style="width: 100%"
          class="lux-premium-table"
        >
          <el-table-column type="selection" width="55" />
          
          <el-table-column label="SẢN PHẨM" min-width="250">
            <template #default="scope">
              <div class="product-cell-lux d-flex align-items-center gap-3 py-2">
                <div class="product-img-wrap-lux mini">
                  <img :src="scope.row.product?.imageUrl || '/placeholder.png'" alt="product" />
                </div>
                <div class="product-meta-lux">
                  <h6 class="fw-800 text-main mb-0 small">{{ scope.row.product?.name }}</h6>
                  <span class="x-small text-muted">{{ scope.row.variant?.sku }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TỒN KHO" width="220" align="center">
            <template #default="scope">
              <div class="d-flex justify-content-center gap-4">
                <div class="qty-info">
                  <span class="x-small text-muted d-block ls-wide">HỆ THỐNG</span>
                  <span class="fw-800 text-main">{{ scope.row.systemQuantity }}</span>
                </div>
                <div class="qty-info">
                  <span class="x-small text-muted d-block ls-wide">THỰC TẾ</span>
                  <span class="fw-800 text-main">{{ scope.row.actualQuantity }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="CHÊNH LỆCH" width="120" align="center">
            <template #default="scope">
              <span 
                class="fw-800" 
                :class="scope.row.discrepancy > 0 ? 'text-success' : (scope.row.discrepancy < 0 ? 'text-danger' : 'text-muted')"
              >
                {{ scope.row.discrepancy > 0 ? '+' : '' }}{{ scope.row.discrepancy }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="LÝ DO & GHI CHÚ" min-width="200">
            <template #default="scope">
              <el-tooltip :content="scope.row.reason || 'Không có ghi chú'" placement="top" :disabled="!scope.row.reason">
                <span class="text-truncate d-block small" style="max-width: 180px">
                  {{ scope.row.reason || '--' }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column label="NGƯỜI KIỂM" width="150" align="center">
            <template #default="scope">
              <span class="fw-600 text-main small">{{ scope.row.staff?.fullName || scope.row.staff?.username }}</span>
            </template>
          </el-table-column>

          <el-table-column label="THỜI GIAN" width="160" align="center">
            <template #default="scope">
              <span class="text-muted x-small ls-wide">{{ formatTime(scope.row.createdAt) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="130" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="getStatusClass(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="150" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center" v-if="scope.row.status === 'PENDING'">
                <el-tooltip content="Duyệt" placement="top">
                  <button class="lux-icon-btn success" @click="handleApprove(scope.row)">
                    <i class="bi bi-check-lg"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Từ chối" placement="top">
                  <button class="lux-icon-btn danger" @click="handleReject(scope.row)">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </el-tooltip>
              </div>
              <span v-else class="text-muted x-small ls-wide fw-bold">ĐÃ XỬ LÝ</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="p-4 d-flex justify-content-between align-items-center">
          <span class="text-muted smaller">Hiển thị {{ audits.length }} / {{ totalElements }} bản ghi</span>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalElements"
            layout="prev, pager, next"
            background
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue';
import inventoryService from '../../../services/inventoryService';
import Swal from 'sweetalert2';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';

const loading = ref(false);
const audits = ref([]);
const stats = ref({});
const staffList = ref([]);
const selectedRows = ref([]);
const totalElements = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

const filters = reactive({
  search: '',
  status: 'PENDING',
  staffId: null,
  dateRange: null,
  onlyDiscrepancy: false
});

const fetchAudits = async () => {
  loading.value = true;
  try {
    const [startDate, endDate] = filters.dateRange || [null, null];
    const res = await inventoryService.getAudits({
      page: currentPage.value - 1,
      size: pageSize.value,
      search: filters.search,
      startDate,
      endDate,
      status: filters.status,
      staffId: filters.staffId,
      onlyDiscrepancy: filters.onlyDiscrepancy
    });
    audits.value = res.audits;
    totalElements.value = res.totalElements;
    // Also fetch stats to keep them updated
    const statsRes = await inventoryService.getAuditStats();
    stats.value = statsRes.stats;
  } catch (error) {
    ElMessage.error('Không thể tải dữ liệu kiểm kê');
  } finally {
    loading.value = false;
  }
};

const fetchInitialData = async () => {
  try {
    const staffRes = await inventoryService.getStaffList();
    staffList.value = staffRes;
    await fetchAudits();
  } catch (error) {
    console.error('Error fetching initial data');
  }
};

const handleFilter = () => {
  currentPage.value = 1;
  fetchAudits();
};

const handlePageChange = () => {
  fetchAudits();
};

const handleSelectionChange = (val) => {
  selectedRows.value = val;
};

const formatTime = (time) => {
  return dayjs(time).format('HH:mm DD/MM/YYYY');
};

const getStatusClass = (status) => {
  switch (status) {
    case 'PENDING': return 'warning';
    case 'APPROVED': return 'success';
    case 'REJECTED': return 'danger';
    default: return '';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'PENDING': return 'CHỜ DUYỆT';
    case 'APPROVED': return 'ĐÃ DUYỆT';
    case 'REJECTED': return 'ĐÃ HỦY';
    default: return status;
  }
};

const handleApprove = async (row) => {
  try {
    await inventoryService.approveAudit(row.id);
    ElMessage.success('Đã duyệt phiếu kiểm kê');
    fetchAudits();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
  }
};

const handleReject = async (row) => {
  const { value: reason } = await Swal.fire({
    title: 'Từ chối phê duyệt',
    input: 'text',
    inputLabel: 'Lý do từ chối (tùy chọn)',
    inputPlaceholder: 'Nhập lý do...',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    confirmButtonText: 'TỪ CHỐI',
    cancelButtonText: 'HỦY'
  });

  if (reason !== undefined) {
    try {
      await inventoryService.rejectAudit(row.id, reason);
      ElMessage.success('Đã từ chối phiếu kiểm kê');
      fetchAudits();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  }
};

const handleBulkApprove = async () => {
  if (!selectedRows.value.length) return;
  
  const ids = selectedRows.value.map(r => r.id);
  const { isConfirmed } = await Swal.fire({
    title: `Duyệt ${ids.length} phiếu đã chọn?`,
    text: "Tồn kho sẽ được cập nhật hàng loạt!",
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'XÁC NHẬN DUYỆT',
    confirmButtonColor: '#28a745'
  });

  if (isConfirmed) {
    try {
      await inventoryService.bulkApprove(ids);
      ElMessage.success(`Đã duyệt thành công ${ids.length} phiếu`);
      fetchAudits();
    } catch (error) {
      ElMessage.error('Có lỗi khi duyệt hàng loạt');
    }
  }
};

const handleBulkReject = async () => {
  if (!selectedRows.value.length) return;
  
  const { value: reason } = await Swal.fire({
    title: `Từ chối ${selectedRows.value.length} phiếu?`,
    input: 'text',
    inputLabel: 'Lý do từ chối chung',
    showCancelButton: true,
    confirmButtonColor: '#d33'
  });

  if (reason !== undefined) {
    try {
      await inventoryService.bulkReject(selectedRows.value.map(r => r.id), reason);
      ElMessage.success('Đã từ chối các phiếu đã chọn');
      fetchAudits();
    } catch (error) {
      ElMessage.error('Có lỗi khi từ chối hàng loạt');
    }
  }
};

onMounted(fetchInitialData);
</script>

<style scoped>
.admin-inventory-audit-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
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

.bg-accent-soft { background: rgba(40, 167, 69, 0.1); }
.text-accent { color: #28a745; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.fw-600 { font-weight: 600; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.ls-widest { letter-spacing: 0.15em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.7rem; }

.lux-action-btn {
  border: none !important;
  border-radius: 12px !important;
  padding: 0.8rem 1.5rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  transition: all 0.3s ease !important;
}

.lux-action-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.lux-stat-card-mini {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: 0 4px 15px rgba(0,0,0,0.02);
}

.stat-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 1rem;
}

.stat-icon.warning { background: #fff8eb; color: #ffab00; }
.stat-icon.danger { background: #fff0f0; color: #de350b; }
.stat-icon.success { background: #e6fffa; color: #00875a; }
.stat-icon.info { background: #f0f4ff; color: #0052cc; }

.lux-data-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.05);
}

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important;
  color: #1a1a1a !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  font-size: 0.7rem !important;
  letter-spacing: 0.05em !important;
  padding: 1.25rem 0 !important;
}

.product-img-wrap-lux.mini {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f1f3f5;
  overflow: hidden;
}

.product-img-wrap-lux img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lux-status-badge {
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.025em;
  white-space: nowrap;
}

.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.warning { background: rgba(255, 193, 7, 0.1); color: #ffc107; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.lux-icon-btn.success { background: #f0fff4; color: #28a745; }
.lux-icon-btn.danger { background: #fff5f5; color: #dc3545; }
.lux-icon-btn:hover { transform: scale(1.1); }

/* Fix checkbox and other mini components */
:deep(.el-checkbox__label) {
  font-size: 0.75rem !important;
  font-weight: 600 !important;
  color: #666 !important;
}
</style>
