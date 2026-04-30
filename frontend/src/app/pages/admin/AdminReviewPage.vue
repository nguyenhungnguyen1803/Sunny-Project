<template>
  <div class="admin-reviews-lux animate-fade-in">
    <!-- Page Header -->
    <div class="header-cluster-lux mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-4">
        <div class="header-titles">
          <div class="d-flex align-items-center gap-3 mb-2">
            <div class="title-icon-lux bg-accent-soft">
              <i class="bi bi-chat-square-dots-fill text-accent"></i>
            </div>
            <h2 class="fw-800 text-main mb-0 ls-tight">Quản Lý Đánh Giá</h2>
          </div>
          <p class="text-muted smaller ls-wide text-uppercase mb-0">Hệ Thống Phản Hồi & Kiểm Duyệt Nội Dung Khách Hàng</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filter-cluster-lux mb-4">
      <div class="lux-data-card p-4">
        <div class="row g-4 align-items-center">
          <div class="col-md-4">
            <div class="search-input-lux">
              <i class="bi bi-search search-icon"></i>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Tìm theo tên khách hàng, mã đơn, tên SP..." 
                class="lux-input-field"
              >
            </div>
          </div>
          <div class="col-md-8">
            <div class="d-flex gap-3 justify-content-md-end flex-wrap">
              <el-select v-model="filterRating" placeholder="Lọc theo sao" clearable class="lux-filter-select">
                <el-option label="Tất cả rating" :value="null" />
                <el-option v-for="i in 5" :key="i" :label="i + ' Sao'" :value="i" />
              </el-select>
              <el-select v-model="filterStatus" placeholder="Trạng thái" clearable class="lux-filter-select">
                <el-option label="Tất cả trạng thái" :value="null" />
                <el-option label="Đang hiển thị" :value="true" />
                <el-option label="Đã ẩn" :value="false" />
              </el-select>
              <div class="stat-pill-lux info">
                <span class="label">TỔNG CỘNG</span>
                <span class="value">{{ filteredReviews.length }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Reviews Table -->
    <div class="table-container-lux">
      <div class="lux-data-card overflow-hidden">
        <el-table
          :data="filteredReviews"
          v-loading="loading"
          style="width: 100%"
          class="lux-premium-table"
        >
          <el-table-column label="KHÁCH HÀNG" width="250">
            <template #default="scope">
              <div class="d-flex align-items-center gap-3">
                <el-avatar :src="scope.row.userAvatar" :size="36" />
                <div>
                  <div class="fw-800 text-main smaller">{{ scope.row.userName }}</div>
                  <div class="text-muted x-small">Mã Đơn: {{ scope.row.orderNumber }}</div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="ĐÁNH GIÁ" min-width="400">
            <template #default="scope">
              <div class="py-2">
                <div class="d-flex align-items-center gap-2 mb-2">
                  <el-rate v-model="scope.row.rating" disabled />
                  <span class="x-small text-muted">{{ formatDate(scope.row.createdAt) }}</span>
                </div>
                <div class="mb-2">
                  <span class="badge bg-light text-dark x-small me-2" v-if="scope.row.purchasedSize">Size: {{ scope.row.purchasedSize }}</span>
                  <span class="badge bg-light text-dark x-small" v-if="scope.row.purchasedColor">Màu: {{ scope.row.purchasedColor }}</span>
                </div>
                <p class="review-comment mb-2">{{ scope.row.comment }}</p>
                
                <div v-if="scope.row.images && scope.row.images.length > 0" class="d-flex gap-2 mb-3">
                  <el-image 
                    v-for="(img, idx) in scope.row.images" 
                    :key="idx"
                    :src="img" 
                    :preview-src-list="scope.row.images"
                    class="review-img-thumb"
                  />
                </div>

                <div v-if="scope.row.adminReply" class="admin-reply-box-preview mt-3 animate-fade-in">
                  <div class="d-flex gap-3 mb-2">
                    <div class="reply-avatar-mini shadow-sm">
                      <img src="@/app/assets/image/sunny_logo.png" alt="Sunny" class="sunny-avatar-img" />
                    </div>
                    <div class="reply-header-mini d-flex flex-column justify-content-center">
                      <div class="fw-800 x-small ls-tight text-main">SUNNY</div>
                      <div class="reply-label-mini x-small text-accent fw-bold uppercase ls-wide" style="font-size: 0.6rem;">Đã phản hồi</div>
                    </div>
                  </div>
                  <p class="x-small mb-0 text-main-light italic">{{ scope.row.adminReply }}</p>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="TRẠNG THÁI" width="150" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.isActive ? 'success' : 'danger'" effect="light" class="lux-status-tag">
                {{ scope.row.isActive ? 'HIỂN THỊ' : 'ĐÃ ẨN' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="HÀNH ĐỘNG" width="200" align="center" fixed="right">
            <template #default="scope">
              <div class="d-flex gap-2 justify-content-center">
                <el-tooltip :content="scope.row.adminReply ? 'Sửa phản hồi' : 'Phản hồi'" placement="top">
                  <button class="lux-icon-btn primary" @click="openReplyDialog(scope.row)">
                    <i class="bi bi-reply"></i>
                  </button>
                </el-tooltip>
                <el-tooltip :content="scope.row.isActive ? 'Ẩn đánh giá' : 'Hiện đánh giá'" placement="top">
                  <button :class="['lux-icon-btn', scope.row.isActive ? 'warning' : 'success']" @click="handleToggleStatus(scope.row)">
                    <i :class="scope.row.isActive ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- Reply Dialog -->
    <el-dialog
      v-model="replyDialogVisible"
      title="PHẢN HỒI ĐÁNH GIÁ"
      width="550px"
      class="lux-premium-dialog"
      destroy-on-close
    >
      <div v-if="selectedReview" class="p-2">
        <div class="selected-review-summary mb-4 p-3 bg-light rounded-3">
          <div class="d-flex justify-content-between mb-2">
            <span class="fw-800 smaller">{{ selectedReview.userName }}</span>
            <el-rate v-model="selectedReview.rating" disabled />
          </div>
          <p class="x-small text-muted mb-0 italic">"{{ selectedReview.comment }}"</p>
        </div>

        <el-form label-position="top">
          <el-form-item label="Nội dung phản hồi" class="lux-form-item">
            <el-input
              v-model="replyText"
              type="textarea"
              rows="5"
              placeholder="Cảm ơn khách hàng và phản hồi các thắc mắc (nếu có)..."
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="d-flex gap-3 justify-content-end p-3 border-top">
          <button class="lux-secondary-btn" @click="replyDialogVisible = false">HỦY BỎ</button>
          <button class="lux-primary-btn" @click="submitReply" :disabled="submitting">
            <span v-if="!submitting">GỬI PHẢN HỒI</span>
            <span v-else><i class="bi bi-hourglass-split me-2"></i>ĐANG XỬ LÝ...</span>
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../../services/axios';
import { ElMessage, ElMessageBox } from 'element-plus';

const reviews = ref([]);
const loading = ref(false);
const submitting = ref(false);
const searchQuery = ref('');
const filterRating = ref(null);
const filterStatus = ref(null);

const replyDialogVisible = ref(false);
const selectedReview = ref(null);
const replyText = ref('');

const fetchReviews = async () => {
  loading.value = true;
  try {
    const response = await api.get('/admin/reviews');
    reviews.value = response.data;
  } catch (error) {
    ElMessage.error('Không thể tải danh sách đánh giá');
  } finally {
    loading.value = false;
  }
};

const filteredReviews = computed(() => {
  return reviews.value.filter(r => {
    const matchesSearch = !searchQuery.value || 
      r.userName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      r.orderNumber?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      r.productName?.toLowerCase().includes(searchQuery.value.toLowerCase());
    
    const matchesRating = filterRating.value === null || r.rating === filterRating.value;
    const matchesStatus = filterStatus.value === null || r.isActive === filterStatus.value;

    return matchesSearch && matchesRating && matchesStatus;
  });
});

const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const openReplyDialog = (review) => {
  selectedReview.value = review;
  replyText.value = review.adminReply || '';
  replyDialogVisible.value = true;
};

const submitReply = async () => {
  if (!replyText.value.trim()) {
    ElMessage.warning('Vui lòng nhập nội dung phản hồi');
    return;
  }
  submitting.value = true;
  try {
    await api.post(`/admin/reviews/${selectedReview.value.id}/reply`, { reply: replyText.value });
     ElMessage.success('Đã gửi phản hồi thành công');
    replyDialogVisible.value = false;
    fetchReviews();
  } catch (error) {
    ElMessage.error('Có lỗi xảy ra khi phản hồi');
  } finally {
    submitting.value = false;
  }
};

const handleToggleStatus = (review) => {
  const action = review.isActive ? 'ẩn' : 'hiển thị lại';
  ElMessageBox.confirm(
    `Bạn có chắc chắn muốn ${action} đánh giá này không?`,
    'Xác nhận kiểm duyệt',
    {
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.patch(`/admin/reviews/${review.id}/toggle-status`);
      ElMessage.success(`Đã ${action} đánh giá`);
      fetchReviews();
    } catch (error) {
      ElMessage.error('Xử lý thất bại');
    }
  }).catch(() => {});
};

onMounted(fetchReviews);
</script>

<style scoped>
.admin-reviews-lux {
  padding: 1rem;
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

.search-icon {
  position: absolute;
  left: 1.25rem;
  color: #adb5bd;
}

.lux-input-field {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 1px solid #eee;
  border-radius: 12px;
  background: #f8f9fa;
  font-size: 0.9rem;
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
  padding: 0.5rem 1.25rem;
  border-radius: 10px;
  min-width: 110px;
}

.stat-pill-lux.info { background: #f0f4ff; color: #0052cc; }
.stat-pill-lux .label { font-size: 0.6rem; font-weight: 800; opacity: 0.7; }
.stat-pill-lux .value { font-size: 1rem; font-weight: 800; }

.lux-premium-table :deep(.el-table__header) th {
  background: #f8f9fa !important;
  color: #1a1a1a !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  font-size: 0.75rem !important;
  padding: 1rem 0 !important;
}

.review-comment {
  font-size: 0.9rem;
  line-height: 1.6;
  color: #4b5563;
}

.review-img-thumb {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  border: 1px solid #eee;
}

.admin-reply-box-preview {
  background: rgba(40, 167, 69, 0.05);
  border-left: 3px solid #28a745;
  padding: 0.75rem 1rem;
  border-radius: 0 12px 12px 0;
}

.reply-avatar-mini {
  width: 32px;
  height: 32px;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  flex-shrink: 0;
  border: 1px solid rgba(40, 167, 69, 0.1);
}

.sunny-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.reply-header-mini {
  line-height: 1.1;
}

.italic { font-style: italic; }
.text-main-light { color: #374151; }

.lux-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  font-size: 1.1rem;
}

.lux-icon-btn.primary { background: #f0f4ff; color: #0052cc; }
.lux-icon-btn.warning { background: #fff7ed; color: #ea580c; }
.lux-icon-btn.success { background: #ecfdf5; color: #059669; }
.lux-icon-btn:hover { transform: translateY(-2px); filter: brightness(0.95); }

.lux-status-tag {
  font-weight: 800;
  letter-spacing: 0.05em;
  font-size: 0.65rem;
}

/* Primary/Secondary Buttons */
.lux-primary-btn {
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 0.6rem 1.25rem;
  font-weight: 700;
  font-size: 0.85rem;
  transition: all 0.3s;
}

.lux-primary-btn:hover:not(:disabled) {
  background: #333;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
}

.lux-secondary-btn {
  background: #f8f9fa;
  color: #1a1a1a;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 0.6rem 1.25rem;
  font-weight: 700;
  font-size: 0.85rem;
}

.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

:deep(.el-rate__icon) {
  margin-right: 2px;
}
</style>
