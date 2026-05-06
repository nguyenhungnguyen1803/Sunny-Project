<template>
  <div class="admin-products-lux animate-fade-in">
    <!-- Page Header Cluster -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-box-seam text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Kho Sản Phẩm</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Quản Lý & Theo Dõi Tồn Kho Hệ Thống</p>
        </div>
        
        <div class="header-actions">
          <el-button type="primary" @click="openAddDialog" class="lux-action-btn pulse">
            <i class="bi bi-plus-lg me-2"></i>
            THÊM SẢN PHẨM MỚI
          </el-button>
        </div>
      </div>
    </div>

    <!-- Search & Filter Area -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="filter-bar-lux">
          <div class="filter-controls-lux">
            <div class="search-input-lux filter-control-item">
              <i class="bi bi-search search-icon"></i>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Tìm sản phẩm theo tên, SKU..."
                @input="handleSearch"
                class="lux-input-field"
              >
            </div>

            <el-select
              v-model="filterCategoryId"
              placeholder="Tất cả danh mục"
              clearable
              @change="handleSearch"
              class="lux-select-filter filter-control-item"
            >
              <el-option
                v-for="cat in hierarchicalCategories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
              >
                <span :style="{ paddingLeft: cat.parentId ? '20px' : '0', fontWeight: cat.parentId ? '400' : '700' }">
                  {{ cat.parentId ? '└─ ' : '' }}{{ cat.name }}
                </span>
              </el-option>
            </el-select>

            <div class="sale-filter-lux filter-control-item">
              <span class="sale-filter-label">Đang sale</span>
              <el-switch v-model="filterOnSale" @change="handleSearch" active-color="#28a745" />
            </div>
          </div>

          <div class="filter-stats-lux">
            <div class="stat-pill-lux info">
              <span class="label">TỔNG CỘNG</span>
              <span class="value">{{ filteredProductsList.length }}</span>
            </div>
            <div class="stat-pill-lux success">
              <span class="label">SẴN SÀNG</span>
              <span class="value">{{ filteredProductsList.filter(p => p.stockQuantity > 0).length }}</span>
            </div>
            <div class="stat-pill-lux danger">
              <span class="label">HẾT HÀNG</span>
              <span class="value">{{ filteredProductsList.filter(p => !p.stockQuantity).length }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Table Section -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="paginatedProducts"
          v-loading="loading"
          style="width: 100%"
          :empty-text="'Không tìm thấy sản phẩm nào'"
          class="lux-premium-table"
        >
          <el-table-column label="THÔNG TIN CHI TIẾT" min-width="350">
            <template #default="scope">
              <div class="product-cell-lux d-flex align-items-center gap-4 py-2">
                <div class="product-img-wrap-lux">
                  <img :src="scope.row.imageUrl || '/placeholder.png'" class="product-img" alt="product" />
                  <div class="img-overlay"></div>
                </div>
                <div class="product-meta-lux">
                  <span class="sku-tag-lux mb-1">{{ scope.row.sku }}</span>
                  <h6 class="fw-800 text-main mb-1">{{ scope.row.name }}</h6>
                  <span class="text-muted x-small ls-wide text-uppercase">{{ scope.row.brand || 'No Brand' }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="PHÂN LOẠI" width="220">
            <template #default="scope">
              <div class="d-flex flex-wrap gap-1">
                <span v-for="catId in (scope.row.categoryIds || [scope.row.categoryId])" :key="catId" class="category-tag-lux">
                  {{ getCategoryName(catId) }}
                </span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="GIÁ NIÊM YẾT" width="180" align="right">
            <template #default="scope">
              <div class="price-cell-lux text-end">
                <div class="fw-800 text-main">{{ formatPrice(scope.row.price) }}</div>
                <div v-if="scope.row.salePrice" class="sale-indicator text-accent x-small fw-bold">
                  SALE: {{ formatPrice(scope.row.salePrice) }}
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TỒN KHO" width="150" align="center">
            <template #default="scope">
              <div class="stock-cell-lux">
                <span class="fw-800 text-main d-block">{{ scope.row.stockQuantity || 0 }}</span>
                <div class="stock-progress-lux">
                  <div class="progress-bar" :style="{ width: Math.min(scope.row.stockQuantity, 100) + '%', background: scope.row.stockQuantity < 10 ? '#ff4d4f' : '#28a745' }"></div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="180" align="center">
            <template #default="scope">
              <span class="lux-status-badge" :class="getProductStatus(scope.row).type">
                <i :class="getProductStatus(scope.row).icon"></i>
                {{ getProductStatus(scope.row).text }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="140" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip content="Chỉnh sửa" placement="top" effect="dark">
                  <button class="lux-icon-btn primary" @click="openEditDialog(scope.row)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </el-tooltip>
                <el-tooltip content="Xóa" placement="top" effect="dark">
                  <button class="lux-icon-btn danger" @click="handleDelete(scope.row)">
                    <i class="bi bi-trash3"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="d-flex justify-content-end mt-4 p-3 border-top">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="filteredProductsList.length"
            class="lux-pagination"
          />
        </div>
      </div>
    </div>

    <!-- Add/Edit Product Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? 'CẬP NHẬT SẢN PHẨM' : 'TẠO SẢN PHẨM MỚI'"
      width="1000px"
      class="lux-premium-dialog"
      :show-close="true"
      destroy-on-close
    >
      <div class="dialog-scroll-area p-2">
        <el-form
          :model="productForm"
          :rules="formRules"
          ref="productFormRef"
          label-position="top"
          class="lux-form-grid"
        >
          <div class="lux-step-indicator mb-4 d-flex justify-content-center gap-4">
            <div :class="['step-item-lux', currentStep === 1 ? 'active' : 'passed']" @click="currentStep = 1">
              <div class="step-circle">1</div>
              <span class="step-label">Thông tin cơ bản</span>
            </div>
            <div :class="['step-item-lux', currentStep === 2 ? 'active' : 'pending']" @click="currentStep = 2">
              <div class="step-circle">2</div>
              <span class="step-label">Giá & Biến thể</span>
            </div>
          </div>

          <!-- STEP 1: THÔNG TIN CƠ BẢN -->
          <div v-show="currentStep === 1" class="row g-4">
            <!-- Left Panel: Content -->
            <div class="col-lg-8">
              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">THÔNG TIN CƠ BẢN</h6>
                  <p class="text-muted x-small ls-wide">Tên sản phẩm, mã định danh và mô tả</p>
                </div>
                
                <el-form-item label="Tên sản phẩm" prop="name" class="lux-form-item">
                  <el-input v-model="productForm.name" placeholder="Ví dụ: Luxury Silk Shirt v2..." />
                </el-form-item>

                <el-form-item label="Thương hiệu" class="lux-form-item">
                  <el-input v-model="productForm.brand" placeholder="Ví dụ: Dior, Chanel, Gucci..." />
                </el-form-item>

                <div class="row g-3">
                  <div class="col-md-6">
                    <el-form-item label="Mã Sản Phẩm" prop="sku" class="lux-form-item">
                      <el-input v-model="productForm.sku" placeholder="SUNNY-XXX-XX" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Danh mục (Chọn nhiều)" prop="categoryIds" class="lux-form-item">
                      <el-select 
                        v-model="productForm.categoryIds" 
                        multiple 
                        collapse-tags
                        collapse-tags-tooltip
                        placeholder="Chọn các danh mục..."
                        style="width: 100%"
                      >
                        <el-option
                          v-for="cat in hierarchicalCategories"
                          :key="cat.id"
                          :label="cat.name"
                          :value="cat.id"
                        >
                          <span :style="{ paddingLeft: cat.parentId ? '20px' : '0', fontWeight: cat.parentId ? '400' : '700' }">
                            {{ cat.parentId ? '└─ ' : '' }}{{ cat.name }}
                          </span>
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </div>
                </div>

                <el-form-item label="Mô tả" class="lux-form-item">
                  <el-input
                    v-model="productForm.description"
                    type="textarea"
                    rows="4"
                    placeholder="Viết mô tả cuốn hút cho sản phẩm này..."
                  />
                </el-form-item>

                <el-form-item label="Chất liệu & Bảo quản" class="lux-form-item">
                  <el-input
                    v-model="productForm.materialAndCare"
                    type="textarea"
                    rows="3"
                    placeholder="Thông tin về chất liệu và cách bảo quản..."
                  />
                </el-form-item>


              </div>
            </div>

            <!-- Right Panel (Step 1): Visuals & Tags -->
            <div class="col-lg-4">
              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">HÌNH ẢNH HIỂN THỊ</h6>
                  <p class="text-muted x-small ls-wide">Hình đầu tiên là ảnh mặc định của sản phẩm</p>
                </div>

                <!-- Sortable image rows -->
                <div
                  v-for="(url, index) in productForm.imageUrls"
                  :key="index"
                  class="img-row-lux mb-2"
                  :class="{ 'is-primary-row': index === 0 }"
                >
                  <!-- Thumbnail -->
                  <div class="img-thumb-wrap">
                    <img :src="url || '/placeholder.png'" class="img-thumb" alt="thumb" />
                    <span v-if="index === 0" class="primary-dot-badge">PRIMARY</span>
                  </div>

                  <!-- URL input -->
                  <el-input v-model="productForm.imageUrls[index]" size="small" placeholder="URL hình ảnh..." class="flex-1" />

                  <!-- Controls -->
                  <div class="img-controls d-flex flex-column gap-1">
                    <button type="button" class="move-btn" :disabled="index === 0" @click="moveImageUp(index)" title="Di chuyển lên">
                      <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="move-btn" :disabled="index === productForm.imageUrls.length - 1" @click="moveImageDown(index)" title="Di chuyển xuống">
                      <i class="bi bi-chevron-down"></i>
                    </button>
                  </div>

                  <!-- Delete -->
                  <button type="button" v-if="productForm.imageUrls.length > 1" class="lux-icon-btn danger x-small-btn" @click="removeImageUrl(index)">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>

                <el-button link type="primary" size="small" class="mt-2 fw-bold ls-wide" @click="addImageUrl">+ THÊM HÌNH ẢNH</el-button>
              </div>

              <div class="form-section-lux">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">TRẠNG THÁI & HIỂN THỊ</h6>
                </div>
                <div class="lux-switch-group">
                  <div class="switch-item-lux d-flex justify-content-between align-items-center">
                    <span class="x-small fw-bold ls-wide text-uppercase">Hoạt Động</span>
                    <el-switch v-model="productForm.isActive" active-color="#28a745" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- STEP 2: GIÁ & THUỘC TÍNH (Luôn chiếm toàn dòng) -->
          <div v-show="currentStep === 2" class="row g-4">
            <div class="col-12">

              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3">
                  <h6 class="fw-800 text-main mb-1">GIÁ & TỒN KHO</h6>
                  <p class="text-muted x-small ls-wide">Thiết lập tài chính cho sản phẩm</p>
                </div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <el-form-item label="Giá Niêm Yết" prop="price" class="lux-form-item">
                      <el-input-number v-model="productForm.price" :min="0" style="width: 100%" :controls="false" />
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Giá Sale (Tùy chọn)" class="lux-form-item">
                      <el-input-number 
                        v-model="productForm.salePrice" 
                        :min="0" 
                        style="width: 100%" 
                        :controls="false" 
                        :readonly="productForm.variants.length > 0"
                        :style="productForm.variants.length > 0 ? 'pointer-events: none; opacity: 0.9;' : ''"
                      />
                      <div class="text-muted x-small mt-1">
                        <i class="bi bi-info-circle me-1"></i> 
                        <span v-if="productForm.variants.length > 0">Tự động lấy giá sale thấp nhất</span>
                        <span v-else>Nhập thủ công (sẽ tự động tính nếu có biến thể)</span>
                      </div>
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Số Lượng Hiện Có" prop="stockQuantity" class="lux-form-item">
                      <el-input-number 
                        v-model="productForm.stockQuantity" 
                        :min="0" 
                        style="width: 100%" 
                        :readonly="productForm.variants.length > 0"
                        :style="productForm.variants.length > 0 ? 'pointer-events: none; opacity: 0.9;' : ''"
                      />
                      <div class="text-muted x-small mt-1">
                        <i class="bi bi-info-circle me-1"></i> 
                        <span v-if="productForm.variants.length > 0">Tự động tính từ các biến thể</span>
                        <span v-else>Nhập thủ công (sẽ tự động tính nếu có biến thể)</span>
                      </div>
                    </el-form-item>
                  </div>
                  <div class="col-md-6">
                    <el-form-item label="Mức Cảnh Báo" class="lux-form-item">
                      <el-input-number v-model="productForm.minStockLevel" :min="0" style="width: 100%" />
                    </el-form-item>
                  </div>
                </div>
              </div>

              <div class="form-section-lux mb-4">
                <div class="section-header-lux mb-3 d-flex justify-content-between align-items-end">
                  <div>
                    <h6 class="fw-800 text-main mb-1">THUỘC TÍNH SẢN PHẨM</h6>
                    <p class="text-muted x-small ls-wide">Kích thước, Màu sắc & Chất liệu</p>
                  </div>
                  <div class="d-flex gap-1 mb-1">
                    <el-button-group size="small">
                      <el-button @click="applySizePreset('CLOTHING')">ÁO/QUẦN</el-button>
                      <el-button @click="applySizePreset('SHOES')">GIÀY DÉP</el-button>
                      <el-button @click="applySizePreset('ACCESSORIES')">PHỤ KIỆN</el-button>
                    </el-button-group>
                  </div>
                </div>
                
                <div class="row g-3">
                  <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <label class="x-small fw-bold ls-wide text-uppercase mb-0">Kích thước</label>
                      <div class="d-flex gap-2">
                        <el-input v-model="newSizeInput" size="small" placeholder="Thêm size..." style="width: 120px;" @keyup.enter="addNewSize" />
                        <el-button size="small" type="primary" @click="addNewSize" circle><i class="bi bi-plus"></i></el-button>
                      </div>
                    </div>
                    <el-checkbox-group v-model="selectedAttributes.size" class="lux-check-group">
                      <el-checkbox-button v-for="s in attributeOptions.size" :key="s" :label="s">
                        <div class="d-flex align-items-center gap-2">
                          {{s}}
                          <i class="bi bi-x-circle-fill text-muted x-small-delete" @click.stop="removeAttributeOption('size', s)"></i>
                        </div>
                      </el-checkbox-button>
                    </el-checkbox-group>
                  </div>
                  <div class="col-12 mt-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <label class="x-small fw-bold ls-wide text-uppercase mb-0">Màu sắc</label>
                      <div class="d-flex gap-2 align-items-center">
                        <el-input v-model="newColorInput.name" size="small" placeholder="Tên màu" style="width: 100px;" @keyup.enter="addNewColor" />
                        <el-color-picker v-model="newColorInput.hex" size="small" />
                        <el-button size="small" type="primary" @click="addNewColor" circle><i class="bi bi-plus"></i></el-button>
                      </div>
                    </div>
                    <el-checkbox-group v-model="selectedAttributes.color" class="lux-check-group">
                      <el-checkbox-button v-for="c in attributeOptions.color" :key="c" :label="c">
                        <div class="d-flex align-items-center gap-2">
                          <span v-if="getColorHex(c)" class="color-dot-mini" :style="{ background: getColorHex(c) }"></span>
                          {{c}}
                          <i class="bi bi-x-circle-fill text-muted x-small-delete" @click.stop="removeAttributeOption('color', c)"></i>
                        </div>
                      </el-checkbox-button>
                    </el-checkbox-group>
                  </div>
                </div>
                
                <el-button @click="generateVariants" class="mt-3 w-100 lux-outline-btn">TẠO BIẾN THỂ TỰ ĐỘNG</el-button>

                <div v-if="productForm.variants.length > 0" class="mt-4">
                  <el-table :data="productForm.variants" size="small" border class="lux-variant-table">
                    <el-table-column label="Size" width="90">
                      <template #default="s">
                        <el-input v-model="s.row.size" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Màu" width="100">
                      <template #default="s">
                        <el-input v-model="s.row.color" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column prop="sku" label="SKU" width="140">
                      <template #default="s">
                        <el-input v-model="s.row.sku" size="small" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Giá bán" width="120">
                      <template #default="s">
                        <el-input-number v-model="s.row.price" :controls="false" size="small" style="width: 100%" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Giá giảm" width="120">
                      <template #default="s">
                        <el-input-number v-model="s.row.salePrice" :controls="false" size="small" style="width: 100%" placeholder="-" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Giá nhập" width="120">
                      <template #default="s">
                        <el-input-number v-model="s.row.costPrice" :controls="false" size="small" style="width: 100%" />
                      </template>
                    </el-table-column>
                    <el-table-column label="Kho" width="90">
                      <template #default="s">
                        <el-input-number v-model="s.row.stockQuantity" :controls="false" size="small" style="width: 100%" />
                      </template>
                    </el-table-column>
                    <el-table-column width="50" align="center">
                      <template #default="s">
                        <i class="bi bi-trash text-danger pointer" @click="removeVariant(s.$index)"></i>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </div>
          </div>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-lux-footer d-flex gap-3 justify-content-between p-3 border-top">
          <!-- Left side actions -->
          <div>
            <button v-if="currentStep === 2" class="lux-secondary-btn" @click="currentStep = 1">
              <i class="bi bi-arrow-left me-2"></i> QUAY LẠI
            </button>
            <button v-if="currentStep === 1" class="lux-secondary-btn border-0" @click="dialogVisible = false">
              HỦY BỎ
            </button>
          </div>
          
          <!-- Right side actions -->
          <div class="d-flex gap-3">
            <button v-if="currentStep === 1" class="lux-secondary-btn" @click="handleSubmit" :disabled="submitting">
              <span v-if="!submitting">LƯU CƠ BẢN</span>
              <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
            </button>
            
            <button v-if="currentStep === 1" class="lux-primary-btn" @click="handleNextStep">
              TIẾP TỤC <i class="bi bi-arrow-right ms-2"></i>
            </button>

            <button v-if="currentStep === 2" class="lux-primary-btn" @click="handleSubmit" :disabled="submitting">
              <span v-if="!submitting"><i class="bi bi-check2-circle me-2"></i> HOÀN TẤT {{ isEditMode ? 'CẬP NHẬT' : 'TẠO MỚI' }}</span>
              <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
            </button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import api from '../../../services/axios';
import { Search, Plus, Edit, Delete, Picture } from '@element-plus/icons-vue';
import Swal from 'sweetalert2';
import { ElMessage, ElMessageBox } from 'element-plus';

const products = ref([]);
const categories = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const dialogVisible = ref(false);
const isEditMode = ref(false);
const submitting = ref(false);
const productFormRef = ref(null);

const filterCategoryId = ref(null);
const filterOnSale = ref(false);

const filteredProductsList = computed(() => {
  let list = products.value;

  if (filterCategoryId.value) {
    list = list.filter(p => {
      if (p.categoryIds && p.categoryIds.includes(filterCategoryId.value)) return true;
      if (p.categoryId === filterCategoryId.value) return true;
      return false;
    });
  }

  if (filterOnSale.value) {
    list = list.filter(p => {
      const price = Number(p.price || 0);
      const salePrice = p.salePrice == null ? null : Number(p.salePrice);
      return salePrice != null && salePrice > 0 && (price <= 0 || salePrice < price);
    });
  }

  return list;
});

const currentPage = ref(1);
const pageSize = ref(10);
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredProductsList.value.slice(start, end);
});

const currentStep = ref(1);

const productForm = ref({
  name: '',
  sku: '',
  categoryId: null,
  categoryIds: [],
  price: 0,
  salePrice: null,
  stockQuantity: 0,
  minStockLevel: 5,
  description: '',
  materialAndCare: '',
  brand: '',
  isActive: true,
  imageUrls: [''],
  variants: []
});

const attributeOptions = ref({
  size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Gray'],
  material: ['Cotton', 'Polyester', 'Silk', 'Wool']
});

const newSizeInput = ref('');
const newColorInput = ref({ name: '', hex: '#409EFF' });

const selectedAttributes = ref({
  size: [],
  color: [],
  material: []
});

const hierarchicalCategories = computed(() => {
  const parents = categories.value.filter(c => !c.parentId);
  const result = [];
  parents.forEach(parent => {
    result.push(parent);
    const children = categories.value.filter(c => c.parentId === parent.id);
    result.push(...children);
  });
  return result;
});

// Auto-select parent when child is selected
watch(() => productForm.value.categoryIds, (newVal, oldVal) => {
  if (newVal.length > oldVal.length) {
    // A new category was added
    const addedId = newVal.find(id => !oldVal.includes(id));
    const addedCat = categories.value.find(c => c.id === addedId);
    if (addedCat && addedCat.parentId) {
      if (!newVal.includes(addedCat.parentId)) {
        productForm.value.categoryIds.push(addedCat.parentId);
      }
    }
  }
}, { deep: true });

// Sync attribute options with actually used colors/sizes in the database? 
// For now, let's keep it simple and allow adding to the local list.

const customColorMap = ref({
  'Black': '#000000', 'White': '#FFFFFF', 'Red': '#FF0000', 'Blue': '#0000FF',
  'Green': '#00FF00', 'Yellow': '#FFFF00', 'Purple': '#800080', 'Pink': '#FFC0CB',
  'Orange': '#FFA500', 'Gray': '#808080'
});

const addNewSize = () => {
  const val = newSizeInput.value.trim();
  if (!val) return;
  if (!attributeOptions.value.size.includes(val)) {
    attributeOptions.value.size.push(val);
    selectedAttributes.value.size.push(val); // Auto-select
  }
  newSizeInput.value = '';
};

const addNewColor = () => {
  const name = newColorInput.value.name.trim();
  const hex = newColorInput.value.hex;
  if (!name) return;
  if (!attributeOptions.value.color.includes(name)) {
    attributeOptions.value.color.push(name);
    selectedAttributes.value.color.push(name); // Auto-select
    customColorMap.value[name] = hex; // Store the hex for visualization
  }
  newColorInput.value.name = '';
};

const getColorHex = (name) => {
  return customColorMap.value[name] || null;
};

const applySizePreset = (type) => {
  if (type === 'CLOTHING') {
    attributeOptions.value.size = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  } else if (type === 'SHOES') {
    attributeOptions.value.size = ['36', '37', '38', '39', '40', '41', '42', '43', '44'];
  } else if (type === 'ACCESSORIES') {
    attributeOptions.value.size = ['One Size', 'S', 'M', 'L'];
  }
  // Clear selection when switching modes to avoid mixing
  selectedAttributes.value.size = [];
};

const removeAttributeOption = (type, value) => {
  // Remove from options
  const optIdx = attributeOptions.value[type].indexOf(value);
  if (optIdx > -1) attributeOptions.value[type].splice(optIdx, 1);
  
  // Also remove from selected
  const selIdx = selectedAttributes.value[type].indexOf(value);
  if (selIdx > -1) selectedAttributes.value[type].splice(selIdx, 1);
};

const formRules = {
  name: [{ required: true, message: 'Nhập tên sản phẩm', trigger: 'blur' }],
  sku: [{ required: true, message: 'Nhập mã SKU', trigger: 'blur' }],
  categoryIds: [{ type: 'array', required: true, message: 'Chọn ít nhất một danh mục', trigger: 'change' }],
  price: [{ required: true, message: 'Nhập giá bán', trigger: 'blur' }]
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
};

const getCategoryName = (id) => {
  const cat = categories.value.find(c => c.id === id);
  return cat ? cat.name : 'Unknown';
};

const getProductStatus = (product) => {
  if (!product.isActive) return { type: 'danger', text: 'NGƯNG HOẠT ĐỘNG', icon: 'bi bi-pause-circle' };
  if (product.stockQuantity <= 0) return { type: 'warning', text: 'HẾT HÀNG', icon: 'bi bi-x-circle' };
  return { type: 'success', text: 'ĐANG BÁN', icon: 'bi bi-check-circle' };
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const response = await api.get('/admin/products', { params: { search: searchQuery.value } });
    products.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách sản phẩm');
  } finally {
    loading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const response = await api.get('/admin/categories');
    categories.value = response.data;
  } catch (error) {
    console.error('Error fetching categories');
  }
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchProducts();
};

const openAddDialog = () => {
  isEditMode.value = false;
  currentStep.value = 1;
  resetForm();
  dialogVisible.value = true;
};

const openEditDialog = (product) => {
  isEditMode.value = true;
  currentStep.value = 1;
  productForm.value = {
    ...product,
    price: parseFloat(product.price),
    salePrice: product.salePrice ? parseFloat(product.salePrice) : null,
    categoryIds: product.categoryIds || (product.categoryId ? [product.categoryId] : []),
    imageUrls: product.images?.length > 0 ? product.images.map(img => img.imageUrl) : [product.imageUrl || ''],
    variants: product.variants || []
  };
  dialogVisible.value = true;
};

const resetForm = () => {
  productForm.value = {
    name: '', sku: '', categoryId: null, categoryIds: [], price: 0, salePrice: null,
    stockQuantity: 0, minStockLevel: 5, description: '', materialAndCare: '', brand: '',
    isActive: true, imageUrls: [''], variants: []
  };
  selectedAttributes.value = { size: [], color: [], material: [] };
};

const addImageUrl = () => productForm.value.imageUrls.push('');
const removeImageUrl = (index) => productForm.value.imageUrls.splice(index, 1);

const moveImageUp = (index) => {
  if (index <= 0) return;
  const arr = productForm.value.imageUrls;
  [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
  productForm.value.imageUrls = [...arr];
};

const moveImageDown = (index) => {
  const arr = productForm.value.imageUrls;
  if (index >= arr.length - 1) return;
  [arr[index + 1], arr[index]] = [arr[index], arr[index + 1]];
  productForm.value.imageUrls = [...arr];
};

const generateVariants = () => {
  const newVariants = [];
  selectedAttributes.value.size.forEach(size => {
    selectedAttributes.value.color.forEach(color => {
      // Check if this size-color combination already exists
      const exists = productForm.value.variants.some(v => v.size === size && v.color === color);
      if (!exists) {
        newVariants.push({
          name: `${productForm.value.name} - ${size} - ${color}`,
          size: size,
          color: color,
          price: productForm.value.price,
          salePrice: productForm.value.salePrice || null,
          costPrice: null,
          stockQuantity: 0,
          sku: `${productForm.value.sku}-${size.substring(0,2)}-${color.substring(0,2)}`.toUpperCase().replace(/\s+/g, '')
        });
      }
    });
  });
  productForm.value.variants = [...productForm.value.variants, ...newVariants];
};

watch(() => productForm.value.variants, (newVariants) => {
  if (newVariants && newVariants.length > 0) {
    const total = newVariants.reduce((sum, v) => sum + (v.stockQuantity || 0), 0);
    productForm.value.stockQuantity = total;

    const salePrices = newVariants
      .filter(v => v.salePrice != null && v.salePrice > 0)
      .map(v => v.salePrice);
    
    if (salePrices.length > 0) {
      productForm.value.salePrice = Math.min(...salePrices);
    } else {
      productForm.value.salePrice = null;
    }
  }
}, { deep: true });

const removeVariant = (index) => productForm.value.variants.splice(index, 1);

const handleNextStep = async () => {
  if (!productFormRef.value) return;
  await productFormRef.value.validate((valid) => {
    if (valid) {
      currentStep.value = 2;
    } else {
      ElMessage.warning('Vui lòng điền đủ thông tin cơ bản trước khi tiếp tục!');
    }
  });
};

const handleSubmit = async () => {
  if (!productFormRef.value) return;
  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const payload = { ...productForm.value };
        
        // Filter empty image URLs
        if (payload.imageUrls) {
          payload.imageUrls = payload.imageUrls.filter(url => url && url.trim() !== '');
        }

        if (isEditMode.value) {
          await api.put(`/admin/products/${payload.id}`, payload);
          ElMessage.success('Cập nhật thành công');
        } else {
          await api.post('/admin/products', payload);
          ElMessage.success('Thêm mới thành công');
        }
        dialogVisible.value = false;
        fetchProducts();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Có lỗi xảy ra');
      } finally {
        submitting.value = false;
      }
    }
  });
};

const handleDelete = (product) => {
  ElMessageBox.confirm(`Xác nhận xóa sản phẩm ${product.name}?`, 'Cảnh báo', {
    type: 'warning',
    confirmButtonText: 'XÓA NGAY',
    cancelButtonText: 'HỦY',
    confirmButtonClass: 'lux-danger-btn'
  }).then(async () => {
    try {
      await api.delete(`/admin/products/${product.id}`);
      ElMessage.success('Đã xóa sản phẩm');
      fetchProducts();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Không thể xóa sản phẩm');
    }
  }).catch(() => {});
};

onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>

<style scoped>
.admin-products-lux {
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

.search-input-lux {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-bar-lux {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.filter-controls-lux {
  flex: 1 1 520px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  min-width: 280px;
}

.filter-stats-lux {
  flex: 0 1 auto;
  margin-left: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: flex-end;
}

.filter-control-item {
  flex: 1 1 220px;
  min-width: 220px;
}

.lux-select-filter {
  width: 100%;
}

.sale-filter-lux {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.55rem 0.9rem;
  border: 1px solid #eee;
  border-radius: 15px;
  background: #f8f9fa;
}

.sale-filter-label {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #495057;
  white-space: nowrap;
}

.search-icon {
  position: absolute;
  left: 1.25rem;
  color: #adb5bd;
}

.lux-input-field {
  width: 100%;
  padding: 0.9rem 1rem 0.9rem 3rem;
  border: 1px solid #eee;
  border-radius: 15px;
  background: #f8f9fa;
  font-size: 0.95rem;
  transition: all 0.3s;
}

.lux-input-field:focus {
  outline: none;
  background: white;
  border-color: #1a1a1a;
  box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
}

.stat-pill-lux {
  display: flex;
  flex-direction: column;
  padding: 0.6rem 1.25rem;
  border-radius: 12px;
  min-width: 110px;
  flex: 0 1 120px;
}

.stat-pill-lux.info { background: #f0f4ff; color: #0052cc; }
.stat-pill-lux.success { background: #e6fffa; color: #00875a; }
.stat-pill-lux.danger { background: #fff0f0; color: #de350b; }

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

.product-img-wrap-lux {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  border: 1px solid #eee;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sku-tag-lux {
  font-family: 'JetBrains Mono', monospace;
  background: #f1f3f5;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  color: #495057;
  display: inline-block;
}

.category-tag-lux {
  background: #1a1a1a;
  color: white;
  padding: 0.3rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.stock-progress-lux {
  width: 60px;
  height: 4px;
  background: #eee;
  border-radius: 2px;
  margin-top: 0.5rem;
  overflow: hidden;
}

.stock-progress-lux .progress-bar { height: 100%; transition: width 1s ease; }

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
.lux-status-badge.warning { background: rgba(255, 193, 7, 0.1); color: #ffc107; }
.lux-status-badge.danger { background: rgba(220, 53, 69, 0.1); color: #dc3545; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.lux-icon-btn.primary { background: #f0f4ff; color: #0052cc; }
.lux-icon-btn.danger { background: #fff0f0; color: #de350b; }
.lux-icon-btn:hover { transform: translateY(-2px); filter: brightness(0.9); }

/* Dialog Styles */
.lux-premium-dialog :deep(.el-dialog) {
  border-radius: 24px !important;
  overflow: hidden;
  box-shadow: 0 30px 60px rgba(0,0,0,0.2) !important;
}

.lux-premium-dialog :deep(.el-dialog__header) {
  padding: 1.5rem 2rem !important;
  margin: 0 !important;
  border-bottom: 1px solid #eee;
}

.lux-premium-dialog :deep(.el-dialog__title) {
  font-weight: 800 !important;
  letter-spacing: 0.05em !important;
  font-size: 1.1rem !important;
}

.form-section-lux {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 18px;
  border: 1px solid #eee;
}

.main-img-preview-lux {
  aspect-ratio: 1;
  background: white;
  border-radius: 15px;
  border: 1px solid #eee;
  padding: 10px;
  position: relative;
}

.main-img-preview-lux img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 10px;
}

.preview-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: #1a1a1a;
  color: white;
  font-size: 0.6rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 4px;
}

.lux-primary-btn {
  background: #1a1a1a;
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 12px;
  font-weight: 800;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-primary-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 15px rgba(0,0,0,0.2); }
.lux-primary-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.lux-secondary-btn {
  background: white;
  color: #1a1a1a;
  border: 1px solid #eee;
  padding: 0.8rem 2rem;
  border-radius: 12px;
  font-weight: 800;
  transition: all 0.3s;
}

.lux-secondary-btn:hover { background: #f8f9fa; border-color: #adb5bd; }

@media (max-width: 992px) {
  .filter-stats-lux {
    width: 100%;
    margin-left: 0;
    justify-content: flex-start;
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in { animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1); }

.color-dot-mini {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1);
  display: inline-block;
}

.lux-check-group :deep(.el-checkbox-button__inner) {
  padding: 8px 15px !important;
  border-radius: 8px !important;
  margin-right: 8px !important;
  margin-bottom: 8px !important;
  border: 1px solid #eee !important;
  box-shadow: none !important;
}

.lux-check-group :deep(.el-checkbox-button.is-checked .el-checkbox-button__inner) {
  background: #1a1a1a !important;
  border-color: #1a1a1a !important;
  color: white !important;
}

.lux-variant-table { border-radius: 12px; overflow: hidden; }
/* Step Wizard Styles */
.lux-step-indicator {
  position: relative;
  z-index: 1;
  padding: 10px 0 20px 0;
}
.step-item-lux {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 24px;
  border-radius: 30px;
  background: #f8f9fa;
  border: 1px solid #eee;
  transition: all 0.3s ease;
}
.step-item-lux:hover {
  background: #f1f3f5;
}
.step-item-lux.active {
  background: #1a1a1a;
  color: white;
  border-color: #1a1a1a;
  box-shadow: 0 4px 15px rgba(26,26,26,0.2);
}
.step-item-lux.passed {
  background: #e6fffa;
  color: #00875a;
  border-color: #c6f6d5;
}
.step-item-lux.active .step-circle {
  background: white;
  color: #1a1a1a;
}
.step-item-lux.passed .step-circle {
  background: #00875a;
  color: white;
}
.step-circle {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #adb5bd;
  color: white;
  border-radius: 50%;
  font-weight: 800;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}
.step-label {
  font-weight: 700;
  font-size: 0.9rem;
  letter-spacing: 0.02em;
}
/* Sortable image row */
.img-row-lux {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
  transition: box-shadow 0.2s;
}
.img-row-lux.is-primary-row {
  border: 1.5px solid #1a1a1a;
  background: #f8f8f8;
}
.img-thumb-wrap {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eee;
}
.img-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.primary-dot-badge {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #1a1a1a;
  color: white;
  font-size: 0.5rem;
  font-weight: 800;
  text-align: center;
  padding: 1px 0;
  letter-spacing: 0.05em;
}
.img-controls {
  flex-shrink: 0;
}
.move-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 20px;
  border: 1px solid #dee2e6;
  border-radius: 5px;
  background: white;
  color: #495057;
  font-size: 0.7rem;
  cursor: pointer;
  transition: all 0.15s;
}
.move-btn:hover:not(:disabled) {
  background: #1a1a1a;
  color: white;
  border-color: #1a1a1a;
}
.move-btn:disabled {
  opacity: 0.25;
  cursor: not-allowed;
}

.x-small-delete {
  font-size: 0.7rem;
  opacity: 0;
  transition: all 0.2s;
}
.el-checkbox-button:hover .x-small-delete {
  opacity: 1;
}
.x-small-delete:hover {
  color: #f56c6c !important;
  transform: scale(1.2);
}
</style>
