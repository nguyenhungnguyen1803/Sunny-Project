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
        :class="['tab', { active: activeTab === 'movements' }]"
        @click="activeTab = 'movements'"
      >
        Lịch Sử Nhập/Xuất
      </button>
      <button 
        :class="['tab', { active: activeTab === 'audits' }]"
        @click="activeTab = 'audits'"
      >
        Kiểm Kê
      </button>
      <button 
        :class="['tab', { active: activeTab === 'lowstock' }]"
        @click="activeTab = 'lowstock'"
      >
        Cảnh Báo Hết Hàng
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
        <button @click="showImportModal = true" class="btn btn-primary">
          ➕ Nhập Kho
        </button>
        <button @click="showExportModal = true" class="btn btn-secondary">
          ➖ Xuất Kho
        </button>
        <button @click="showAuditModal = true" class="btn btn-info">
          ✅ Kiểm Kê
        </button>
      </div>

      <div v-if="loading" class="loading">Đang tải...</div>
      
      <table v-else class="inventory-table">
        <thead>
          <tr>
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
              <button @click="selectVariantForImport(item)" class="btn-sm btn-primary">Nhập</button>
              <button @click="selectVariantForExport(item)" class="btn-sm btn-secondary">Xuất</button>
              <button @click="selectVariantForAudit(item)" class="btn-sm btn-info">Kiểm</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Movements Tab -->
    <div v-if="activeTab === 'movements'" class="tab-content">
      <h2>Lịch Sử Nhập/Xuất Kho</h2>
      <div v-if="loadingMovements" class="loading">Đang tải...</div>
      <table v-else class="movements-table">
        <thead>
          <tr>
            <th>Ngày</th>
            <th>Loại</th>
            <th>Sản Phẩm</th>
            <th>Số Lượng</th>
            <th>Lý Do</th>
            <th>Nhân Viên</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="movement in movements" :key="movement.id">
            <td>{{ formatDate(movement.createdAt) }}</td>
            <td>
              <span :class="['badge', movement.movementType === 'IMPORT' ? 'badge-success' : 'badge-warning']">
                {{ movement.movementType === 'IMPORT' ? 'Nhập' : 'Xuất' }}
              </span>
            </td>
            <td>{{ movement.product?.name }} - {{ movement.variant?.sku }}</td>
            <td>{{ movement.quantity }}</td>
            <td>{{ movement.reason || 'N/A' }}</td>
            <td>{{ movement.staff?.username || 'N/A' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Audits Tab -->
    <div v-if="activeTab === 'audits'" class="tab-content">
      <h2>Lịch Sử Kiểm Kê</h2>
      <div v-if="loadingAudits" class="loading">Đang tải...</div>
      <table v-else class="audits-table">
        <thead>
          <tr>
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
          <tr v-for="audit in audits" :key="audit.id">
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

    <!-- Low Stock Tab -->
    <div v-if="activeTab === 'lowstock'" class="tab-content">
      <h2>Cảnh Báo Sản Phẩm Sắp Hết/Hết Hàng</h2>
      <div v-if="loadingLowStock" class="loading">Đang tải...</div>
      <div v-else-if="lowStockItems.length === 0" class="empty-state">
        ✅ Không có sản phẩm nào sắp hết hàng!
      </div>
      <table v-else class="inventory-table">
        <thead>
          <tr>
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
          <tr v-for="item in lowStockItems" :key="item.id">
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
            </td>
            <td class="stock-qty text-danger">{{ item.stockQuantity }}</td>
            <td>
              <span :class="['badge', stockStatusClass(item.stockStatus)]">
                {{ stockStatusLabel(item.stockStatus) }}
              </span>
            </td>
            <td>
              <button @click="selectVariantForImport(item)" class="btn-sm btn-primary">Nhập Ngay</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Import Modal -->
    <div v-if="showImportModal" class="modal-overlay" @click.self="closeImportModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Nhập Kho</h3>
          <button @click="closeImportModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="handleImport" class="modal-body">
          <!-- Product Info -->
          <div v-if="selectedImportItem" class="selected-product">
            <img :src="selectedImportItem.product?.imageUrl || '/placeholder.png'" class="product-thumb" />
            <div>
              <strong>{{ selectedImportItem.product?.name }}</strong>
              <div class="product-attrs">
                <span class="attr">{{ selectedImportItem.sku }}</span>
                <span v-if="selectedImportItem.size" class="attr">{{ selectedImportItem.size }}</span>
                <span v-if="selectedImportItem.color" class="attr">{{ selectedImportItem.color }}</span>
              </div>
              <p class="stock-info">Tồn hiện tại: <strong>{{ selectedImportItem.stockQuantity }}</strong></p>
            </div>
          </div>
          
          <div class="form-field">
            <label>Số Lượng Nhập *</label>
            <input v-model.number="importForm.quantity" type="number" min="1" required />
          </div>
          
          <div class="form-field">
            <label>Lý Do</label>
            <textarea v-model="importForm.reason" rows="3" placeholder="Ghi chú (tùy chọn)..."></textarea>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeImportModal" class="btn btn-cancel">Hủy</button>
            <button type="submit" class="btn btn-primary" :disabled="importLoading">
              {{ importLoading ? 'Đang xử lý...' : 'Xác Nhận' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Export Modal -->
    <div v-if="showExportModal" class="modal-overlay" @click.self="closeExportModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Xuất Kho</h3>
          <button @click="closeExportModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="handleExport" class="modal-body">
          <!-- Product Info -->
          <div v-if="selectedExportItem" class="selected-product">
            <img :src="selectedExportItem.product?.imageUrl || '/placeholder.png'" class="product-thumb" />
            <div>
              <strong>{{ selectedExportItem.product?.name }}</strong>
              <div class="product-attrs">
                <span class="attr">{{ selectedExportItem.sku }}</span>
                <span v-if="selectedExportItem.size" class="attr">{{ selectedExportItem.size }}</span>
                <span v-if="selectedExportItem.color" class="attr">{{ selectedExportItem.color }}</span>
              </div>
              <p class="stock-info warning">Tồn hiện tại: <strong>{{ selectedExportItem.stockQuantity }}</strong></p>
            </div>
          </div>
          
          <div class="form-field">
            <label>Số Lượng Xuất *</label>
            <input v-model.number="exportForm.quantity" type="number" min="1" :max="maxExportQuantity" required />
            <small>Tối đa: {{ maxExportQuantity }}</small>
          </div>
          
          <div class="form-field">
            <label>Lý Do</label>
            <textarea v-model="exportForm.reason" rows="3" placeholder="Ghi chú (tùy chọn)..."></textarea>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeExportModal" class="btn btn-cancel" :disabled="exportLoading">Hủy</button>
            <button type="submit" class="btn btn-warning" :disabled="exportLoading">
              {{ exportLoading ? 'Đang xử lý...' : 'Xác Nhận' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Audit Modal -->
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

const activeTab = ref('inventory');
const loading = ref(false);
const loadingMovements = ref(false);
const loadingAudits = ref(false);
const loadingLowStock = ref(false);
const importLoading = ref(false);
const exportLoading = ref(false);

const searchQuery = ref('');
const stockFilter = ref('ALL');

const inventory = ref([]);
const movements = ref([]);
const audits = ref([]);
const lowStockItems = ref([]);

const showImportModal = ref(false);
const showExportModal = ref(false);
const showAuditModal = ref(false);

const importForm = ref({
  variantId: '',
  quantity: 1,
  reason: ''
});

const exportForm = ref({
  variantId: '',
  quantity: 1,
  reason: ''
});

const auditForm = ref({
  variantId: '',
  systemQuantity: null,
  actualQuantity: null,
  reason: ''
});

// Selected items for modals
const selectedImportItem = ref(null);
const selectedExportItem = ref(null);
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

const discrepancy = computed(() => {
  if (auditForm.value.actualQuantity === null || auditForm.value.systemQuantity === null) {
    return 0;
  }
  return auditForm.value.actualQuantity - auditForm.value.systemQuantity;
});

const selectedExportVariant = computed(() => selectedExportItem.value);

const maxExportQuantity = computed(() => {
  return selectedExportItem.value?.stockQuantity || 0;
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

const fetchMovements = async () => {
  loadingMovements.value = true;
  try {
    const response = await inventoryService.getMovements();
    if (response.success) {
      movements.value = response.movements;
    }
  } catch (error) {
    console.error('Error fetching movements:', error);
  } finally {
    loadingMovements.value = false;
  }
};

const fetchAudits = async () => {
  loadingAudits.value = true;
  try {
    const response = await inventoryService.getAudits();
    if (response.success) {
      audits.value = response.audits;
    }
  } catch (error) {
    console.error('Error fetching audits:', error);
  } finally {
    loadingAudits.value = false;
  }
};

const fetchLowStock = async () => {
  loadingLowStock.value = true;
  try {
    const response = await inventoryService.getLowStock();
    if (response.success) {
      lowStockItems.value = response.lowStock;
    }
  } catch (error) {
    console.error('Error fetching low stock:', error);
  } finally {
    loadingLowStock.value = false;
  }
};

// Import/Export/Audit
const handleImport = async () => {
  importLoading.value = true;
  try {
    const response = await inventoryService.importStock(importForm.value);
    if (response.success) {
      alert('✅ ' + response.message);
      closeImportModal();
      // Refresh all related data
      await Promise.all([
        fetchInventory(),
        fetchMovements(),
        fetchLowStock()
      ]);
    }
  } catch (error) {
    console.error('Error importing stock:', error);
    const errorMessage = error.response?.data?.message || 'Nhập kho thất bại!';
    alert('❌ ' + errorMessage);
  } finally {
    importLoading.value = false;
  }
};

const handleExport = async () => {
  // Client-side validation
  if (exportForm.value.quantity > maxExportQuantity.value) {
    alert(`❌ Số lượng xuất kho vượt quá tồn kho hiện tại (${maxExportQuantity.value})!`);
    return;
  }
  
  exportLoading.value = true;
  try {
    const response = await inventoryService.exportStock(exportForm.value);
    if (response.success) {
      alert('✅ ' + response.message);
      closeExportModal();
      // Refresh all related data
      await Promise.all([
        fetchInventory(),
        fetchMovements(),
        fetchLowStock()
      ]);
    }
  } catch (error) {
    console.error('Error exporting stock:', error);
    const errorMessage = error.response?.data?.message || 'Xuất kho thất bại!';
    alert('❌ ' + errorMessage);
  } finally {
    exportLoading.value = false;
  }
};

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

// Modal helpers
const selectVariantForImport = (item) => {
  selectedImportItem.value = item;
  importForm.value.variantId = item.id;
  importForm.value.quantity = 1;
  importForm.value.reason = '';
  showImportModal.value = true;
};

const selectVariantForExport = (item) => {
  selectedExportItem.value = item;
  exportForm.value.variantId = item.id;
  exportForm.value.quantity = 1;
  exportForm.value.reason = '';
  showExportModal.value = true;
};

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

const closeImportModal = () => {
  showImportModal.value = false;
  selectedImportItem.value = null;
  importForm.value = { variantId: '', quantity: 1, reason: '' };
};

const closeExportModal = () => {
  showExportModal.value = false;
  selectedExportItem.value = null;
  exportForm.value = { variantId: '', quantity: 1, reason: '' };
};

const closeAuditModal = () => {
  showAuditModal.value = false;
  selectedAuditItem.value = null;
  auditForm.value = { variantId: '', systemQuantity: null, actualQuantity: null, reason: '' };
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
    'PENDING': 'badge-warning',
    'APPROVED': 'badge-success',
    'REJECTED': 'badge-danger'
  };
  return classes[status] || 'badge-secondary';
};

const auditStatusLabel = (status) => {
  const labels = {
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

onMounted(() => {
  fetchInventory();
  fetchMovements();
  fetchAudits();
  fetchLowStock();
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