<template>
  <div class="staff-products container-fluid">
    <div class="row g-4 mb-4">
      <div class="col-md-4" v-for="stat in productStats" :key="stat.label">
        <div class="card border-0 shadow-sm rounded-3">
          <div class="card-body d-flex align-items-center p-4">
            <div :class="['rounded-circle p-3 me-3', stat.bgClass]">
              <el-icon :size="24" :color="stat.iconColor"><component :is="stat.icon" /></el-icon>
            </div>
            <div>
              <div class="text-secondary small fw-bold text-uppercase">{{ stat.label }}</div>
              <div class="h3 mb-0 fw-bold">{{ stat.value }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-3 overflow-hidden">
      <div class="card-header bg-white p-4 border-0">
         <div class="d-flex justify-content-between align-items-center">
            <h4 class="mb-0 fw-bold">Kho hàng & Trạng thái sản phẩm</h4>
            <el-input 
              v-model="search" 
              placeholder="Tìm kiếm sản phẩm..." 
              style="width: 300px" 
              class="rounded-pill"
              :prefix-icon="Search"
            />
         </div>
      </div>
      <div class="card-body p-0">
        <el-table :data="filteredProducts" v-loading="loading" style="width: 100%" stripe>
          <el-table-column label="Sản phẩm" min-width="250">
            <template #default="scope">
              <div class="d-flex align-items-center">
                <el-avatar :size="48" shape="square" icon="Picture" />
                <div class="ms-3">
                  <div class="fw-bold">{{ scope.row.name }}</div>
                  <div class="text-secondary small">SKU: {{ scope.row.sku }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="Số lượng tồn" width="200">
            <template #default="scope">
              <div class="d-flex align-items-center">
                 <el-input-number 
                    v-model="scope.row.stockQuantity" 
                    :min="0" 
                    size="small"
                    @change="updateStock(scope.row)"
                 />
                 <el-tag 
                    v-if="scope.row.stockQuantity <= 5" 
                    type="danger" 
                    size="small" 
                    class="ms-2"
                 >Sắp hết</el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="Hiện hữu" width="150" align="center">
            <template #default="scope">
              <el-switch 
                v-model="scope.row.isActive" 
                @change="updateActiveStatus(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="Ghi chú" width="200">
            <template #default="scope">
               <span v-if="scope.row.stockQuantity > 0" class="text-success small">Còn hàng</span>
               <span v-else class="text-danger small fw-bold">Hết hàng</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { Search, Goods, Warning, CircleCheck } from '@element-plus/icons-vue';
import Swal from 'sweetalert2';

const products = ref([]);
const loading = ref(false);
const search = ref('');

const fetchProducts = async () => {
  loading.value = true;
  try {
    const response = await axios.get('http://localhost:8080/api/staff/products');
    products.value = response.data;
  } catch (error) {
    console.error('Lỗi khi tải sản phẩm:', error);
  } finally {
    loading.value = false;
  }
};

const filteredProducts = computed(() => {
  if (!search.value) return products.value;
  return products.value.filter(p => 
    p.name.toLowerCase().includes(search.value.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.value.toLowerCase())
  );
});

const productStats = computed(() => [
  { label: 'Tổng sản phẩm', value: products.value.length, icon: Goods, bgClass: 'bg-primary-subtle', iconColor: '#0d6efd' },
  { label: 'Sắp hết hàng', value: products.value.filter(p => p.stockQuantity <= 5 && p.stockQuantity > 0).length, icon: Warning, bgClass: 'bg-warning-subtle', iconColor: '#ffc107' },
  { label: 'Hết hàng', value: products.value.filter(p => p.stockQuantity === 0).length, icon: CircleCheck, bgClass: 'bg-danger-subtle', iconColor: '#dc3545' }
]);

const updateStock = async (product) => {
  try {
    await axios.patch(`http://localhost:8080/api/staff/products/${product.id}/stock`, { stockQuantity: product.stockQuantity });
    // Soft notify
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể cập nhật số lượng', 'error');
  }
};

const updateActiveStatus = async (product) => {
  try {
    await axios.patch(`http://localhost:8080/api/staff/products/${product.id}/active`, { isActive: product.isActive });
    Swal.fire({
        title: product.isActive ? 'Đã hiện sản phẩm' : 'Đã ẩn sản phẩm',
        icon: 'success',
        toast: true,
        position: 'top-end',
        timer: 2000,
        showConfirmButton: false
    });
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể cập nhật trạng thái', 'error');
    product.isActive = !product.isActive; // Revert
  }
};

onMounted(fetchProducts);
</script>

<style scoped>
.staff-products {
    min-height: 80vh;
}
</style>
