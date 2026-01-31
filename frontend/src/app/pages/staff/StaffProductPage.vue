<template>
  <div class="staff-products-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-boxes text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Kho Hàng Trực Tuyến</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý Tồn Kho & Trạng Thái Trưng Bày</p>
        </div>
        
        <div class="header-actions">
          <div class="search-input-lux">
            <i class="bi bi-search search-icon"></i>
            <input 
              v-model="search" 
              type="text" 
              placeholder="Tìm sản phẩm nhanh..." 
              class="lux-input-field"
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Stats Cards -->
    <div class="row g-4 mb-5">
      <div class="col-md-4" v-for="stat in productStats" :key="stat.label">
        <div class="lux-data-card p-4 h-100">
          <div class="d-flex align-items-center gap-3">
            <div class="stat-icon-lux" :class="stat.bgClass">
              <el-icon :size="24" :color="stat.iconColor"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-detail-lux">
              <span class="label text-muted x-small fw-800 ls-wide text-uppercase">{{ stat.label }}</span>
              <h3 class="value fw-800 text-main mb-0">{{ stat.value }}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table Section -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="filteredProducts"
          v-loading="loading"
          style="width: 100%"
          class="lux-premium-table"
        >
          <el-table-column label="SẢN PHẨM" min-width="300">
            <template #default="scope">
              <div class="product-cell-lux d-flex align-items-center gap-3 py-2">
                <div class="product-avatar-lux">
                  <img :src="scope.row.imageUrl || '/placeholder.png'" class="product-img" alt="product" />
                  <div class="img-overlay"></div>
                </div>
                <div class="product-meta">
                  <span class="sku-tag-lux mb-1">{{ scope.row.sku }}</span>
                  <h6 class="fw-800 text-main mb-0">{{ scope.row.name }}</h6>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="QUẢN LÝ TỒN KHO" width="200" align="center">
            <template #default="scope">
              <div class="stock-manager-lux d-flex flex-column align-items-center gap-2">
                <el-input-number 
                  v-model="scope.row.stockQuantity" 
                  :min="0" 
                  size="small"
                  class="lux-number-input"
                  @change="updateStock(scope.row)"
                />
                <span v-if="scope.row.stockQuantity <= 5 && scope.row.stockQuantity > 0" class="lux-alert-pill warning">SẮP HẾT</span>
                <span v-else-if="scope.row.stockQuantity === 0" class="lux-alert-pill danger">HẾT HÀNG</span>
                <span v-else class="lux-alert-pill success">CÒN HÀNG</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRƯNG BÀY" width="150" align="center">
            <template #default="scope">
              <div class="lux-switch-wrap">
                <el-switch 
                  v-model="scope.row.isActive" 
                  @change="updateActiveStatus(scope.row)"
                  active-color="#28a745"
                />
                <span class="d-block x-small fw-700 mt-1" :class="scope.row.isActive ? 'text-success' : 'text-muted'">
                  {{ scope.row.isActive ? 'HIỆN' : 'ẨN' }}
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="CẬP NHẬT CUỐI" width="200" align="center">
            <template #default="scope">
              <div class="text-muted smaller fw-600 ls-tight">
                {{ scope.row.updatedAt ? formatDate(scope.row.updatedAt) : 'Vừa mới đây' }}
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../../services/axios';
import { Search, Goods, Warning, CircleCheck } from '@element-plus/icons-vue';
import Swal from 'sweetalert2';
import { ElMessage } from 'element-plus';

const products = ref([]);
const loading = ref(false);
const search = ref('');

const fetchProducts = async () => {
  loading.value = true;
  try {
    const response = await api.get('/staff/products');
    products.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải kho hàng');
  } finally {
    loading.value = false;
  }
};

const filteredProducts = computed(() => {
  if (!search.value) return products.value;
  const s = search.value.toLowerCase();
  return products.value.filter(p => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
});

const productStats = computed(() => [
  { label: 'Tổng sản phẩm', value: products.value.length, icon: Goods, bgClass: 'bg-primary-soft', iconColor: '#0052cc' },
  { label: 'Sắp hết hàng', value: products.value.filter(p => p.stockQuantity <= 5 && p.stockQuantity > 0).length, icon: Warning, bgClass: 'bg-warning-soft', iconColor: '#ffab00' },
  { label: 'Hết hàng', value: products.value.filter(p => p.stockQuantity === 0).length, icon: CircleCheck, bgClass: 'bg-danger-soft', iconColor: '#de350b' }
]);

const updateStock = async (product) => {
  try {
    await api.patch(`/staff/products/${product.id}/stock`, { stockQuantity: product.stockQuantity });
    ElMessage.success({ message: `Cập nhật tồn kho #${product.sku} thành công`, duration: 2000 });
  } catch (error) {
    ElMessage.error('Cập nhật tồn kho thất bại');
  }
};

const updateActiveStatus = async (product) => {
  try {
    await api.patch(`/staff/products/${product.id}/active`, { isActive: product.isActive });
    Swal.fire({
      title: product.isActive ? 'Đã kích hoạt trưng bày' : 'Đã tạm ẩn sản phẩm',
      icon: 'success',
      toast: true,
      position: 'top-end',
      timer: 2000,
      showConfirmButton: false,
      background: '#1a1a1a',
      color: '#fff'
    });
  } catch (error) {
    ElMessage.error('Không thể thay đổi trạng thái');
    product.isActive = !product.isActive;
  }
};

const formatDate = (d) => new Date(d).toLocaleDateString('vi-VN');

onMounted(fetchProducts);
</script>

<style scoped>
.staff-products-lux {
  padding: 2rem;
  background: #fdfdfd;
  min-height: 100vh;
}

.title-icon-lux {
  width: 48px; height: 48px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 1.5rem;
}

.bg-accent-soft { background: rgba(0, 82, 204, 0.1); }
.text-accent { color: #0052cc; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.025em; }
.ls-wide { letter-spacing: 0.05em; }
.smaller { font-size: 0.85rem; }
.x-small { font-size: 0.65rem; }

.search-input-lux { position: relative; width: 320px; }
.search-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #adb5bd; }
.lux-input-field {
  width: 100%; padding: 0.75rem 1rem 0.75rem 3rem; border: 1px solid #eee;
  border-radius: 12px; background: white; font-size: 0.9rem; transition: all 0.3s;
}
.lux-input-field:focus { border-color: #0052cc; box-shadow: 0 0 0 4px rgba(0,82,204,0.05); outline: none; }

.lux-data-card {
  background: white; border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05);
}

.stat-icon-lux {
  width: 56px; height: 56px; border-radius: 18px;
  display: flex; align-items: center; justify-content: center;
}
.bg-primary-soft { background: rgba(0, 82, 204, 0.1); }
.bg-warning-soft { background: rgba(255, 171, 0, 0.1); }
.bg-danger-soft { background: rgba(222, 53, 11, 0.1); }

.stat-detail-lux .value { font-size: 1.75rem; color: #1a1a1a; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important; color: #1a1a1a !important; font-weight: 800 !important;
  text-transform: uppercase !important; font-size: 0.75rem !important; padding: 1.25rem 0 !important;
}

.product-avatar-lux {
  width: 54px; height: 54px; border-radius: 10px; overflow: hidden; position: relative; border: 1px solid #eee;
}
.product-img { width: 100%; height: 100%; object-fit: cover; }
.sku-tag-lux {
  font-family: 'JetBrains Mono', monospace; background: #f1f3f5;
  padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.65rem; color: #495057; display: inline-block;
}

.lux-alert-pill {
  padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.65rem; font-weight: 900; letter-spacing: 0.05em;
}
.lux-alert-pill.success { background: #e3fcef; color: #006644; }
.lux-alert-pill.warning { background: #fffae6; color: #826a00; }
.lux-alert-pill.danger { background: #ffebe6; color: #bf2600; }

.lux-number-input :deep(.el-input__wrapper) { border-radius: 10px !important; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
</style>
