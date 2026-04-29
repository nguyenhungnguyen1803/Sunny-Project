<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay-lux" @click.self="$emit('close')">
      <div class="modal-content-lux review-modal">
        <div class="modal-header-lux">
          <h3 class="d-flex align-items-center gap-2">
            <i class="bi bi-star-fill text-warning"></i>
            Đánh giá sản phẩm
          </h3>
          <button class="close-btn" @click="$emit('close')">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Loading state -->
        <div v-if="isLoadingStatus" class="modal-body-lux loading-body">
          <div class="loading-spinner">
            <div class="spinner-ring"></div>
          </div>
          <p class="text-muted small mt-3">Đang kiểm tra trạng thái đánh giá...</p>
        </div>

        <div v-else class="modal-body-lux">
          <div v-if="order" class="order-products-review">
            <div
              v-for="(item, index) in order.items"
              :key="item.id"
              class="product-review-item mb-4 pb-4 border-bottom border-secondary border-opacity-25"
            >
              <div class="d-flex gap-3 mb-4">
                <div class="product-mini-img shadow-sm border border-secondary border-opacity-50">
                  <img :src="item.imageUrl || 'https://via.placeholder.com/100x100?text=No+Image'" :alt="item.productName">
                </div>
                <div class="product-mini-info">
                  <h5 class="mb-1 text-white fw-bold">{{ item.productName }}</h5>
                  <div class="d-flex gap-2">
                    <span v-if="item.size" class="badge bg-secondary bg-opacity-25 text-light smaller">Size: {{ item.size }}</span>
                    <span v-if="item.color" class="badge bg-secondary bg-opacity-25 text-light smaller">Màu: {{ item.color }}</span>
                  </div>
                </div>
              </div>

              <!-- Đã review: hiển thị readonly -->
              <div v-if="reviewStatuses[index] && reviewStatuses[index].existingReview" class="reviewed-display p-3 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25 animate-fade-in">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <div class="badge bg-success bg-opacity-75 text-white">
                    <i class="bi bi-check-circle-fill me-1"></i>
                    Đã đánh giá
                  </div>
                </div>

                <!-- Stars readonly -->
                <div class="rating-box mb-3">
                  <p class="mb-1 text-secondary smaller fw-bold text-uppercase">Đánh giá của bạn:</p>
                  <div class="stars d-flex align-items-center gap-1">
                    <i
                      v-for="star in 5"
                      :key="star"
                      :class="['bi', reviewStatuses[index].existingReview.rating >= star ? 'bi-star-fill text-warning' : 'bi-star text-secondary']"
                      style="font-size: 1.2rem;"
                    ></i>
                    <span class="rating-text ms-2 fw-bold small" :class="getRatingColor(reviewStatuses[index].existingReview.rating)">
                      {{ getRatingText(reviewStatuses[index].existingReview.rating) }}
                    </span>
                  </div>
                </div>

                <!-- Comment readonly -->
                <div v-if="reviewStatuses[index].existingReview.comment" class="mb-3">
                  <p class="text-secondary smaller fw-bold text-uppercase mb-1">Nhận xét:</p>
                  <p class="text-light-50 small mb-0">{{ reviewStatuses[index].existingReview.comment }}</p>
                </div>

                <!-- Images readonly -->
                <div v-if="reviewStatuses[index].existingReview.images && reviewStatuses[index].existingReview.images.length > 0" class="image-gallery">
                  <div class="d-flex flex-wrap gap-2">
                    <div
                      v-for="(img, imgIdx) in reviewStatuses[index].existingReview.images"
                      :key="imgIdx"
                      class="review-img-view-sm shadow-sm"
                    >
                      <img :src="img" alt="review image" class="rounded border border-secondary border-opacity-25">
                    </div>
                  </div>
                </div>
              </div>

              <!-- Chưa review: hiển thị form -->
              <div v-else class="review-form">
                <!-- Star Rating -->
                <div class="rating-selection mb-4">
                  <p class="mb-2 text-white-50 small fw-bold text-uppercase">Chất lượng sản phẩm</p>
                  <div class="stars d-flex align-items-center gap-2">
                    <i
                      v-for="star in 5"
                      :key="star"
                      :class="['bi', (hoverStars[index] || reviews[index]?.rating) >= star ? 'bi-star-fill text-warning' : 'bi-star text-secondary']"
                      style="font-size: 1.8rem; cursor: pointer;"
                      @click="setRating(index, star)"
                      @mouseover="hoverStars[index] = star"
                      @mouseleave="hoverStars[index] = 0"
                    ></i>
                    <span class="rating-text ms-3 fw-bold" :class="getRatingColor(reviews[index]?.rating)">
                      {{ getRatingText(reviews[index]?.rating) }}
                    </span>
                  </div>
                </div>

                <!-- Comment -->
                <div class="comment-field mb-4">
                  <textarea
                    v-model="reviews[index].comment"
                    class="form-control-custom"
                    rows="3"
                    placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
                  ></textarea>
                </div>

                <!-- Image Upload -->
                <div class="image-upload-section">
                  <div class="d-flex flex-wrap gap-3">
                    <div
                      v-for="(img, imgIdx) in reviews[index].images"
                      :key="imgIdx"
                      class="upload-preview-simple shadow-sm"
                    >
                      <img :src="img" alt="preview">
                      <button class="remove-img" @click="removeImage(index, imgIdx)">
                        <i class="bi bi-x"></i>
                      </button>
                    </div>
                    <div
                      v-if="reviews[index].images.length < 5"
                      class="upload-trigger-simple"
                      @click="triggerFileInput(index)"
                    >
                      <i class="bi bi-camera-fill mb-1"></i>
                      <span>Ảnh</span>
                      <input
                        :ref="el => fileInputs[index] = el"
                        type="file"
                        accept="image/*"
                        multiple
                        style="display: none"
                        @change="handleFileChange($event, index)"
                      >
                    </div>
                  </div>
                  <p class="text-white-50 smaller mt-2">Chọn tối đa 5 hình ảnh thật</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer-lux p-4 bg-dark bg-opacity-50">
          <button class="btn btn-outline-secondary px-4 rounded-pill fw-bold" @click="$emit('close')" :disabled="isSubmitting">
            {{ allReviewed ? 'Đóng' : 'Để sau' }}
          </button>
          
          <button
            v-if="!allReviewed && !isLoadingStatus"
            class="btn btn-gold-simple px-5 rounded-pill fw-bold shadow-sm"
            @click="submitAllReviews"
            :disabled="isSubmitting || pendingCount === 0"
          >
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ isSubmitting ? 'Đang gửi...' : `Hoàn tất (${pendingCount})` }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue';
import { reviewService } from '../../services/reviewService';
import Swal from 'sweetalert2';

const props = defineProps({
  show: Boolean,
  order: Object
});

const emit = defineEmits(['close', 'success']);

const isSubmitting = ref(false);
const isLoadingStatus = ref(false);
const reviews = reactive([]);
const hoverStars = reactive([]);
const fileInputs = ref([]);
const reviewStatuses = reactive([]);

const pendingCount = computed(() => {
  if (!props.order?.items) return 0;
  return props.order.items.filter((_, i) => {
    const status = reviewStatuses[i];
    return !status || (status.canReview && !status.existingReview);
  }).length;
});

const allReviewed = computed(() => {
  if (!props.order?.items || props.order.items.length === 0) return false;
  if (isLoadingStatus.value) return false;
  return props.order.items.every((_, i) => {
    const status = reviewStatuses[i];
    return status && status.existingReview;
  });
});

watch(() => [props.show, props.order], ([newShow, newOrder]) => {
  if (newShow && newOrder) {
    initReviews();
    loadReviewStatuses();
  }
}, { immediate: true });

function initReviews() {
  if (!props.order || !props.order.items) return;

  reviews.length = 0;
  hoverStars.length = 0;
  reviewStatuses.length = 0;

  props.order.items.forEach(() => {
    reviews.push({
      rating: 5,
      comment: '',
      images: []
    });
    hoverStars.push(0);
    reviewStatuses.push(null);
  });
}

async function loadReviewStatuses() {
  if (!props.order?.id || !props.order?.items) return;
  isLoadingStatus.value = true;
  try {
    const statusPromises = props.order.items.map(item =>
      reviewService.getReviewStatus(props.order.id, item.productId)
    );
    const results = await Promise.all(statusPromises);
    results.forEach((status, i) => {
      reviewStatuses[i] = status;
    });
  } catch (err) {
    console.error('Load review statuses error:', err);
  } finally {
    isLoadingStatus.value = false;
  }
}

const setRating = (index, star) => {
  if (reviews[index]) reviews[index].rating = star;
};

const getRatingText = (rating) => {
  const texts = {
    1: 'Rất tệ',
    2: 'Không hài lòng',
    3: 'Bình thường',
    4: 'Hài lòng',
    5: 'Tuyệt vời'
  };
  return texts[rating] || '';
};

const getRatingColor = (rating) => {
  if (rating <= 2) return 'text-danger';
  if (rating === 3) return 'text-warning';
  return 'text-success';
};

const triggerFileInput = (index) => {
  fileInputs.value[index]?.click();
};

const handleFileChange = (event, index) => {
  const files = event.target.files;
  if (!files.length) return;

  const remainingSlots = 5 - reviews[index].images.length;
  const filesToProcess = Array.from(files).slice(0, remainingSlots);

  filesToProcess.forEach(file => {
    if (!file.type.startsWith('image/')) {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'warning',
        title: `File ${file.name} không phải là hình ảnh!`,
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'warning',
        title: `Ảnh ${file.name} vượt quá 2MB!`,
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      reviews[index].images.push(e.target.result);
    };
    reader.readAsDataURL(file);
  });

  event.target.value = '';
};

const removeImage = (reviewIdx, imgIdx) => {
  reviews[reviewIdx].images.splice(imgIdx, 1);
};

const submitAllReviews = async () => {
  isSubmitting.value = true;
  let successCount = 0;
  let failCount = 0;

  try {
    for (let i = 0; i < props.order.items.length; i++) {
      const status = reviewStatuses[i];
      if (status && status.existingReview) continue;
      if (status && !status.canReview) continue;

      const item = props.order.items[i];
      const reviewData = {
        productId: item.productId,
        orderId: props.order.id,
        rating: reviews[i].rating,
        comment: reviews[i].comment,
        images: reviews[i].images
      };

      try {
        await reviewService.submitReview(reviewData);
        successCount++;
        reviewStatuses[i] = { 
          canReview: false, 
          existingReview: { 
            rating: reviewData.rating, 
            comment: reviewData.comment, 
            images: reviewData.images,
            createdAt: new Date().toISOString()
          } 
        };
      } catch (err) {
        console.error(`Error submitting review for product ${item.productName}:`, err);
        failCount++;
      }
    }

    if (successCount > 0) {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: `Đã gửi ${successCount} đánh giá thành công!`,
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
      emit('success');
    }

    if (failCount > 0) {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'error',
        title: `Có ${failCount} đánh giá không gửi được. Vui lòng thử lại sau.`,
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
    }

    if (successCount > 0 && failCount === 0) {
      emit('close');
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.modal-overlay-lux {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.88);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-content-lux {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 20px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.modal-header-lux {
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #333;
  background: #222;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header-lux h3 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  color: #fff;
}

.close-btn {
  background: none;
  border: none;
  color: #888;
  font-size: 1.2rem;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #fff;
}

.modal-body-lux {
  padding: 2rem;
  overflow-y: auto;
  flex: 1;
}

.product-mini-img {
  width: 70px;
  height: 70px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: #252525;
}

.product-mini-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.smaller {
  font-size: 0.75rem;
}

.form-control-custom {
  width: 100%;
  background: #252525;
  border: 1px solid #444;
  border-radius: 12px;
  color: #fff;
  padding: 1rem;
  font-size: 0.95rem;
  resize: none;
  transition: border-color 0.2s;
}

.form-control-custom:focus {
  outline: none;
  border-color: #d4af37;
}

.btn-gold-simple {
  background: #d4af37;
  color: #000;
  transition: all 0.2s;
}

.btn-gold-simple:hover:not(:disabled) {
  background: #e5c048;
  transform: translateY(-1px);
}

.upload-trigger-simple {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  border: 1px dashed #555;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #888;
  transition: all 0.2s;
}

.upload-trigger-simple:hover {
  border-color: #d4af37;
  color: #d4af37;
  background: rgba(212, 175, 55, 0.05);
}

.upload-trigger-simple i {
  font-size: 1.4rem;
}

.upload-trigger-simple span {
  font-size: 0.8rem;
  font-weight: 600;
}

.upload-preview-simple {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  border: 1px solid #333;
}

.upload-preview-simple img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-img {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
}

.review-img-view-sm {
  width: 60px;
  height: 60px;
}

.review-img-view-sm img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.text-light-50 {
  color: rgba(255, 255, 255, 0.7);
}

.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

.loading-spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto;
}

.spinner-ring {
  width: 100%;
  height: 100%;
  border: 3px solid rgba(212, 175, 55, 0.2);
  border-top-color: #d4af37;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
