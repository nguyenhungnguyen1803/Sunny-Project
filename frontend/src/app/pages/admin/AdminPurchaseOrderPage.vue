<template>
  <div class="admin-purchase-orders-lux animate-fade-in">
    <!-- Page Header -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-receipt text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Phiếu Nhập Hàng</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Nhập Kho & Tồn Kho</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="openCreateDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            TẠO PHIẾU NHẬP HÀNG
          </el-button>
        </div>
      </div>
    </div>

    <!-- Filter -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-3">
            <el-input
              v-model="filterPoNumber"
              placeholder="Mã phiếu (PO...)"
              clearable
              @input="fetchPurchaseOrders"
            >
              <template #prefix><i class="bi bi-search"></i></template>
            </el-input>
          </div>
          <div class="col-md-3">
            <el-select v-model="filterSupplierId" placeholder="Nhà cung cấp" clearable @change="fetchPurchaseOrders" style="width: 100%">
              <el-option
                v-for="s in activeSuppliers"
                :key="s.id"
                :label="s.name"
                :value="s.id"
              />
            </el-select>
          </div>
          <div class="col-md-3">
            <el-date-picker
              v-model="filterDateRange"
              type="daterange"
              range-separator="-"
              start-placeholder="Từ ngày"
              end-placeholder="Đến ngày"
              format="DD/MM/YYYY"
              value-format="YYYY-MM-DD"
              @change="fetchPurchaseOrders"
              style="width: 100%"
            />
          </div>
          <div class="col-md-3">
            <el-select v-model="filterStatus" placeholder="Trạng thái" clearable @change="fetchPurchaseOrders" style="width: 100%">
              <el-option label="Đang đặt hàng" value="DRAFT"></el-option>
              <el-option label="Kiểm hàng" value="INSPECTING"></el-option>
              <el-option label="Đã nhập kho" value="CONFIRMED"></el-option>
              <el-option label="Đã hủy" value="CANCELLED"></el-option>
            </el-select>
          </div>
          <div class="col-12 mt-2">
            <div class="filter-pills d-flex gap-3 justify-content-end">
              <div class="stat-pill-lux info">
                <span class="label">TỔNG PHIẾU</span>
                <span class="value">{{ purchaseOrders.length }}</span>
              </div>
              <div class="stat-pill-lux warning">
                <span class="label">ĐANG ĐẶT</span>
                <span class="value">{{ purchaseOrders.filter(p => p.status === 'DRAFT').length }}</span>
              </div>
              <div class="stat-pill-lux info">
                <span class="label">KIỂM HÀNG</span>
                <span class="value">{{ purchaseOrders.filter(p => p.status === 'INSPECTING').length }}</span>
              </div>
              <div class="stat-pill-lux success">
                <span class="label">ĐÃ NHẬP</span>
                <span class="value">{{ purchaseOrders.filter(p => p.status === 'CONFIRMED').length }}</span>
              </div>
            </div>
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

          <el-table-column label="NGÀY ĐẶT" width="130">
            <template #default="scope">
              <span class="x-small">{{ formatDate(scope.row.orderDate) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="TỔNG TIỀN" width="150" align="right">
            <template #default="scope">
              <div class="price-cell-lux text-end">
                <div class="fw-800 text-main">{{ formatPrice(scope.row.totalAmount) }}</div>
              </div>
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

          <el-table-column label="HÀNH ĐỘNG" width="200" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Xem chi tiết" placement="top" effect="dark">
                  <button class="lux-icon-btn info" @click="viewDetails(scope.row)">
                    <i class="bi bi-eye"></i>
                  </button>
                </el-tooltip>
                <el-tooltip v-if="scope.row.status === 'DRAFT'" content="Xác nhận đã nhận hàng" placement="top" effect="dark">
                  <button class="lux-icon-btn primary" @click="receivePO(scope.row)">
                    <i class="bi bi-box-seam"></i>
                  </button>
                </el-tooltip>

                <el-tooltip v-if="scope.row.status === 'DRAFT' || scope.row.status === 'INSPECTING'" content="Nhập kho" placement="top" effect="dark">
                  <button class="lux-icon-btn success" @click="confirmPO(scope.row)">
                    <i class="bi bi-check-lg"></i>
                  </button>
                </el-tooltip>

                <el-tooltip v-if="scope.row.status === 'DRAFT' || scope.row.status === 'INSPECTING'" content="Hủy phiếu" placement="top" effect="dark">
                  <button class="lux-icon-btn danger" @click="cancelPO(scope.row)">
                    <i class="bi bi-trash"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="In phiếu" placement="top" effect="dark">
                  <button class="lux-icon-btn primary" @click="printPO(scope.row)">
                    <i class="bi bi-printer"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Create Dialog - Full Implementation -->
    <el-dialog
      v-model="createDialogVisible"
      title="TẠO PHIẾU NHẬP HÀNG MỚI"
      width="1100px"
      class="lux-premium-dialog"
      top="5vh"
      destroy-on-close
    >
      <div class="po-form-container p-2">
        <el-form :model="poForm" label-position="top" class="lux-form-grid">
          <div class="row g-4">
            <!-- Left: Metadata -->
            <div class="col-md-4">
              <div class="form-section-lux h-100">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">THÔNG TIN CHUNG</h6>
                  <p class="text-muted x-small ls-wide">Chọn nhà cung cấp và thông tin vận chuyển</p>
                </div>

                <el-form-item label="Nhà cung cấp" required class="lux-form-item">
                  <el-select v-model="poForm.supplierId" placeholder="Chọn nhà cung cấp" filterable style="width: 100%">
                    <el-option
                      v-for="s in activeSuppliers"
                      :key="s.id"
                      :label="s.name"
                      :value="s.id"
                    />
                  </el-select>
                </el-form-item>

                <el-form-item label="Ngày nhập (dự kiến)" class="lux-form-item">
                  <el-date-picker
                    v-model="poForm.expectedDeliveryDate"
                    type="date"
                    placeholder="Chọn ngày"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>

                <el-form-item label="Ghi chú" class="lux-form-item">
                  <el-input v-model="poForm.notes" type="textarea" rows="4" placeholder="Ghi chú về lô hàng này..." />
                </el-form-item>
              </div>
            </div>

            <!-- Right: Item Selection & List -->
            <div class="col-md-8">
              <div class="form-section-lux h-100">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">DANH SÁCH SẢN PHẨM</h6>
                  <p class="text-muted x-small ls-wide">Tìm kiếm và điều chỉnh số lượng/giá nhập</p>
                </div>

                <!-- Product Search -->
                <div class="product-search-box mb-4">
                  <el-select
                    v-model="selectedProductSearch"
                    ref="productSearchRef"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip
                    filterable
                    remote
                    reserve-keyword
                    placeholder="Tìm sản phẩm theo tên hoặc SKU..."
                    :remote-method="searchProducts"
                    :loading="searchLoading"
                    loading-text="Đang tải gợi ý..."
                    no-data-text="Không tìm thấy sản phẩm"
                    class="lux-product-search"
                    style="width: 100%"
                    @focus="handleSearchFocus"
                    @change="addProductToItems"
                  >
                    <el-option
                      v-for="item in searchResults"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                      <div class="d-flex justify-content-between align-items-center w-100">
                        <div>
                          <span :class="{'text-danger fw-bold': item.stockQuantity < 10}">{{ item.label }}</span>
                          <el-tag v-if="item.stockQuantity < 10" size="small" type="danger" class="ms-2">
                             Sắp hết: {{ item.stockQuantity }}
                          </el-tag>
                        </div>
                        <span class="x-small text-muted">{{ item.sku }}</span>
                      </div>
                    </el-option>
                  </el-select>
                </div>

                <!-- Items Table -->
                <div class="po-items-table-wrap">
                  <el-table :data="poForm.items" size="small" border class="lux-variant-table">
                    <el-table-column label="Sản phẩm / Biến thể" min-width="250">
                      <template #default="s">
                        <div class="d-flex flex-column">
                          <span class="fw-bold text-main">{{ s.row.productName }}</span>
                          <span class="x-small text-muted">SKU: {{ s.row.sku }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column label="Số lượng" width="120">
                      <template #default="s">
                        <el-input-number v-model="s.row.quantity" :min="1" size="small" style="width: 100%" @change="calculateTotals" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Đơn giá nhập" width="150">
                      <template #default="s">
                        <el-input-number v-model="s.row.costPrice" :min="0" :controls="false" size="small" style="width: 100%" @change="calculateTotals" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Thành tiền" width="150" align="right">
                      <template #default="s">
                        <span class="fw-bold">{{ formatPrice(s.row.quantity * s.row.costPrice) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column width="50" align="center">
                      <template #default="s">
                        <button class="btn-remove-item" @click="removeItem(s.$index)">
                          <i class="bi bi-trash text-danger"></i>
                        </button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>

                <!-- Financial Summary -->
                <div class="po-summary-box mt-4 p-3 bg-light rounded shadow-sm">
                  <div class="row g-3">
                    <div class="col-md-4">
                      <el-form-item label="Phí vận chuyển" class="lux-form-item mb-0">
                        <el-input-number v-model="poForm.shippingFee" :min="0" :controls="false" style="width: 100%" @change="calculateTotals" />
                      </el-form-item>
                    </div>
                    <div class="col-md-4">
                      <el-form-item label="Thuế (VAT %)" class="lux-form-item mb-0">
                        <el-input-number v-model="poForm.taxRate" :min="0" :max="100" :controls="false" style="width: 100%" @change="calculateTotals">
                          <template #suffix>%</template>
                        </el-input-number>
                      </el-form-item>
                      <div class="x-small text-muted text-end mt-1">Số tiền thuế: {{ formatPrice(poForm.taxAmount) }}</div>
                    </div>
                    <div class="col-md-4 d-flex flex-column justify-content-end align-items-end">
                      <span class="text-muted x-small ls-wide fw-bold uppercase">Tổng thanh toán</span>
                      <h4 class="fw-800 text-main mb-0">{{ formatPrice(poForm.totalAmount) }}</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="createDialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="submitPO" :disabled="submitting || poForm.items.length === 0">
            <span v-if="!submitting">TẠO PHIẾU NHẬP</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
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
              <label class="text-muted x-small ls-wide fw-bold">NGÀY LẬP</label>
              <div class="fw-800 text-main">{{ formatDate(selectedPO.orderDate) }}</div>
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

        <div class="table-label mb-2">
           <label class="text-muted x-small ls-wide fw-bold">DANH SÁCH SẢN PHẨM</label>
        </div>
        <el-table :data="selectedPO.items" size="small" border class="lux-variant-table mb-4">
          <el-table-column label="Sản phẩm" min-width="220">
            <template #default="s">
              <div class="d-flex flex-column">
                <span class="fw-bold text-main">{{ s.row.productName }}</span>
                <span class="x-small text-muted">SKU: {{ s.row.sku }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="SL Đặt" width="90" align="center" prop="quantity" />
          <el-table-column label="SL Thực Nhận" width="120" align="center">
            <template #default="s">
              <span v-if="s.row.actualQuantity != null" class="fw-bold text-primary">{{ s.row.actualQuantity }}</span>
              <span v-else class="text-muted" style="font-style:italic">Chưa kiểm</span>
            </template>
          </el-table-column>
          <el-table-column label="Ghi chú" min-width="140">
            <template #default="s">
              <span class="small">{{ s.row.inspectionNote || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="Đơn giá" width="130" align="right">
            <template #default="s">
              {{ formatPrice(s.row.costPrice) }}
            </template>
          </el-table-column>
          <el-table-column label="Thành tiền" width="130" align="right">
            <template #default="s">
              <span class="fw-bold">{{ formatPrice(s.row.totalPrice) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="po-detail-summary bg-light p-3 rounded">
          <div class="row g-3">
            <div class="col-md-8">
              <label class="text-muted x-small ls-wide fw-bold mb-1">GHI CHÚ</label>
              <p class="small text-main mb-0">{{ selectedPO.notes || 'Không có ghi chú' }}</p>
            </div>
            <div class="col-md-4 text-end">
              <div class="d-flex justify-content-between mb-1">
                <span class="text-muted small">Tiền hàng:</span>
                <span class="text-main fw-bold">{{ formatPrice(selectedPO.subtotal) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span class="text-muted small">Thuế:</span>
                <span class="text-main fw-bold">{{ formatPrice(selectedPO.taxAmount) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-muted small">Vận chuyển:</span>
                <span class="text-main fw-bold">{{ formatPrice(selectedPO.shippingFee) }}</span>
              </div>
              <div class="total-line pt-2 border-top d-flex justify-content-between">
                <span class="fw-800 text-main">TỔNG CỘNG:</span>
                <span class="fw-800 text-accent fs-5">{{ formatPrice(selectedPO.totalAmount) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-end p-4 border-top">
          <button class="lux-secondary-btn" @click="detailDialogVisible = false">ĐÓNG</button>
          <button class="lux-primary-btn" @click="printPO(selectedPO)">
            <i class="bi bi-printer me-2"></i>IN PHIẾU
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import purchaseOrderService from '../../../services/purchaseOrderService';
import supplierService from '../../../services/supplierService';
import api from '../../../services/axios';
import { ElMessage, ElMessageBox } from 'element-plus';

const route = useRoute();
const purchaseOrders = ref([]);
const loading = ref(false);
const filterStatus = ref('');
const filterPoNumber = ref('');
const filterSupplierId = ref(null);
const filterDateRange = ref(null);
const createDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const selectedPO = ref(null);
const submitting = ref(false);

// Form state
const activeSuppliers = ref([]);
const searchLoading = ref(false);
const searchResults = ref([]);
const selectedProductSearch = ref([]);
const productSearchRef = ref(null);

const poForm = ref({
  supplierId: null,
  expectedDeliveryDate: '',
  notes: '',
  items: [],
  subtotal: 0,
  taxRate: 0,
  taxAmount: 0,
  shippingFee: 0,
  totalAmount: 0 // Match use in calculation
});

const AUTOSAVE_KEY = 'sunny_po_draft';

// Watch for changes to autosave
watch(poForm, (newVal) => {
  if (newVal.items.length > 0 || newVal.supplierId || newVal.notes) {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(newVal));
  }
}, { deep: true });

const fetchActiveSuppliers = async () => {
  try {
    const res = await supplierService.getActiveSuppliers();
    console.log('Active suppliers fetched:', res.data);
    activeSuppliers.value = res.data || [];
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    ElMessage.error('Không thể tải danh sách nhà cung cấp hoạt động');
  }
};

const searchProducts = async (query) => {
  if (!query) {
    handleSearchFocus();
    return;
  }
  if (query.length < 1) return;
  searchLoading.value = true;
  try {
    const response = await api.get('/admin/products', { params: { search: query } });
    const results = [];
    
    response.data.forEach(product => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach(variant => {
          results.push({
            value: `v_${variant.id}`,
            label: `${product.name} - ${variant.size || ''} ${variant.color || ''}`,
            sku: variant.sku,
            id: product.id,
            variantId: variant.id,
            name: product.name,
            variantName: `${variant.size || ''} ${variant.color || ''}`,
            costPrice: product.costPrice || variant.price || 0,
            stockQuantity: variant.stockQuantity
          });
        });
      } else {
        results.push({
          value: `p_${product.id}`,
          label: product.name,
          sku: product.sku,
          id: product.id,
          variantId: null,
          name: product.name,
          variantName: null,
          costPrice: product.costPrice || product.price || 0,
          stockQuantity: product.stockQuantity
        });
      }
    });
    searchResults.value = results;
  } catch (error) {
    console.error('Search error');
  } finally {
    searchLoading.value = false;
  }
};

const handleSearchFocus = async () => {
  if (!searchResults.value.length || searchResults.value.some(r => r.stockQuantity >= 10)) {
     searchLoading.value = true;
     try {
       const response = await api.get('/admin/products/low-stock', { params: { threshold: 10 } });
       const results = [];
       response.data.forEach(product => {
         if (product.variants && product.variants.length > 0) {
           product.variants.forEach(variant => {
             if (variant.stockQuantity < 10) {
               results.push({
                 value: `v_${variant.id}`,
                 label: `${product.name} - ${variant.size || ''} ${variant.color || ''}`,
                 sku: variant.sku,
                 id: product.id,
                 variantId: variant.id,
                 name: product.name,
                 variantName: `${variant.size || ''} ${variant.color || ''}`,
                 costPrice: product.costPrice || variant.price || 0,
                 stockQuantity: variant.stockQuantity
               });
             }
           });
         } else if (product.stockQuantity < 10) {
           results.push({
             value: `p_${product.id}`,
             label: product.name,
             sku: product.sku,
             id: product.id,
             variantId: null,
             name: product.name,
             variantName: null,
             costPrice: product.costPrice || product.price || 0,
             stockQuantity: product.stockQuantity
           });
         }
       });
       searchResults.value = results;
     } catch (error) {
       console.error('Low stock fetch error');
     } finally {
       searchLoading.value = false;
     }
  }
};

const addProductToItems = (valArray) => {
  if (!Array.isArray(valArray)) return;

  // Add newly selected items
  valArray.forEach(val => {
    const existingItem = poForm.value.items.find(i => 
      val === (i.productVariantId ? `v_${i.productVariantId}` : `p_${i.productId}`)
    );
    if (!existingItem) {
      const item = searchResults.value.find(i => i.value === val);
      if (item) {
        poForm.value.items.push({
          productId: item.id,
          productVariantId: item.variantId,
          productName: item.label,
          sku: item.sku,
          quantity: 1,
          costPrice: item.costPrice
        });
      }
    }
  });

  // Remove unselected items
  poForm.value.items = poForm.value.items.filter(i => {
    const val = i.productVariantId ? `v_${i.productVariantId}` : `p_${i.productId}`;
    return valArray.includes(val);
  });

  calculateTotals();
};

const removeItem = (index) => {
  const item = poForm.value.items[index];
  const valToRemove = item.productVariantId ? `v_${item.productVariantId}` : `p_${item.productId}`;
  
  selectedProductSearch.value = selectedProductSearch.value.filter(val => val !== valToRemove);
  
  poForm.value.items.splice(index, 1);
  calculateTotals();
};

const calculateTotals = () => {
  let sub = 0;
  poForm.value.items.forEach(item => {
    sub += (item.quantity * item.costPrice);
  });
  poForm.value.subtotal = sub;
  poForm.value.taxAmount = sub * (poForm.value.taxRate / 100);
  poForm.value.totalAmount = sub + poForm.value.taxAmount + (poForm.value.shippingFee || 0);
};

const resetPOForm = () => {
  poForm.value = {
    supplierId: null,
    expectedDeliveryDate: '',
    notes: '',
    items: [],
    subtotal: 0,
    taxRate: 0,
    taxAmount: 0,
    shippingFee: 0,
    totalAmount: 0
  };
  searchResults.value = [];
  selectedProductSearch.value = [];
};

const submitPO = async () => {
  if (!poForm.value.supplierId) {
    ElMessage.warning('Vui lòng chọn nhà cung cấp');
    return;
  }
  if (poForm.value.items.length === 0) {
    ElMessage.warning('Vui lòng thêm ít nhất một sản phẩm');
    return;
  }

  submitting.value = true;
  try {
    // Correct payload for backend
    const payload = {
      supplierId: poForm.value.supplierId,
      expectedDeliveryDate: poForm.value.expectedDeliveryDate || null,
      notes: poForm.value.notes,
      totalAmount: poForm.value.totalAmount, // Backend calculates, but DTO might have it
      subtotal: poForm.value.subtotal,
      taxAmount: poForm.value.taxAmount,
      shippingFee: poForm.value.shippingFee,
      items: poForm.value.items.map(i => ({
        productId: i.productId,
        productVariantId: i.productVariantId,
        quantity: i.quantity,
        costPrice: i.costPrice
      }))
    };

    await purchaseOrderService.createPurchaseOrder(payload);
    ElMessage.success('Tạo phiếu nhập hàng thành công (Trạng thái: Đang đặt hàng)');
    localStorage.removeItem(AUTOSAVE_KEY); // Clear draft
    createDialogVisible.value = false;
    fetchPurchaseOrders();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra khi tạo phiếu');
  } finally {
    submitting.value = false;
  }
};

const openCreateDialog = async () => {
  const savedDraft = localStorage.getItem(AUTOSAVE_KEY);
  
  if (savedDraft) {
    try {
      const draft = JSON.parse(savedDraft);
      if (draft.items && draft.items.length > 0) {
        await ElMessageBox.confirm(
          'Bạn có một bản nháp chưa hoàn thành. Bạn có muốn tiếp tục chỉnh sửa bản nháp này không?',
          'Khôi phục bản nháp',
          {
            confirmButtonText: 'Tiếp tục',
            cancelButtonText: 'Xóa nháp & Tạo mới',
            type: 'info'
          }
        ).then(() => {
          poForm.value = draft;
          selectedProductSearch.value = draft.items.map(i => i.productVariantId ? `v_${i.productVariantId}` : `p_${i.productId}`);
          searchResults.value = draft.items.map(i => ({
             value: i.productVariantId ? `v_${i.productVariantId}` : `p_${i.productId}`,
             label: i.productName,
             sku: i.sku,
             id: i.productId,
             variantId: i.productVariantId,
             name: i.productName,
             costPrice: i.costPrice
          }));
        }).catch(() => {
          localStorage.removeItem(AUTOSAVE_KEY);
          resetPOForm();
        });
      } else {
        resetPOForm();
      }
    } catch (e) {
      resetPOForm();
    }
  } else {
    resetPOForm();
  }
  
  await fetchActiveSuppliers();
  createDialogVisible.value = true;
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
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
    'RECEIVED': 'info',
    'CANCELLED': 'danger'
  };
  return map[status] || 'info';
};

const getStatusIcon = (status) => {
  const map = {
    'DRAFT': 'bi bi-clock-history',
    'INSPECTING': 'bi bi-search',
    'CONFIRMED': 'bi bi-check-circle',
    'RECEIVED': 'bi bi-box-seam',
    'CANCELLED': 'bi bi-x-circle'
  };
  return map[status] || 'bi bi-question-circle';
};

const getStatusText = (status) => {
  const map = {
    'DRAFT': 'ĐANG ĐẶT HÀNG',
    'INSPECTING': 'KIỂM HÀNG',
    'CONFIRMED': 'ĐÃ NHẬP KHO',
    'RECEIVED': 'ĐÃ NHẬN HÀNG',
    'CANCELLED': 'ĐÃ HỦY'
  };
  return map[status] || status;
};

const fetchPurchaseOrders = async () => {
  loading.value = true;
  try {
    const params = {};
    if (filterStatus.value) params.status = filterStatus.value;
    if (filterPoNumber.value) params.poNumber = filterPoNumber.value;
    if (filterSupplierId.value) params.supplierId = filterSupplierId.value;
    if (filterDateRange.value && filterDateRange.value.length === 2) {
      params.startDate = filterDateRange.value[0];
      params.endDate = filterDateRange.value[1];
    }
    
    const response = await purchaseOrderService.getAllPurchaseOrders(params);
    purchaseOrders.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách phiếu nhập hàng');
  } finally {
    loading.value = false;
  }
};

const receivePO = (po) => {
  ElMessageBox.confirm(
    `Xác nhận đã nhận hàng cho phiếu ${po.poNumber}? Trạng thái sẽ chuyển sang KIỂM HÀNG.`,
    'Xác nhận nhận hàng',
    {
      type: 'info',
      confirmButtonText: 'XÁC NHẬN',
      cancelButtonText: 'QUAY LẠI'
    }
  ).then(async () => {
    try {
      await purchaseOrderService.receivePurchaseOrder(po.id);
      ElMessage.success('Đã cập nhật trạng thái: KIỂM HÀNG');
      fetchPurchaseOrders();
    } catch (error) {
      ElMessage.error('Không thể cập nhật trạng thái');
    }
  }).catch(() => {});
};

const viewDetails = async (po) => {
  loading.value = true;
  try {
    const response = await purchaseOrderService.getPurchaseOrderById(po.id);
    selectedPO.value = response.data;
    detailDialogVisible.value = true;
  } catch (error) {
    ElMessage.error('Không thể tải chi tiết phiếu nhập hàng');
  } finally {
    loading.value = false;
  }
};

const confirmPO = (po) => {
  ElMessageBox.confirm(
    `Xác nhận phiếu nhập hàng ${po.poNumber}? Hành động này sẽ cập nhật tồn kho!`,
    'Xác nhận',
    {
      type: 'warning',
      confirmButtonText: 'XÁC NHẬN',
      cancelButtonText: 'HỦY'
    }
  ).then(async () => {
    try {
      await purchaseOrderService.confirmPurchaseOrder(po.id);
      ElMessage.success('Đã xác nhận phiếu nhập hàng và cập nhật tồn kho');
      fetchPurchaseOrders();
    } catch (error) {
      ElMessage.error('Không thể xác nhận phiếu');
    }
  }).catch(() => {});
};

const cancelPO = (po) => {
  ElMessageBox.confirm(`Hủy phiếu nhập hàng ${po.poNumber}?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'HỦY PHIẾU',
    cancelButtonText: 'QUAY LẠI'
  }).then(async () => {
    try {
      await purchaseOrderService.cancelPurchaseOrder(po.id);
      ElMessage.success('Đã hủy phiếu nhập hàng');
      fetchPurchaseOrders();
    } catch (error) {
      ElMessage.error('Không thể hủy phiếu');
    }
  }).catch(() => {});
};

const printPO = async (po) => {
  try {
    const response = await purchaseOrderService.getPrintableHTML(po.id);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(response.data);
    printWindow.document.close();
  } catch (error) {
    ElMessage.error('Không thể in phiếu');
  }
};

onMounted(() => {
  if (route.query.search) {
    filterPoNumber.value = route.query.search;
  }
  fetchPurchaseOrders();
  fetchActiveSuppliers();
});

watch(() => route.query.search, (newSearch) => {
  if (newSearch !== undefined) {
    filterPoNumber.value = newSearch || '';
    fetchPurchaseOrders();
  }
});
</script>

<style scoped>
.admin-purchase-orders-lux {
  padding: 2rem;
  background: #fcfcfc;
  min-height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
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
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.75rem; }

.lux-action-btn {
  background: #1a1a1a !important;
  border: none !important;
  border-radius: 12px !important;
  padding: 1rem 2rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.lux-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
  background: #333 !important;
}

.lux-data-card {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.05);
}

.stat-pill-lux {
  display: flex;
  flex-direction: column;
  padding: 0.6rem 1.25rem;
  border-radius: 12px;
  min-width: 120px;
}

.stat-pill-lux.info { background: #f0f4ff; color: #0052cc; }
.stat-pill-lux.success { background: #e6fffa; color: #00875a; }
.stat-pill-lux.warning { background: #fff8e1; color: #ff9800; }

.stat-pill-lux .label { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.05em; opacity: 0.7; }
.stat-pill-lux .value { font-size: 1.1rem; font-weight: 800; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important;
  color: #1a1a1a !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  font-size: 0.75rem !important;
  letter-spacing: 0.05em !important;
  padding: 1.25rem 0 !important;
}

.sku-tag-lux {
  font-family: 'JetBrains Mono', monospace;
  background: #f1f3f5;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #495057;
  font-weight: 700;
  display: inline-block;
}

.lux-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.025em;
  white-space: nowrap;
}

.lux-status-badge.success { background: rgba(40, 167, 69, 0.1); color: #28a745; }
.lux-status-badge.warning { background: rgba(255, 152, 0, 0.1); color: #ff9800; }
.lux-status-badge.info { background: rgba(33, 150, 243, 0.1); color: #2196f3; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.lux-icon-btn.primary {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.lux-icon-btn.primary:hover {
  background: #28a745;
  color: white;
}

.lux-icon-btn.success {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.lux-icon-btn.success:hover {
  background: #28a745;
  color: white;
}

.lux-icon-btn.info {
  background: rgba(33, 150, 243, 0.1);
  color: #2196f3;
}

.lux-icon-btn.info:hover {
  background: #2196f3;
  color: white;
}

.lux-icon-btn.danger {
  background: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.lux-icon-btn.danger:hover {
  background: #dc3545;
  color: white;
}

.lux-secondary-btn {
  background: #f8f9fa;
  color: #1a1a1a;
  border: 1px solid #dee2e6;
  padding: 0.75rem 2rem;
  border-radius: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-secondary-btn:hover {
  background: #e9ecef;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in;
}

.po-form-container {
  max-height: 80vh;
  overflow-y: auto;
  padding-right: 10px;
}

.po-form-container::-webkit-scrollbar {
  width: 5px;
}

.po-form-container::-webkit-scrollbar-thumb {
  background: #eee;
  border-radius: 10px;
}

.btn-remove-item {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  border-radius: 5px;
  transition: all 0.2s;
}

.btn-remove-item:hover {
  background: rgba(220, 53, 69, 0.1);
}

.po-items-table-wrap {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #eee;
}

.lux-product-search :deep(.el-input__wrapper) {
  padding: 8px 15px !important;
  border-radius: 12px !important;
}

.po-summary-box {
  border: 1px solid rgba(0,0,0,0.05);
  background: #fafafa !important;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
