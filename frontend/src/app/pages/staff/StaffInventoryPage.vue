<template>
  <div class="inventory-page">
    <div class="page-header">
      <h1>Quản Lý Kho Hàng</h1>
      <p class="subtitle">Theo dõi tồn kho, nhập/xuất hàng, và kiểm kê sản phẩm</p>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button 
        :class="['tab', { active: activeTab === 'inventory' }]"
        @click="activeTab = 'inventory'"
      >
        Tồn Kho
      </button>
      <button 
        :class="['tab', { active: activeTab === 'audits' }]"
        @click="activeTab = 'audits'"
      >
        Kiểm Kê
      </button>
      <button 
        :class="['tab', { active: activeTab === 'sold' }]"
        @click="activeTab = 'sold'"
      >
        Sản Phẩm Đã Bán
      </button>
    </div>

    <!-- Inventory Tab -->
    <div v-if="activeTab === 'inventory'" class="tab-content">
      <div class="actions-bar">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Tìm kiếm sản phẩm..." 
          class="search-input"
        />
        <select v-model="stockFilter" class="filter-select">
          <option value="ALL">Tất cả</option>
          <option value="IN_STOCK">Còn hàng</option>
          <option value="LOW_STOCK">Sắp hết</option>
          <option value="OUT_OF_STOCK">Hết hàng</option>
        </select>
        <button @click="exportInventoryExcel" class="btn btn-primary">
          <i class="bi bi-file-earmark-excel"></i> Xuất Excel Tồn Kho
        </button>
        <button @click="exportAuditTemplate" class="btn btn-success" :disabled="selectedIds.length === 0">
          <i class="bi bi-file-earmark-arrow-down"></i> Mẫu Kiểm Kê ({{ selectedIds.length }})
        </button>
      </div>

      <div v-if="loading" class="loading">Đang tải...</div>
      
      <table v-else class="inventory-table">
        <thead>
          <tr>
            <th>
              <input 
                type="checkbox" 
                :checked="isAllSelected" 
                @change="toggleSelectAll"
                title="Chọn tất cả"
              />
            </th>
            <th>Ảnh</th>
            <th>SKU</th>
            <th>Sản Phẩm</th>
            <th>Biến Thể</th>
            <th>Tồn Kho</th>
            <th>Trạng Thái</th>
            <th>Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredInventory" :key="item.id">
            <td>
              <input 
                type="checkbox" 
                :checked="selectedIds.includes(item.id)" 
                @change="toggleSelectItem(item.id)"
              />
            </td>
            <td>
              <img 
                :src="item.product?.imageUrl || '/placeholder-product.png'" 
                :alt="item.product?.name || 'Product'"
                class="product-image"
                @error="(e) => e.target.src = '/placeholder-product.png'"
              />
            </td>
            <td><code>{{ item.sku }}</code></td>
            <td>{{ item.product?.name || 'N/A' }}</td>
            <td>
              <span v-if="item.size">{{ item.size }}</span>
              <span v-if="item.color"> / {{ item.color }}</span>
              <span v-if="item.material"> / {{ item.material }}</span>
            </td>
            <td class="stock-qty">{{ item.stockQuantity }}</td>
            <td>
              <span :class="['badge', stockStatusClass(item.stockStatus)]">
                {{ stockStatusLabel(item.stockStatus) }}
              </span>
            </td>
            <td>
              <button @click="selectVariantForAudit(item)" class="btn-sm btn-info">Kiểm</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Audits Tab -->
    <div v-if="activeTab === 'audits'" class="tab-content">
      <div class="audits-header d-flex justify-content-between align-items-center mb-3">
        <h2>Lịch Sử Kiểm Kê</h2>
        <div class="audit-filters d-flex gap-2">
            <input v-model="auditSearch" placeholder="Tìm sản phẩm/SKU..." class="form-control" style="width: 200px;" @input="handleAuditSearch" />
            <input type="date" v-model="auditDate" class="form-control" style="width: 150px;" @change="fetchAudits" title="Ngày kiểm kê" />
        </div>
        <div class="audits-actions d-flex align-items-center gap-2">
          <input 
            type="file" 
            ref="fileInput" 
            style="display: none" 
            accept=".xlsx"
            @change="handleFileUpload"
          />
          <button v-if="selectedDraftIds.length === 0" @click="$refs.fileInput.click()" class="btn btn-primary" :disabled="importing">
            <i class="bi bi-file-earmark-arrow-up"></i> 
            {{ importing ? 'Đang xử lý...' : 'Nhập File Kiểm Kê' }}
          </button>
          
          <!-- Bulk Actions for Drafts -->
          <div v-if="selectedDraftIds.length > 0" class="d-flex align-items-center gap-2">
            <button @click="submitSelectedAudits" class="btn btn-success">
              <i class="bi bi-check-circle"></i> Gửi Báo Cáo ({{ selectedDraftIds.length }})
            </button>
            <button @click="deleteSelectedAudits" class="btn btn-danger">
              <i class="bi bi-trash"></i> Xóa ({{ selectedDraftIds.length }})
            </button>
          </div>
        </div>
      </div>
      <div v-if="loadingAudits" class="loading">Đang tải...</div>
      <table v-else class="audits-table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" :checked="isAllDraftsSelected" @change="toggleSelectAllDrafts" :disabled="!hasDrafts" />
            </th>
            <th>Ngày</th>
            <th>Sản Phẩm</th>
            <th>Hệ Thống</th>
            <th>Thực Tế</th>
            <th>Chênh Lệch</th>
            <th>Trạng Thái</th>
            <th>Lý Do</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="audit in audits" :key="audit.id" :class="{'table-active': selectedDraftIds.includes(audit.id)}">
            <td>
              <input 
                type="checkbox" 
                :checked="selectedDraftIds.includes(audit.id)" 
                :disabled="audit.status !== 'DRAFT'"
                @change="toggleSelectDraft(audit.id)" 
              />
            </td>
            <td>{{ formatDate(audit.createdAt) }}</td>
            <td>{{ audit.product?.name }} - {{ audit.variant?.sku }}</td>
            <td>{{ audit.systemQuantity }}</td>
            <td>{{ audit.actualQuantity }}</td>
            <td :class="audit.discrepancy < 0 ? 'text-danger' : 'text-success'">
              {{ audit.discrepancy > 0 ? '+' : '' }}{{ audit.discrepancy }}
            </td>
            <td>
              <span :class="['badge', auditStatusClass(audit.status)]">
                {{ auditStatusLabel(audit.status) }}
              </span>
            </td>
            <td>{{ audit.reason || 'N/A' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Sold Products Tab -->
    <div v-if="activeTab === 'sold'" class="tab-content">
      <div class="actions-bar" style="display: flex; gap: 10px; align-items: flex-end; margin-bottom: 20px;">
        <div style="flex: 1;">
          <label class="form-label" style="font-size: 12px; font-weight: 600; display: block; margin-bottom: 5px;">Thời gian</label>
          <select class="filter-select" v-model="timeRange" @change="handleTimeRangeChange" style="width: 100%;">
            <option value="TODAY">Hôm nay</option>
            <option value="THIS_WEEK">Tuần này</option>
            <option value="THIS_MONTH">Tháng này</option>
            <option value="LAST_MONTH">Tháng trước</option>
            <option value="THIS_YEAR">Năm nay</option>
            <option value="CUSTOM_MONTH">Chọn tháng</option>
            <option value="CUSTOM_DATE">Tùy chỉnh ngày</option>
          </select>
        </div>

        <div v-if="timeRange === 'CUSTOM_MONTH'" style="flex: 1;">
          <label class="form-label" style="font-size: 12px; font-weight: 600; display: block; margin-bottom: 5px;">Tháng / Năm</label>
          <input type="month" class="search-input" v-model="selectedMonth" @change="fetchSoldVariants" style="width: 100%;" />
        </div>

        <div v-else-if="timeRange === 'CUSTOM_DATE'" style="flex: 2; display: flex; gap: 10px;">
          <div style="flex: 1;">
            <label class="form-label" style="font-size: 12px; font-weight: 600; display: block; margin-bottom: 5px;">Từ ngày</label>
            <input type="date" class="search-input" v-model="customStartDate" @change="fetchSoldVariants" style="width: 100%;" />
          </div>
          <div style="flex: 1;">
            <label class="form-label" style="font-size: 12px; font-weight: 600; display: block; margin-bottom: 5px;">Đến ngày</label>
            <input type="date" class="search-input" v-model="customEndDate" @change="fetchSoldVariants" style="width: 100%;" />
          </div>
        </div>
        
        <div v-else style="flex: 1;"></div>

        <button @click="exportSoldVariants" class="btn btn-primary" :disabled="loadingSold || soldVariants.length === 0">
          <i class="bi bi-file-earmark-excel"></i> Xuất Excel
        </button>
      </div>

      <div v-if="loadingSold" class="loading">Đang tải...</div>
      
      <table v-else class="inventory-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Sản Phẩm</th>
            <th>SKU</th>
            <th>Phân Loại</th>
            <th class="text-center">SL Đã Bán</th>
            <th>Ngày Bán Gần Nhất</th>
            <th>Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in soldVariants" :key="item.variantId">
            <td>{{ index + 1 }}</td>
            <td class="fw-bold">{{ item.productName }}</td>
            <td><code>{{ item.sku }}</code></td>
            <td>
              <span v-if="item.size">{{ item.size }}</span>
              <span v-if="item.color"> / {{ item.color }}</span>
            </td>
            <td class="text-center fw-bold text-success">{{ item.totalQuantitySold }}</td>
            <td>{{ formatDateTime(item.lastSoldAt) }}</td>
            <td>
              <button @click="openSoldDetails(item)" class="btn-sm btn-info">Chi Tiết</button>
            </td>
          </tr>
          <tr v-if="soldVariants.length === 0">
            <td colspan="7" class="text-center text-muted" style="padding: 20px;">Không có sản phẩm nào bán ra trong khoảng thời gian này.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Sold Details Modal -->
    <div v-if="showSoldDetailsModal" class="modal-overlay" @click.self="closeSoldDetailsModal">
      <div class="modal-content" style="width: 600px;">
        <div class="modal-header">
          <h3>Chi Tiết Đơn Hàng Đã Bán</h3>
          <button @click="closeSoldDetailsModal" class="close-btn">&times;</button>
        </div>
        
        <div class="modal-body">
          <div class="selected-product" v-if="selectedSoldVariant">
            <div>
              <strong>{{ selectedSoldVariant.productName }}</strong>
              <div class="product-attrs">
                <span class="attr">{{ selectedSoldVariant.sku }}</span>
                <span v-if="selectedSoldVariant.size" class="attr">{{ selectedSoldVariant.size }}</span>
                <span v-if="selectedSoldVariant.color" class="attr">{{ selectedSoldVariant.color }}</span>
                <span class="attr bg-success text-white" style="color: white !important;">Tổng: {{ selectedSoldVariant.totalQuantitySold }}</span>
              </div>
            </div>
          </div>
          
          <table class="inventory-table" v-if="selectedSoldVariant">
            <thead>
              <tr>
                <th>Mã Đơn</th>
                <th>Ngày Bán</th>
                <th class="text-center">Số Lượng</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in selectedSoldVariant.orders" :key="order.orderId">
                <td><span class="badge badge-primary" style="background-color: #0d6efd; color: white;">{{ order.orderNumber }}</span></td>
                <td>{{ formatDateTime(order.createdAt) }}</td>
                <td class="text-center fw-bold">{{ order.quantity }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="modal-actions" style="padding: 15px;">
          <button type="button" @click="closeSoldDetailsModal" class="btn btn-cancel">Đóng</button>
        </div>
      </div>
    </div>
    <div v-if="showAuditModal" class="modal-overlay" @click.self="closeAuditModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Kiểm Kê Sản Phẩm</h3>
          <button @click="closeAuditModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="handleAudit" class="modal-body">
          <!-- Product Info -->
          <div v-if="selectedAuditItem" class="selected-product">
            <img :src="selectedAuditItem.product?.imageUrl || '/placeholder.png'" class="product-thumb" />
            <div>
              <strong>{{ selectedAuditItem.product?.name }}</strong>
              <div class="product-attrs">
                <span class="attr">{{ selectedAuditItem.sku }}</span>
                <span v-if="selectedAuditItem.size" class="attr">{{ selectedAuditItem.size }}</span>
                <span v-if="selectedAuditItem.color" class="attr">{{ selectedAuditItem.color }}</span>
              </div>
            </div>
          </div>
          
          <div class="audit-row">
            <div class="form-field">
              <label>Số Lượng Hệ Thống</label>
              <input v-model.number="auditForm.systemQuantity" type="number" disabled />
            </div>
            <div class="form-field">
              <label>Số Lượng Thực Tế *</label>
              <input v-model.number="auditForm.actualQuantity" type="number" min="0" required />
            </div>
          </div>
          
          <div v-if="auditForm.actualQuantity !== null && auditForm.systemQuantity !== null" 
               :class="['audit-result', discrepancy === 0 ? 'match' : discrepancy < 0 ? 'shortage' : 'excess']">
            <strong>Chênh lệch: {{ discrepancy > 0 ? '+' : '' }}{{ discrepancy }}</strong>
            <span>{{ discrepancy === 0 ? 'Khớp' : discrepancy < 0 ? 'Thiếu hàng' : 'Dư hàng' }}</span>
          </div>
          
          <div class="form-field">
            <label>Lý Do {{ discrepancy !== 0 ? '(Bắt buộc)' : '' }}</label>
            <textarea v-model="auditForm.reason" rows="3" :required="discrepancy !== 0" 
              placeholder="Ghi chú..."></textarea>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeAuditModal" class="btn btn-cancel">Hủy</button>
            <button type="submit" class="btn btn-info">Gửi Kiểm Kê</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import inventoryService from '@/services/inventoryService';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

const activeTab = ref('inventory');
const loading = ref(false);
const loadingAudits = ref(false);
const loadingSold = ref(false);
const importing = ref(false);
const fileInput = ref(null);

const searchQuery = ref('');
const stockFilter = ref('ALL');
const selectedIds = ref([]);

const inventory = ref([]);
const audits = ref([]);
const soldVariants = ref([]);
const selectedDraftIds = ref([]);

// Sold Variants state
const timeRange = ref('TODAY');
const selectedMonth = ref(new Date().toISOString().slice(0, 7));
const customStartDate = ref('');
const customEndDate = ref('');
const showSoldDetailsModal = ref(false);
const selectedSoldVariant = ref(null);

// Audit Filters
const auditSearch = ref('');
const auditDate = ref('');
let auditSearchTimeout = null;

const handleAuditSearch = () => {
  if (auditSearchTimeout) clearTimeout(auditSearchTimeout);
  auditSearchTimeout = setTimeout(() => {
    fetchAudits();
  }, 500);
};

const showAuditModal = ref(false);

const auditForm = ref({
  variantId: '',
  systemQuantity: null,
  actualQuantity: null,
  reason: ''
});

// Selected items for modals
const selectedAuditItem = ref(null);

const filteredInventory = computed(() => {
  let results = inventory.value;

  // Filter by stock status
  if (stockFilter.value !== 'ALL') {
    results = results.filter(item => item.stockStatus === stockFilter.value);
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    results = results.filter(item =>
      item.sku?.toLowerCase().includes(query) ||
      item.product?.name?.toLowerCase().includes(query) ||
      item.name?.toLowerCase().includes(query)
    );
  }

  return results;
});

const isAllSelected = computed(() => {
  return filteredInventory.value.length > 0 && 
         filteredInventory.value.every(item => selectedIds.value.includes(item.id));
});

const toggleSelectAll = (event) => {
  const checked = event.target.checked;
  if (checked) {
    const currentFilteredIds = filteredInventory.value.map(item => item.id);
    const newSelectedIds = new Set([...selectedIds.value, ...currentFilteredIds]);
    selectedIds.value = Array.from(newSelectedIds);
  } else {
    const currentFilteredIds = filteredInventory.value.map(item => item.id);
    selectedIds.value = selectedIds.value.filter(id => !currentFilteredIds.includes(id));
  }
};

const toggleSelectItem = (id) => {
  const index = selectedIds.value.indexOf(id);
  if (index === -1) {
    selectedIds.value.push(id);
  } else {
    selectedIds.value.splice(index, 1);
  }
};

const discrepancy = computed(() => {
  if (auditForm.value.actualQuantity === null || auditForm.value.systemQuantity === null) {
    return 0;
  }
  return auditForm.value.actualQuantity - auditForm.value.systemQuantity;
});



// Fetch Data
const fetchInventory = async () => {
  loading.value = true;
  try {
    const response = await inventoryService.getInventory();
    if (response.success) {
      inventory.value = response.inventory;
    } else {
      console.error('API returned success=false:', response);
      alert('❌ ' + (response.message || 'Không thể tải danh sách tồn kho!'));
    }
  } catch (error) {
    console.error('Error fetching inventory:', error);
    
    // Better error handling
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        alert('❌ Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn! Vui lòng đăng nhập lại.');
        // Optionally redirect to login
        window.location.href = '/login';
      } else if (status === 403) {
        alert('❌ Bạn không có quyền truy cập tính năng này! (Cần quyền STAFF hoặc ADMIN)');
      } else {
        alert('❌ ' + (errorData?.message || 'Không thể tải danh sách tồn kho!'));
      }
    } else if (error.request) {
      alert('❌ Không thể kết nối đến server! Vui lòng kiểm tra backend có đang chạy không.');
    } else {
      alert('❌ Lỗi: ' + error.message);
    }
  } finally {
    loading.value = false;
  }
};

const fetchAudits = async () => {
  loadingAudits.value = true;
  try {
    const params = {
      search: auditSearch.value,
      startDate: auditDate.value || null,
      endDate: auditDate.value || null
    };
    const response = await inventoryService.getAudits(params);
    if (response.success) {
      audits.value = response.audits;
      selectedDraftIds.value = []; // Reset selection on refresh
    }
  } catch (error) {
    console.error('Error fetching audits:', error);
  } finally {
    loadingAudits.value = false;
  }
};

const fetchSoldVariants = async () => {
  loadingSold.value = true;
  try {
    const params = getDatesByTimeRange();
    const response = await inventoryService.getSoldVariants(params);
    soldVariants.value = response;
  } catch (error) {
    console.error('Error fetching sold variants:', error);
  } finally {
    loadingSold.value = false;
  }
};

const handleTimeRangeChange = () => {
  if (timeRange.value !== 'CUSTOM_MONTH' && timeRange.value !== 'CUSTOM_DATE') {
    fetchSoldVariants();
  }
};

const getDatesByTimeRange = () => {
  const now = new Date();
  let startDate = '';
  let endDate = '';
  
  const formatDateToLocalDateTime = (dateObj) => {
    const tzOffset = dateObj.getTimezoneOffset() * 60000;
    return new Date(dateObj.getTime() - tzOffset).toISOString().slice(0, 16);
  };

  if (timeRange.value === 'TODAY') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const lastDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    startDate = formatDateToLocalDateTime(firstDay);
    endDate = formatDateToLocalDateTime(lastDay);
  } else if (timeRange.value === 'THIS_WEEK') {
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const firstDay = new Date(now.getFullYear(), now.getMonth(), diff, 0, 0, 0);
    const lastDay = new Date(now.getFullYear(), now.getMonth(), diff + 6, 23, 59, 59);
    startDate = formatDateToLocalDateTime(firstDay);
    endDate = formatDateToLocalDateTime(lastDay);
  } else if (timeRange.value === 'THIS_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    startDate = formatDateToLocalDateTime(firstDay);
    endDate = formatDateToLocalDateTime(lastDay);
  } else if (timeRange.value === 'LAST_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
    const lastDay = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    startDate = formatDateToLocalDateTime(firstDay);
    endDate = formatDateToLocalDateTime(lastDay);
  } else if (timeRange.value === 'THIS_YEAR') {
    const firstDay = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
    const lastDay = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    startDate = formatDateToLocalDateTime(firstDay);
    endDate = formatDateToLocalDateTime(lastDay);
  } else if (timeRange.value === 'CUSTOM_MONTH') {
    if (selectedMonth.value) {
      const [year, month] = selectedMonth.value.split('-');
      const firstDay = new Date(year, parseInt(month) - 1, 1, 0, 0, 0);
      const lastDay = new Date(year, parseInt(month), 0, 23, 59, 59);
      startDate = formatDateToLocalDateTime(firstDay);
      endDate = formatDateToLocalDateTime(lastDay);
    }
  } else if (timeRange.value === 'CUSTOM_DATE') {
    if (customStartDate.value) {
      const parts = customStartDate.value.split('-');
      const start = new Date(parts[0], parts[1]-1, parts[2], 0, 0, 0);
      startDate = formatDateToLocalDateTime(start);
    }
    if (customEndDate.value) {
      const parts = customEndDate.value.split('-');
      const end = new Date(parts[0], parts[1]-1, parts[2], 23, 59, 59);
      endDate = formatDateToLocalDateTime(end);
    }
  }
  
  return { startDate, endDate };
};

const hasDrafts = computed(() => {
  return audits.value.some(a => a.status === 'DRAFT');
});

const isAllDraftsSelected = computed(() => {
  const drafts = audits.value.filter(a => a.status === 'DRAFT');
  return drafts.length > 0 && drafts.every(a => selectedDraftIds.value.includes(a.id));
});

const toggleSelectAllDrafts = (event) => {
  if (event.target.checked) {
    const drafts = audits.value.filter(a => a.status === 'DRAFT');
    selectedDraftIds.value = drafts.map(a => a.id);
  } else {
    selectedDraftIds.value = [];
  }
};

const toggleSelectDraft = (id) => {
  const index = selectedDraftIds.value.indexOf(id);
  if (index === -1) {
    selectedDraftIds.value.push(id);
  } else {
    selectedDraftIds.value.splice(index, 1);
  }
};

const submitSelectedAudits = async () => {
  if (!confirm(`Bạn có chắc chắn muốn gửi ${selectedDraftIds.value.length} phiếu kiểm kê này để duyệt?`)) return;
  
  try {
    const response = await inventoryService.submitDraftAudits(selectedDraftIds.value);
    if (response.success) {
      alert(response.message);
      fetchAudits();
    }
  } catch (error) {
    console.error('Error submitting drafts:', error);
    alert('Có lỗi xảy ra khi gửi phiếu kiểm kê!');
  }
};

const deleteSelectedAudits = async () => {
  if (!confirm(`⚠️ Bạn có chắc chắn muốn XÓA ${selectedDraftIds.value.length} phiếu kiểm kê nháp này? Hành động này không thể hoàn tác!`)) return;
  
  try {
    const response = await inventoryService.deleteDraftAudits(selectedDraftIds.value);
    if (response.success) {
      alert(response.message);
      fetchAudits();
    }
  } catch (error) {
    console.error('Error deleting drafts:', error);
    alert('Có lỗi xảy ra khi xóa phiếu kiểm kê!');
  }
};



// Import/Export/Audit


const handleAudit = async () => {
  try {
    const response = await inventoryService.submitAudit({
      variantId: auditForm.value.variantId,
      actualQuantity: auditForm.value.actualQuantity,
      reason: auditForm.value.reason
    });
    if (response.success) {
      alert(response.message);
      closeAuditModal();
      fetchAudits();
    }
  } catch (error) {
    console.error('Error submitting audit:', error);
    alert('Gửi kiểm kê thất bại!');
  }
};

const exportAuditTemplate = async () => {
  if (selectedIds.value.length === 0) return;

  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sunny System';
    workbook.lastModifiedBy = 'Sunny System';
    workbook.created = new Date();
    workbook.modified = new Date();

    const worksheet = workbook.addWorksheet('Mẫu Kiểm Kê');
    const now = new Date();
    const exportTime = now.toLocaleString('vi-VN');

    // ---- TIÊU ĐỀ LỚN ----
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = '📋 MẪU PHIẾU KIỂM KÊ KHO SUNNY';
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00796B' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 36;

    // ---- THÔNG TIN HƯỚNG DẪN ----
    worksheet.mergeCells('A2:F2');
    const subCell = worksheet.getCell('A2');
    subCell.value = `Thời gian xuất: ${exportTime} | Hướng dẫn: Chỉ điền vào cột "Số Lượng Thực Tế" và "Ghi Chú". Không sửa "SKU".`;
    subCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF004D40' } };
    subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0F2F1' } };
    subCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(2).height = 22;

    worksheet.addRow([]);

    // ---- HEADER BẢNG ----
    const headerRow = worksheet.addRow([
      'SKU', 'Tên Sản Phẩm', 'Biến Thể', 'Số Lượng Hệ Thống', 'Số Lượng Thực Tế', 'Ghi Chú'
    ]);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Arial', size: 11 };
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00796B' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    // ---- CỘT WIDTH ----
    worksheet.columns = [
      { key: 'sku', width: 20 },
      { key: 'name', width: 40 },
      { key: 'variant', width: 20 },
      { key: 'sysQty', width: 20 },
      { key: 'actualQty', width: 25 }, // Cột này rộng để dễ nhập
      { key: 'note', width: 35 } // Rộng để nhập ghi chú
    ];

    // ---- DATA ROWS ----
    const selectedVariants = inventory.value.filter(item => selectedIds.value.includes(item.id));
    
    selectedVariants.forEach((item, index) => {
      let variantName = '';
      if (item.size) variantName += item.size + ' ';
      if (item.color) variantName += item.color;

      const row = worksheet.addRow([
        item.sku || '',
        item.product?.name || item.name || 'N/A',
        variantName.trim(),
        item.stockQuantity || 0,
        '', // Để trống cho nhân viên nhập
        ''  // Để trống cho ghi chú
      ]);

      row.height = 24;
      const isEven = index % 2 === 0;

      row.eachCell((cell, colNumber) => {
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        cell.alignment = { vertical: 'middle', horizontal: (colNumber === 1 || colNumber >= 4) ? 'center' : 'left' };
        if (colNumber === 5 || colNumber === 6) {
          // Highlight cột cần nhập
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF9C4' } }; 
        } else if (isEven) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FBE7' } };
        }
      });

      // Khoá/Mờ các cột không nên sửa
      row.getCell(4).font = { color: { argb: 'FF757575' } }; 
    });

    // ---- FOOTER ----
    worksheet.addRow([]);
    const footerRow = worksheet.addRow([`Tài liệu mẫu kiểm kê - Vui lòng nhập thông tin vào cột màu vàng`]);
    worksheet.mergeCells(`A${footerRow.number}:F${footerRow.number}`);
    footerRow.getCell(1).font = { italic: true, color: { argb: 'FF90A4AE' }, size: 9 };
    footerRow.getCell(1).alignment = { horizontal: 'center' };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `KiemKe_Sunny_${now.toISOString().slice(0, 10)}.xlsx`);
    
    alert('✅ Đã xuất file mẫu kiểm kê (Excel). Vui lòng điền số lượng thực tế vào các cột màu vàng và nhập lại hệ thống.');
  } catch (error) {
    console.error('Error exporting template:', error);
    alert('❌ Có lỗi xảy ra khi xuất file Excel mẫu kiểm kê!');
  }
};

// ==========================================
// XUẤT EXCEL TỒN KHO - ExcelJS (Frontend)
// ==========================================
const exportInventoryExcel = async () => {
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sunny System';
    workbook.lastModifiedBy = 'Sunny System';
    workbook.created = new Date();
    workbook.modified = new Date();

    const worksheet = workbook.addWorksheet('Báo Cáo Tồn Kho');
    const now = new Date();
    const exportTime = now.toLocaleString('vi-VN');

    // ---- TIÊU ĐỀ LỚN ----
    worksheet.mergeCells('A1:H1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = '📦 BÁO CÁO TỒN KHO HỆ THỐNG SUNNY';
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1565C0' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 36;

    // ---- THÔNG TIN XUẤT ----
    worksheet.mergeCells('A2:H2');
    const subCell = worksheet.getCell('A2');
    subCell.value = `Thời gian xuất: ${exportTime}   |   Tổng sản phẩm: ${filteredInventory.value.length} biến thể`;
    subCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF546E7A' } };
    subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3F2FD' } };
    subCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(2).height = 22;

    worksheet.addRow([]);

    // ---- BẢNG THỐNG KÊ NHANH ----
    const totalIn = filteredInventory.value.filter(i => i.stockStatus === 'IN_STOCK').length;
    const totalLow = filteredInventory.value.filter(i => i.stockStatus === 'LOW_STOCK').length;
    const totalOut = filteredInventory.value.filter(i => i.stockStatus === 'OUT_OF_STOCK').length;
    const totalQty = filteredInventory.value.reduce((sum, i) => sum + (i.stockQuantity || 0), 0);

    worksheet.mergeCells('A4:B4');
    worksheet.getCell('A4').value = 'THỐNG KÊ NHANH';
    worksheet.getCell('A4').font = { bold: true, size: 11, color: { argb: 'FF1565C0' } };
    worksheet.getCell('A4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBBDEFB' } };

    const statsRow = worksheet.addRow(['Còn hàng', 'Sắp hết', 'Hết hàng', 'Tổng tồn kho']);
    statsRow.font = { bold: true };
    statsRow.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      cell.alignment = { horizontal: 'center' };
    });

    const statsDataRow = worksheet.addRow([totalIn, totalLow, totalOut, totalQty]);
    statsDataRow.getCell(1).font = { bold: true, color: { argb: 'FF2E7D32' } };
    statsDataRow.getCell(2).font = { bold: true, color: { argb: 'FFE65100' } };
    statsDataRow.getCell(3).font = { bold: true, color: { argb: 'FFC62828' } };
    statsDataRow.getCell(4).font = { bold: true, color: { argb: 'FF1565C0' } };
    statsDataRow.eachCell((cell) => {
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      cell.alignment = { horizontal: 'center' };
    });

    worksheet.addRow([]);
    worksheet.addRow([]);

    // ---- TIÊU ĐỀ BẢNG CHÍNH ----
    worksheet.mergeCells('A8:H8');
    const tableTitleCell = worksheet.getCell('A8');
    tableTitleCell.value = 'CHI TIẾT DANH SÁCH TỒN KHO';
    tableTitleCell.font = { bold: true, size: 12, color: { argb: 'FF1565C0' } };
    tableTitleCell.alignment = { horizontal: 'left' };

    // ---- HEADER BẢNG ----
    const headerRow = worksheet.addRow([
      'STT', 'SKU', 'Tên Sản Phẩm', 'Kích Thước', 'Màu Sắc', 'Tồn Kho', 'Trạng Thái'
    ]);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Arial', size: 11 };
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1565C0' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    // ---- CỘT WIDTH ----
    worksheet.columns = [
      { key: 'stt', width: 6 },
      { key: 'sku', width: 18 },
      { key: 'name', width: 35 },
      { key: 'size', width: 14 },
      { key: 'color', width: 14 },
      { key: 'qty', width: 12 },
      { key: 'status', width: 16 }
    ];

    // ---- DATA ROWS ----
    filteredInventory.value.forEach((item, index) => {
      const statusLabel = stockStatusLabel(item.stockStatus);
      const row = worksheet.addRow([
        index + 1,
        item.sku || '',
        item.product?.name || item.name || 'N/A',
        item.size || '',
        item.color || '',
        item.stockQuantity || 0,
        statusLabel
      ]);

      row.height = 22;
      const isEven = index % 2 === 0;

      row.eachCell((cell, colNumber) => {
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        cell.alignment = { vertical: 'middle', horizontal: colNumber <= 2 || colNumber >= 6 ? 'center' : 'left' };
        if (isEven) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FBFF' } };
        }
      });

      // Màu trạng thái
      const statusCell = row.getCell(7);
      if (item.stockStatus === 'IN_STOCK') {
        statusCell.font = { bold: true, color: { argb: 'FF2E7D32' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };
      } else if (item.stockStatus === 'LOW_STOCK') {
        statusCell.font = { bold: true, color: { argb: 'FFE65100' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3E0' } };
      } else if (item.stockStatus === 'OUT_OF_STOCK') {
        statusCell.font = { bold: true, color: { argb: 'FFC62828' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEBEE' } };
      }

      // Màu số tồn kho
      const qtyCell = row.getCell(6);
      if (item.stockStatus === 'OUT_OF_STOCK') {
        qtyCell.font = { bold: true, color: { argb: 'FFC62828' } };
      } else if (item.stockStatus === 'LOW_STOCK') {
        qtyCell.font = { bold: true, color: { argb: 'FFE65100' } };
      } else {
        qtyCell.font = { bold: true, color: { argb: 'FF1565C0' } };
      }
    });

    // ---- FOOTER ----
    worksheet.addRow([]);
    const footerRow = worksheet.addRow([`Tài liệu được tạo bởi Hệ thống Sunny • ${exportTime}`]);
    worksheet.mergeCells(`A${footerRow.number}:H${footerRow.number}`);
    footerRow.getCell(1).font = { italic: true, color: { argb: 'FF90A4AE' }, size: 9 };
    footerRow.getCell(1).alignment = { horizontal: 'center' };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `TonKho_Sunny_${now.toISOString().slice(0, 10)}.xlsx`);
  } catch (error) {
    console.error('Error exporting inventory excel:', error);
    alert('❌ Có lỗi xảy ra khi xuất file Excel!');
  }
};

// ==========================================
// XUẤT EXCEL SẢN PHẨM ĐÃ BÁN - ExcelJS (Frontend)
// ==========================================
const exportSoldVariants = async () => {
  if (soldVariants.value.length === 0) return;
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sunny System';
    workbook.created = new Date();
    workbook.modified = new Date();

    const worksheet = workbook.addWorksheet('Sản Phẩm Đã Bán');
    const now = new Date();
    const exportTime = now.toLocaleString('vi-VN');

    // ---- Lấy tên khoảng thời gian ----
    const timeRangeLabel = {
      TODAY: 'Hôm nay',
      THIS_WEEK: 'Tuần này',
      THIS_MONTH: 'Tháng này',
      LAST_MONTH: 'Tháng trước',
      THIS_YEAR: 'Năm nay',
      CUSTOM_MONTH: `Tháng ${selectedMonth.value}`,
      CUSTOM_DATE: `${customStartDate.value} → ${customEndDate.value}`
    }[timeRange.value] || '';

    // ---- TIÊU ĐỀ LỚN ----
    worksheet.mergeCells('A1:G1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = '🛍️ BÁO CÁO SẢN PHẨM ĐÃ BÁN - SUNNY';
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E20' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 36;

    // ---- THÔNG TIN ----
    worksheet.mergeCells('A2:G2');
    const subCell = worksheet.getCell('A2');
    subCell.value = `Kỳ báo cáo: ${timeRangeLabel}   |   Thời gian xuất: ${exportTime}   |   Tổng: ${soldVariants.value.length} biến thể`;
    subCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF1B5E20' } };
    subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };
    subCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(2).height = 22;

    worksheet.addRow([]);

    // ---- BẢNG THỐNG KÊ ----
    const totalSold = soldVariants.value.reduce((sum, i) => sum + (i.totalQuantitySold || 0), 0);

    worksheet.mergeCells('A4:B4');
    worksheet.getCell('A4').value = 'THỐNG KÊ';
    worksheet.getCell('A4').font = { bold: true, size: 11, color: { argb: 'FF1B5E20' } };
    worksheet.getCell('A4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC8E6C9' } };

    const statHeader = worksheet.addRow(['Tổng Biến Thể Đã Bán', 'Tổng Số Lượng']);
    statHeader.font = { bold: true };
    statHeader.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      cell.alignment = { horizontal: 'center' };
    });
    const statData = worksheet.addRow([soldVariants.value.length, totalSold]);
    statData.eachCell((cell) => {
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      cell.alignment = { horizontal: 'center' };
      cell.font = { bold: true, color: { argb: 'FF1B5E20' } };
    });

    worksheet.addRow([]);
    worksheet.addRow([]);

    // ---- TIÊU ĐỀ BẢNG ----
    worksheet.mergeCells('A8:G8');
    const tableTitleCell = worksheet.getCell('A8');
    tableTitleCell.value = 'CHI TIẾT SẢN PHẨM ĐÃ BÁN';
    tableTitleCell.font = { bold: true, size: 12, color: { argb: 'FF1B5E20' } };

    // ---- HEADER ----
    const headerRow = worksheet.addRow([
      'STT', 'Tên Sản Phẩm', 'SKU', 'Kích Thước', 'Màu Sắc', 'SL Đã Bán', 'Ngày Bán Gần Nhất'
    ]);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Arial', size: 11 };
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E20' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    // ---- COLUMNS ----
    worksheet.columns = [
      { key: 'stt', width: 6 },
      { key: 'name', width: 38 },
      { key: 'sku', width: 18 },
      { key: 'size', width: 14 },
      { key: 'color', width: 14 },
      { key: 'qty', width: 14 },
      { key: 'lastSold', width: 24 }
    ];

    // ---- DATA ----
    soldVariants.value.forEach((item, index) => {
      const row = worksheet.addRow([
        index + 1,
        item.productName || 'N/A',
        item.sku || '',
        item.size || '',
        item.color || '',
        item.totalQuantitySold || 0,
        formatDateTime(item.lastSoldAt)
      ]);

      row.height = 22;
      const isEven = index % 2 === 0;

      row.eachCell((cell, colNumber) => {
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        cell.alignment = { vertical: 'middle', horizontal: colNumber === 2 ? 'left' : 'center' };
        if (isEven) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1FBF1' } };
        }
      });

      // Màu số lượng
      const qtyCell = row.getCell(6);
      qtyCell.font = { bold: true, color: { argb: 'FF1B5E20' } };
    });

    // ---- FOOTER ----
    worksheet.addRow([]);
    const footerRow = worksheet.addRow([`Tài liệu được tạo bởi Hệ thống Sunny • ${exportTime}`]);
    worksheet.mergeCells(`A${footerRow.number}:G${footerRow.number}`);
    footerRow.getCell(1).font = { italic: true, color: { argb: 'FF90A4AE' }, size: 9 };
    footerRow.getCell(1).alignment = { horizontal: 'center' };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `SanPhamDaBan_Sunny_${now.toISOString().slice(0, 10)}.xlsx`);
  } catch (error) {
    console.error('Error exporting sold variants excel:', error);
    alert('❌ Có lỗi xảy ra khi xuất file Excel!');
  }
};

const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // Basic validation
  if (!file.name.endsWith('.xlsx')) {
    alert('❌ Vui lòng chọn file định dạng .xlsx');
    return;
  }

  importing.value = true;
  try {
    const response = await inventoryService.importAudits(file);
    if (response.success) {
      alert(response.message);
      if (response.errors && response.errors.length > 0) {
        console.warn('Import Errors:', response.errors);
      }
      fetchAudits(); // Refresh list
    } else {
      alert('❌ Nhập file thất bại: ' + response.message);
    }
  } catch (error) {
    console.error('Error importing audits:', error);
    alert('❌ Có lỗi xảy ra khi tải file lên hệ thống!');
  } finally {
    importing.value = false;
    event.target.value = ''; // Reset input
  }
};

// Modal helpers


const selectVariantForAudit = (item) => {
  selectedAuditItem.value = item;
  auditForm.value.variantId = item.id;
  auditForm.value.systemQuantity = item.stockQuantity;
  auditForm.value.actualQuantity = null;
  auditForm.value.reason = '';
  showAuditModal.value = true;
};

const updateSystemQuantity = () => {
  const selectedItem = inventory.value.find(i => i.id === auditForm.value.variantId);
  if (selectedItem) {
    auditForm.value.systemQuantity = selectedItem.stockQuantity;
  }
};



const closeAuditModal = () => {
  showAuditModal.value = false;
  selectedAuditItem.value = null;
  auditForm.value = { variantId: '', systemQuantity: null, actualQuantity: null, reason: '' };
};

const openSoldDetails = (item) => {
  selectedSoldVariant.value = item;
  showSoldDetailsModal.value = true;
};

const closeSoldDetailsModal = () => {
  showSoldDetailsModal.value = false;
  selectedSoldVariant.value = null;
};

// Helpers
const stockStatusClass = (status) => {
  const classes = {
    'IN_STOCK': 'badge-success',
    'LOW_STOCK': 'badge-warning',
    'OUT_OF_STOCK': 'badge-danger'
  };
  return classes[status] || 'badge-secondary';
};

const stockStatusLabel = (status) => {
  const labels = {
    'IN_STOCK': 'Còn hàng',
    'LOW_STOCK': 'Sắp hết',
    'OUT_OF_STOCK': 'Hết hàng'
  };
  return labels[status] || status;
};

const auditStatusClass = (status) => {
  const classes = {
    'DRAFT': 'badge-secondary',
    'PENDING': 'badge-warning',
    'APPROVED': 'badge-success',
    'REJECTED': 'badge-danger'
  };
  return classes[status] || 'badge-secondary';
};

const auditStatusLabel = (status) => {
  const labels = {
    'DRAFT': 'Nháp',
    'PENDING': 'Chờ duyệt',
    'APPROVED': 'Đã duyệt',
    'REJECTED': 'Từ chối'
  };
  return labels[status] || status;
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('vi-VN');
};

const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(() => {
  fetchInventory();
  fetchAudits();
  fetchSoldVariants();
});
</script>

<style scoped>
.inventory-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 28px;
  margin-bottom: 5px;
}

.subtitle {
  color: #666;
}

.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.tab {
  padding: 10px 20px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  color: #666;
  border-bottom: 3px solid transparent;
  transition: all 0.3s;
}

.tab.active {
  color: #2196f3;
  border-bottom-color: #2196f3;
  font-weight: 600;
}

.tab:hover {
  color: #2196f3;
}

.actions-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input, .filter-select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.search-input {
  flex: 1;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-primary {
  background: #2196f3;
  color: white;
}

.btn-primary:hover {
  background: #1976d2;
}

.btn-secondary {
  background: #ff9800;
  color: white;
}

.btn-secondary:hover {
  background: #f57c00;
}

.btn-info {
  background: #4caf50;
  color: white;
}

.btn-info:hover {
  background: #388e3c;
}

.btn-warning {
  background: #ff5722;
  color: white;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
  margin-right: 5px;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.inventory-table, .movements-table, .audits-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.inventory-table th,
.movements-table th,
.audits-table th {
  background: #f5f5f5;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #ddd;
}

.inventory-table td,
.movements-table td,
.audits-table td {
  padding: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.stock-qty {
  font-weight: 600;
  font-size: 16px;
}

.badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.badge-success {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge-warning {
  background: #fff3e0;
  color: #e65100;
}

.badge-danger {
  background: #ffebee;
  color: #c62828;
}

.badge-secondary {
  background: #f5f5f5;
  color: #666;
}

.text-danger {
  color: #c62828;
}

.text-success {
  color: #2e7d32;
}

.empty-state {
  text-align: center;
  padding: 60px;
  font-size: 18px;
  color: #666;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 10px;
  width: 500px;
  max-width: 90%;
}

.modal-content h2 {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
}

.form-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.discrepancy-info {
  padding: 10px;
  background: #f5f5f5;
  border-radius: 5px;
  margin-bottom: 15px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.text-muted {
  display: block;
  margin-top: 5px;
  color: #666;
  font-size: 14px;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
/* ===== MODAL OVERLAY STYLES ===== */
.modal-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: rgba(0, 0, 0, 0.6) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 10000 !important;
}

.modal-content {
    background: white !important;
    border-radius: 12px !important;
    width: 520px !important;
    max-width: 90% !important;
    max-height: 90vh !important;
    overflow: hidden !important;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
    padding: 0 !important;
}

.modal-header {
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    padding: 1.25rem 1.5rem !important;
    border-bottom: 2px solid #e0e0e0 !important;
    background: #f8f9fa !important;
}

.modal-header h3 {
    margin: 0 !important;
    font-size: 1.25rem !important;
    font-weight: 700 !important;
    color: #1a1a1a !important;
}

.close-btn {
    width: 32px !important;
    height: 32px !important;
    border: none !important;
    background: none !important;
    font-size: 1.75rem !important;
    color: #666 !important;
    cursor: pointer !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 6px !important;
    transition: all 0.2s !important;
    line-height: 1 !important;
}

.close-btn:hover {
    background: rgba(0, 0, 0, 0.05) !important;
    color: #333 !important;
}

.modal-body {
    padding: 1.5rem !important;
    max-height: calc(90vh - 120px) !important;
    overflow-y: auto !important;
}

.selected-product {
    display: flex !important;
    gap: 1rem !important;
    padding: 1rem !important;
    background: #f8f9fa !important;
    border-radius: 8px !important;
    margin-bottom: 1.25rem !important;
    border: 1px solid #e0e0e0 !important;
}

.product-thumb {
    width: 70px !important;
    height: 70px !important;
    object-fit: cover !important;
    border-radius: 6px !important;
    border: 1px solid #ddd !important;
}

.selected-product strong {
    display: block !important;
    font-size: 1rem !important;
    color: #1a1a1a !important;
    margin-bottom: 0.5rem !important;
}

.product-attrs {
    display: flex !important;
    gap: 0.5rem !important;
    flex-wrap: wrap !important;
    margin-bottom: 0.5rem !important;
}

.attr {
    background: #fff !important;
    padding: 0.25rem 0.6rem !important;
    border-radius: 4px !important;
    font-size: 0.813rem !important;
    border: 1px solid #ddd !important;
    color: #555 !important;
}

.stock-info {
    margin: 0 !important;
    font-size: 0.875rem !important;
    color: #10b981 !important;
}

.stock-info.warning {
    color: #f59e0b !important;
}

.form-field {
    margin-bottom: 1.25rem !important;
}

.form-field label {
    display: block !important;
    margin-bottom: 0.5rem !important;
    font-weight: 600 !important;
    font-size: 0.875rem !important;
    color: #333 !important;
}

.form-field input,
.form-field textarea {
    width: 100% !important;
    padding: 0.75rem !important;
    border: 1.5px solid #ddd !important;
    border-radius: 8px !important;
    font-size: 0.9rem !important;
    font-family: inherit !important;
    transition: border-color 0.2s !important;
}

.form-field input:focus,
.form-field textarea:focus {
    outline: none !important;
    border-color: #2196f3 !important;
}

.form-field input:disabled {
    background: #f5f5f5 !important;
    color: #999 !important;
    cursor: not-allowed !important;
}

.form-field textarea {
    resize: vertical !important;
    min-height: 80px !important;
}

.form-field small {
    display: block !important;
    margin-top: 0.35rem !important;
    font-size: 0.813rem !important;
    color: #666 !important;
}

.audit-row {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 1rem !important;
    margin-bottom: 1.25rem !important;
}

.audit-result {
    padding: 1rem !important;
    border-radius: 8px !important;
    margin-bottom: 1.25rem !important;
    text-align: center !important;
    border: 2px solid !important;
}

.audit-result.match {
    background: #d1fae5 !important;
    border-color: #10b981 !important;
    color: #065f46 !important;
}

.audit-result.shortage {
    background: #fef3c7 !important;
    border-color: #f59e0b !important;
    color: #92400e !important;
}

.audit-result.excess {
    background: #dbeafe !important;
    border-color: #3b82f6 !important;
    color: #1e40af !important;
}

.audit-result strong {
    display: block !important;
    font-size: 1.125rem !important;
    margin-bottom: 0.25rem !important;
}

.audit-result span {
    font-size: 0.875rem !important;
}

.modal-actions {
    display: flex !important;
    justify-content: flex-end !important;
    gap: 0.75rem !important;
    padding-top: 1rem !important;
    margin-top: 1rem !important;
    border-top: 1px solid #e0e0e0 !important;
}

.btn-cancel {
    padding: 0.75rem 1.25rem !important;
    background: #fff !important;
    border: 1.5px solid #ddd !important;
    border-radius: 8px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: all 0.2s !important;
}

.btn-cancel:hover {
    background: #f8f9fa !important;
    border-color: #bbb !important;
}
</style>

 
 