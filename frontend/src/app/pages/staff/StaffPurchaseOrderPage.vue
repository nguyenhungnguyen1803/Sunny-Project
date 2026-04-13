<template>
  <div class="staff-purchase-orders-lux animate-fade-in">
    <!-- Page Header -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-box-arrow-in-down text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Quản Lý Nhập Hàng</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Tiếp nhận & Kiểm tra chất lượng hàng hóa</p>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="lux-tab-nav mb-4">
      <div 
        class="lux-tab-item" 
        :class="{ active: activePageTab === 'orders' }"
        @click="activePageTab = 'orders'"
      >
        <i class="bi bi-list-ul me-2"></i>QUẢN LÝ PHIẾU NHẬP
      </div>
      <div 
        class="lux-tab-item" 
        :class="{ active: activePageTab === 'lowstock' }"
        @click="activePageTab = 'lowstock'"
      >
        <i class="bi bi-exclamation-triangle me-2"></i>CẢNH BÁO HẾT HÀNG
        <span v-if="lowStockItems.length > 0" class="notif-dot"></span>
      </div>
    </div>

    <div v-if="activePageTab === 'orders'">
      <!-- Filter -->
      <div class="filter-cluster-lux mb-4">
        <div class="lux-data-card p-4">
          <div class="row g-4 align-items-center">
            <div class="col-md-4">
              <el-input
                v-model="filterPoNumber"
                placeholder="Mã phiếu (PO...)"
                clearable
                @input="fetchPurchaseOrders"
              >
                <template #prefix><i class="bi bi-search"></i></template>
              </el-input>
            </div>
            <div class="col-md-4">
              <el-select v-model="filterStatus" placeholder="Trạng thái" clearable @change="fetchPurchaseOrders" style="width: 100%">
                <el-option label="Đang đặt hàng" value="DRAFT"></el-option>
                <el-option label="Kiểm hàng" value="INSPECTING"></el-option>
                <el-option label="Đã nhập kho" value="CONFIRMED"></el-option>
                <el-option label="Đã hủy" value="CANCELLED"></el-option>
              </el-select>
            </div>
            <div class="col-md-4 text-end">
              <el-button @click="fetchPurchaseOrders">
                <i class="bi bi-arrow-clockwise me-2"></i>LÀM MỚI
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Table -->
      <div class="table-container-lux">
        <div class="lux-data-card overflow-hidden">
          <el-table
            :data="purchaseOrders"
            v-loading="loading"
            style="width: 100%"
            :empty-text="'Chưa có phiếu nhập hàng nào'"
            class="lux-premium-table"
          >
            <el-table-column label="MÃ PHIẾU" width="180">
              <template #default="scope">
                <span class="sku-tag-lux">{{ scope.row.poNumber }}</span>
              </template>
            </el-table-column>

            <el-table-column label="NHÀ CUNG CẤP" min-width="200">
              <template #default="scope">
                <div class="supplier-cell-lux">
                  <h6 class="fw-800 text-main mb-0">{{ scope.row.supplierName }}</h6>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="DỰ KIẾN GIAO" width="150">
              <template #default="scope">
                <span class="x-small">{{ formatDate(scope.row.expectedDeliveryDate) }}</span>
              </template>
            </el-table-column>

            <el-table-column label="TRẠNG THÁI" width="180" align="center">
              <template #default="scope">
                <span class="lux-status-badge" :class="getStatusClass(scope.row.status)">
                  <i :class="getStatusIcon(scope.row.status)"></i>
                  {{ getStatusText(scope.row.status) }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="HÀNH ĐỘNG" width="220" align="center" fixed="right">
              <template #default="scope">
                <div class="d-flex gap-2 justify-content-center">
                  <el-tooltip content="Xem chi tiết" placement="top" effect="dark">
                    <button class="lux-icon-btn info" @click="viewDetails(scope.row)">
                      <i class="bi bi-eye"></i>
                    </button>
                  </el-tooltip>
                  
                  <el-tooltip v-if="scope.row.status === 'DRAFT'" content="Bắt đầu kiểm hàng" placement="top" effect="dark">
                    <button class="lux-icon-btn primary" @click="startInspection(scope.row)">
                      <i class="bi bi-box-seam"></i>
                    </button>
                  </el-tooltip>

                  <el-tooltip v-if="scope.row.status === 'INSPECTING'" content="Kiểm hàng" placement="top" effect="dark">
                    <button class="lux-icon-btn warning" @click="openInspectionForm(scope.row)">
                      <i class="bi bi-clipboard-check"></i>
                    </button>
                  </el-tooltip>

                  <el-tooltip v-if="scope.row.status === 'INSPECTING'" content="Xác nhận nhập kho" placement="top" effect="dark">
                    <button class="lux-icon-btn success" @click="confirmPO(scope.row)">
                      <i class="bi bi-check-lg"></i>
                    </button>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- Low Stock Tab -->
    <div v-else-if="activePageTab === 'lowstock'">
      <div class="table-container-lux">
        <div class="lux-data-card p-4 mb-4 border-start-warning">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
             <div class="d-flex align-items-center gap-3">
                <i class="bi bi-info-circle-fill text-warning fs-4"></i>
                <p class="mb-0 small text-muted">Danh sách dưới đây bao gồm các sản phẩm có số tồn kho thấp hơn mức an toàn. Vui lòng liên hệ Admin để lập phiếu nhập hàng.</p>
             </div>
             <el-button 
               type="success" 
               class="lux-export-btn"
               :disabled="lowStockItems.length === 0"
               @click="exportLowStockToExcel"
             >
               <i class="bi bi-file-earmark-excel me-2"></i>XUẤT EXCEL
             </el-button>
          </div>
        </div>
        
        <div class="lux-data-card overflow-hidden">
          <el-table
            :data="lowStockItems"
            v-loading="loadingLowStock"
            style="width: 100%"
            class="lux-premium-table"
          >
            <el-table-column label="ẢNH" width="100">
              <template #default="scope">
                <img 
                  :src="scope.row.product?.imageUrl || '/placeholder-product.png'" 
                  class="product-thumb-lux" 
                />
              </template>
            </el-table-column>
            
            <el-table-column label="SẢN PHẨM" min-width="250">
              <template #default="scope">
                <div class="d-flex flex-column">
                  <span class="fw-800 text-main">{{ scope.row.product?.name }}</span>
                  <span class="x-small text-muted">{{ scope.row.sku }}</span>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column label="PHÂN LOẠI" width="180">
              <template #default="scope">
                <div class="x-small">
                  <span v-if="scope.row.size">{{ scope.row.size }}</span>
                  <span v-if="scope.row.color"> / {{ scope.row.color }}</span>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column label="TỒN KHO" width="120" align="center">
              <template #default="scope">
                <span class="fw-800 text-danger">{{ scope.row.stockQuantity }}</span>
              </template>
            </el-table-column>
            
            <el-table-column label="TRẠNG THÁI" width="180" align="center">
              <template #default="scope">
                <span class="lux-status-badge danger">
                  {{ scope.row.stockQuantity === 0 ? 'HẾT HÀNG' : 'SẮP HẾT' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- Inspection form Dialog -->
    <el-dialog
      v-model="inspectDialogVisible"
      :title="'KIỂM HÀNG PHIẾU ' + (selectedPO?.poNumber || '')"
      width="1000px"
      class="lux-premium-dialog"
      top="5vh"
    >
      <div v-if="selectedPO" class="po-inspect-content p-2">
         <div class="section-header-lux mb-4 border-bottom pb-2">
            <p class="text-muted smaller ls-wide uppercase mb-1">Hướng dẫn: Kiểm tra thực tế số lượng hàng nhận được và ghi chú lại nếu có sản phẩm hư hỏng.</p>
         </div>

         <el-table :data="inspectForm.items" border class="lux-variant-table mb-4">
            <el-table-column label="Sản phẩm / SKU" min-width="250">
              <template #default="s">
                <div class="d-flex flex-column">
                  <span class="fw-bold text-main">{{ s.row.productName }}</span>
                  <span class="x-small text-muted">SKU: {{ s.row.sku }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="SL Đặt" width="100" align="center" prop="orderedQuantity" />
            <el-table-column label="SL Thực Nhận" width="150" align="center">
              <template #default="s">
                <el-input-number v-model="s.row.actualQuantity" :min="0" size="small" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="Ghi chú kiểm hàng" min-width="200">
              <template #default="s">
                <el-input v-model="s.row.inspectionNote" placeholder="Ví dụ: Đủ hàng | Bị rách bao bì..." size="small" />
              </template>
            </el-table-column>
         </el-table>
      </div>
      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="inspectDialogVisible = false">ĐÓNG</button>
          <button class="lux-primary-btn" @click="submitInspection" :loading="submitting">
            LƯU KẾT QUẢ KIỂM HÀNG
          </button>
        </div>
      </template>
    </el-dialog>

    <!-- Detail View Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      title="CHI TIẾT PHIẾU NHẬP HÀNG"
      width="900px"
      class="lux-premium-dialog"
      top="10vh"
    >
      <div v-if="selectedPO" class="po-detail-content p-2">
        <div class="row mb-4">
          <div class="col-md-6">
            <div class="detail-group mb-3">
              <label class="text-muted x-small ls-wide fw-bold">MÃ PHIẾU</label>
              <div class="fw-800 text-main">{{ selectedPO.poNumber }}</div>
            </div>
            <div class="detail-group mb-3">
              <label class="text-muted x-small ls-wide fw-bold">NHÀ CUNG CẤP</label>
              <div class="fw-800 text-main text-uppercase">{{ selectedPO.supplierName }}</div>
            </div>
          </div>
          <div class="col-md-6 text-md-end">
            <div class="detail-group mb-3">
              <label class="text-muted x-small ls-wide fw-bold">DỰ KIẾN GIAO</label>
              <div class="fw-800 text-main">{{ formatDate(selectedPO.expectedDeliveryDate) }}</div>
            </div>
            <div class="detail-group mb-3">
              <label class="text-muted x-small ls-wide fw-bold">TRẠNG THÁI</label>
              <div>
                <span class="lux-status-badge" :class="getStatusClass(selectedPO.status)">
                  <i :class="getStatusIcon(selectedPO.status)"></i>
                  {{ getStatusText(selectedPO.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <el-table :data="selectedPO.items" size="small" border class="lux-variant-table mb-4">
          <el-table-column label="Sản phẩm" min-width="250">
            <template #default="s">
              <div class="d-flex flex-column">
                <span class="fw-bold text-main">{{ s.row.productName }}</span>
                <span class="x-small text-muted">SKU: {{ s.row.sku }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="SL Đặt" width="100" align="center" prop="quantity" />
          <el-table-column label="SL Thực Nhận" width="120" align="center">
            <template #default="s">
               <span v-if="s.row.actualQuantity != null" class="fw-bold text-primary">{{ s.row.actualQuantity }}</span>
               <span v-else class="text-muted italic">Chưa kiểm</span>
            </template>
          </el-table-column>
          <el-table-column label="Ghi chú" min-width="150">
            <template #default="s">
               <span class="small">{{ s.row.inspectionNote || '-' }}</span>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="notes-box bg-light p-3 rounded" v-if="selectedPO.notes">
            <label class="text-muted x-small ls-wide fw-bold mb-1 d-block">GHI CHÚ CHUNG</label>
            <p class="small text-main mb-0">{{ selectedPO.notes }}</p>
        </div>
      </div>
      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="detailDialogVisible = false">ĐÓNG</button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import purchaseOrderService from '../../../services/purchaseOrderService';
import inventoryService from '../../../services/inventoryService';
import { ElMessage, ElMessageBox } from 'element-plus';
import Swal from 'sweetalert2';

const purchaseOrders = ref([]);
const loading = ref(false);
const activePageTab = ref('orders');
const lowStockItems = ref([]);
const loadingLowStock = ref(false);
const filterStatus = ref('');
const filterPoNumber = ref('');
const inspectDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const selectedPO = ref(null);
const submitting = ref(false);

const inspectForm = ref({
    items: []
});

const fetchPurchaseOrders = async () => {
    loading.value = true;
    try {
        const params = {
            status: filterStatus.value || null,
            poNumber: filterPoNumber.value || null
        };
        console.log('Fetching purchase orders with params:', params);
        const res = await purchaseOrderService.staffGetAll(params);
        purchaseOrders.value = res.data;
    } catch (error) {
        console.error('Error fetching purchase orders:', error);
        if (error.response) {
            console.error('Response data:', error.response.data);
            console.error('Response status:', error.response.status);
        }
        ElMessage.error('Không thể tải danh sách phiếu nhập');
    } finally {
        loading.value = false;
    }
};

const fetchLowStock = async () => {
    loadingLowStock.value = true;
    try {
        console.log('Fetching low stock items...');
        const res = await inventoryService.getLowStock();
        lowStockItems.value = res.lowStock;
    } catch (error) {
        console.error('Error fetching low stock:', error);
        if (error.response) {
            console.error('Response data:', error.response.data);
            console.error('Response status:', error.response.status);
        }
        ElMessage.error('Không thể tải danh sách sản phẩm sắp hết');
    } finally {
        loadingLowStock.value = false;
    }
};

const exportLowStockToExcel = () => {
    if (lowStockItems.value.length === 0) return;

    // Headers
    const headers = ['SKU', 'Tên Sản Phẩm', 'Phân Loại', 'Số Lượng Tồn', 'Trạng Thái'];
    
    // Rows
    const rows = lowStockItems.value.map(item => [
        item.sku,
        item.product?.name || '',
        `${item.size || ''} ${item.color || ''}`.trim(),
        item.stockQuantity,
        item.stockQuantity === 0 ? 'Hết hàng' : 'Sắp hết'
    ]);

    // Construct CSV content (using semicolon for better Excel compatibility in some locales, but comma is standard)
    // Adding UTF-8 BOM (\uFEFF) for Excel to recognize UTF-8 encoding
    let csvContent = '\uFEFF'; 
    csvContent += headers.join(',') + '\n';
    rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `Canh_Bao_Het_Hang_${timestamp}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    ElMessage.success('Đã xuất file cảnh báo hết hàng');
};

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('vi-VN');
};

const getStatusClass = (status) => {
    const map = {
        'DRAFT': 'warning',
        'INSPECTING': 'primary',
        'CONFIRMED': 'success',
        'CANCELLED': 'danger'
    };
    return map[status] || 'info';
};

const getStatusIcon = (status) => {
    const map = {
        'DRAFT': 'bi bi-clock-history',
        'INSPECTING': 'bi bi-clipboard-check',
        'CONFIRMED': 'bi bi-check-circle',
        'CANCELLED': 'bi bi-x-circle'
    };
    return map[status] || 'bi bi-question-circle';
};

const getStatusText = (status) => {
    const map = {
        'DRAFT': 'Đang chờ hàng',
        'INSPECTING': 'Đang kiểm hàng',
        'CONFIRMED': 'Đã nhập kho',
        'CANCELLED': 'Đã hủy'
    };
    return map[status] || status;
};

const viewDetails = (po) => {
    selectedPO.value = po;
    detailDialogVisible.value = true;
};

const startInspection = async (po) => {
    try {
        await Swal.fire({
            title: 'Bắt đầu kiểm hàng?',
            text: `Bạn bắt đầu kiểm tra hàng cho phiếu ${po.poNumber}.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'BẮT ĐẦU',
            cancelButtonText: 'HỦY',
            confirmButtonColor: '#111'
        }).then(async (result) => {
            if (result.isConfirmed) {
                await purchaseOrderService.staffReceive(po.id);
                ElMessage.success('Trạng thái chuyển sang Kiểm hàng');
                fetchPurchaseOrders();
            }
        });
    } catch (error) {
        ElMessage.error('Có lỗi xảy ra');
    }
};

const openInspectionForm = (po) => {
    selectedPO.value = po;
    inspectForm.value.items = po.items.map(item => ({
        itemId: item.id,
        productName: item.productName,
        sku: item.sku,
        orderedQuantity: item.quantity,
        actualQuantity: item.actualQuantity != null ? item.actualQuantity : item.quantity,
        inspectionNote: item.inspectionNote || ''
    }));
    inspectDialogVisible.value = true;
};

const submitInspection = async () => {
    submitting.value = true;
    try {
        const payload = {
            items: inspectForm.value.items.map(i => ({
                itemId: i.itemId,
                actualQuantity: i.actualQuantity,
                inspectionNote: i.inspectionNote
            }))
        };
        await purchaseOrderService.staffInspect(selectedPO.value.id, payload);
        ElMessage.success('Đã lưu kết quả kiểm hàng');
        inspectDialogVisible.value = false;
        fetchPurchaseOrders();
    } catch (error) {
        ElMessage.error('Lưu thất bại');
    } finally {
        submitting.value = false;
    }
};

const confirmPO = async (po) => {
    try {
        await Swal.fire({
            title: 'Xác nhận nhập kho?',
            html: `<div class="text-start small">
                    <p>Hành động này sẽ:</p>
                    <ul class="mb-0">
                      <li>Cập nhật số lượng tồn kho thực tế.</li>
                      <li>Cập nhật giá vốn sản phẩm.</li>
                      <li>Hoàn tất quy trình nhập hàng.</li>
                    </ul>
                    <p class="mt-2 text-danger fw-bold">Lưu ý: Bạn không thể sửa sau khi đã nhập kho.</p>
                  </div>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'NHẬP KHO NGAY',
            cancelButtonText: 'QUAY LẠI',
            confirmButtonColor: '#28a745'
        }).then(async (result) => {
            if (result.isConfirmed) {
                await purchaseOrderService.staffConfirm(po.id);
                Swal.fire('Thành công', 'Sản phẩm đã được đưa vào kho', 'success');
                fetchPurchaseOrders();
            }
        });
    } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra khi nhập kho');
    }
};

onMounted(() => {
    fetchPurchaseOrders();
    fetchLowStock();
});
</script>

<style scoped>
.staff-purchase-orders-lux {
    padding: 2rem;
}

.header-cluster-lux {
  border-left: 6px solid #111;
  padding-left: 1.5rem;
}

.lux-tab-nav {
  display: flex;
  gap: 2rem;
  border-bottom: 2px solid #eee;
}

.lux-tab-item {
  padding: 1rem 0;
  font-weight: 800;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  color: #888;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
}

.lux-tab-item.active {
  color: #111;
}

.lux-tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: #111;
}

.notif-dot {
  position: absolute;
  top: 10px;
  right: -10px;
  width: 8px;
  height: 8px;
  background: #ff4d4f;
  border-radius: 50%;
}

.bg-accent-soft { background-color: rgba(40, 167, 69, 0.1); }
.text-accent { color: #28a745; }
.text-main { color: #111; }
.fw-800 { font-weight: 800; }
.ls-wide { letter-spacing: 0.1em; }
.ls-tight { letter-spacing: -0.02em; }
.smaller { font-size: 0.75rem; }
.x-small { font-size: 0.65rem; }

.lux-data-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.04);
}

.border-start-warning { border-left: 4px solid #ffc107; }

.lux-export-btn {
  border-radius: 10px !important;
  font-weight: 800 !important;
  font-size: 0.75rem !important;
  letter-spacing: 0.05em !important;
  padding: 0.6rem 1.2rem !important;
  transition: all 0.3s !important;
}

.lux-export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2);
}

.lux-premium-table {
  --el-table-border-color: rgba(0,0,0,0.04);
  --el-table-header-bg-color: #111;
  --el-table-header-text-color: white;
}

.product-thumb-lux {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

.sku-tag-lux {
  background: #f1f3f5;
  color: #111;
  padding: 4px 10px;
  border-radius: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  font-weight: 700;
}

.lux-status-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-transform: uppercase;
  white-space: nowrap;
}

.lux-status-badge.warning { background: #fff8e6; color: #ffa900; }
.lux-status-badge.primary { background: #e6f7ff; color: #1890ff; }
.lux-status-badge.success { background: #f6ffed; color: #52c41a; }
.lux-status-badge.danger { background: #fff1f0; color: #ff4d4f; }

.lux-icon-btn {
  width: 32px; height: 32px;
  border-radius: 8px;
  border: none;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
  cursor: pointer;
}

.lux-icon-btn.info { background: #f0f2f5; color: #666; }
.lux-icon-btn.primary { background: #e6f7ff; color: #1890ff; }
.lux-icon-btn.warning { background: #fff8e6; color: #ffa900; }
.lux-icon-btn.success { background: #f6ffed; color: #52c41a; }

.lux-icon-btn:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

.lux-premium-dialog :deep(.el-dialog__header) {
  padding: 25px;
  margin-right: 0;
  border-bottom: 1px solid #eee;
}

.lux-premium-dialog :deep(.el-dialog__title) {
  font-weight: 800;
  letter-spacing: -0.02em;
  font-size: 1.1rem;
}

.lux-primary-btn {
  background: #111;
  color: white;
  border: none;
  padding: 10px 25px;
  border-radius: 10px;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-primary-btn:hover { background: #333; transform: translateY(-2px); }

.lux-secondary-btn {
  background: #f0f2f5;
  color: #666;
  border: none;
  padding: 10px 25px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.8rem;
  transition: all 0.2s;
}

.italic { font-style: italic; }
</style>
