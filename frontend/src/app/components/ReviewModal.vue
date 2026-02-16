<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay-lux" @click.self="$emit('close')">
      <div class="modal-content-lux review-modal">
        <div class="modal-header-lux">
          <h3>
            <i class="bi bi-star-fill text-warning"></i>
            Đánh giá sản phẩm
          </h3>
          <button class="close-btn" @click="$emit('close')">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="modal-body-lux">
          <div v-if="order" class="order-products-review">
            <div 
              v-for="(item, index) in order.items" 
              :key="item.id" 
              class="product-review-item mb-4 pb-4 border-bottom"
            >
              <div class="d-flex gap-3 mb-3">
                <div class="product-mini-img">
                  <img :src="item.imageUrl || '/placeholder.png'" :alt="item.productName">
                </div>
                <div class="product-mini-info">
                  <h5 class="mb-1">{{ item.productName }}</h5>
                  <p class="text-muted small mb-0">
                    <span v-if="item.size">Size: {{ item.size }}</span>
                    <span v-if="item.color"> | Màu: {{ item.color }}</span>
                  </p>
                </div>
              </div>

              <!-- Star Rating -->
              <div class="rating-selection mb-3">
                <p class="mb-2 fw-bold small text-uppercase ls-wide">Chất lượng sản phẩm:</p>
                <div class="stars">
                  <i 
                    v-for="star in 5" 
                    :key="star"
                    :class="['bi', (reviews[index].rating >= star ? 'bi-star-fill' : 'bi-star')]"
                    @click="setRating(index, star)"
                    @mouseover="hoverStars[index] = star"
                    @mouseleave="hoverStars[index] = 0"
                  ></i>
                  <span class="rating-text ms-3 fw-bold" :class="getRatingColor(reviews[index].rating)">
                    {{ getRatingText(reviews[index].rating) }}
                  </span>
                </div>
              </div>

              <!-- Comment -->
              <div class="comment-field mb-3">
                <textarea 
                  v-model="reviews[index].comment"
                  class="form-control-lux" 
                  rows="3" 
                  placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
                ></textarea>
              </div>

              <!-- Image Upload -->
              <div class="image-upload-section">
                <div class="d-flex flex-wrap gap-2 mb-2">
                  <div 
                    v-for="(img, imgIdx) in reviews[index].images" 
                    :key="imgIdx" 
                    class="upload-preview"
                  >
                    <img :src="img" alt="preview">
                    <button class="remove-img" @click="removeImage(index, imgIdx)">
                      <i class="bi bi-x"></i>
                    </button>
                  </div>
                  <div 
                    v-if="reviews[index].images.length < 5"
                    class="upload-trigger" 
                    @click="triggerFileInput(index)"
                  >
                    <i class="bi bi-camera"></i>
                    <span>Thêm ảnh</span>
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
                <p class="text-muted smaller mb-0">Tối đa 5 hình ảnh (định dạng JPG, PNG, GIF)</p>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer-lux">
          <button class="btn-lux btn-outline" @click="$emit('close')" :disabled="isSubmitting">
            Hủy bỏ
          </button>
          <button class="btn-lux btn-gold" @click="submitAllReviews" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue';
import { reviewService } from '../../services/reviewService';
import { useToast } from 'vue-toastification';

const props = defineProps({
  show: Boolean,
  order: Object
});

const emit = defineEmits(['close', 'success']);
const toast = useToast();

const isSubmitting = ref(false);
const reviews = reactive([]);
const hoverStars = reactive([]);
const fileInputs = ref([]);

watch(() => props.order, (newOrder) => {
  if (newOrder) {
    initReviews();
  }
}, { immediate: true });

function initReviews() {
  if (!props.order || !props.order.items) return;
  
  reviews.length = 0;
  hoverStars.length = 0;
  
  props.order.items.forEach(() => {
    reviews.push({
      productId: null, // will be set from item.productId or item.productVariant.productId
      rating: 5,
      comment: '',
      images: []
    });
    hoverStars.push(0);
  });
}

const setRating = (index, star) => {
  reviews[index].rating = star;
};

const getRatingText = (rating) => {
  const texts = {
    1: 'Tệ',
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
      toast.warning(`File ${file.name} không phải là hình ảnh!`);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.warning(`Ảnh ${file.name} vượt quá 2MB!`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      reviews[index].images.push(e.target.result);
    };
    reader.readAsDataURL(file);
  });
  
  // Reset input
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
        const item = props.order.items[i];
        const reviewData = {
            productId: item.productId,
            rating: reviews[i].rating,
            comment: reviews[i].comment,
            images: reviews[i].images
        };

        try {
            await reviewService.submitReview(reviewData);
            successCount++;
        } catch (err) {
            console.error(`Error submitting review for product ${item.productName}:`, err);
            failCount++;
        }
    }

    if (successCount > 0) {
        toast.success(`Đã gửi ${successCount} đánh giá thành công!`);
        emit('success');
        emit('close');
    }

    if (failCount > 0) {
        toast.error(`Có ${failCount} đánh giá không gửi được. Vui lòng thử lại sau.`);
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
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  padding: 1rem;
}

.modal-content-lux {
  background: linear-gradient(180deg, #1e1e1e 0%, #141414 100%);
  border: 1px solid rgba(212, 175, 55, 0.2);
  border-radius: 24px;
  width: 100%;
  max-width: 600px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.review-modal {
  max-width: 650px;
  width: 95%;
  max-height: 90vh;
}

.modal-header-lux {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid rgba(212, 175, 55, 0.1);
}

.modal-header-lux h3 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: #fff;
  margin: 0;
}

.close-btn {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(255, 100, 100, 0.1);
  border-color: rgba(255, 100, 100, 0.3);
  color: #ff6b6b;
}

.modal-footer-lux {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.modal-body-lux {
  overflow-y: auto;
  padding-right: 1rem;
}

.product-review-item:last-child {
  border-bottom: none !important;
  margin-bottom: 0 !important;
  padding-bottom: 0 !important;
}

/* Buttons */
.btn-lux {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  text-decoration: none;
}

.btn-outline {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
}

.btn-outline:hover {
  border-color: rgba(212, 175, 55, 0.5);
  color: #d4af37;
}

.btn-gold {
  background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
  color: #0f0f0f;
  box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.btn-gold:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
}

.form-control-lux {
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: #fff;
  padding: 0.75rem 1rem;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.3s ease;
}

.form-control-lux:focus {
  border-color: rgba(212, 175, 55, 0.5);
  background: rgba(255, 255, 255, 0.08);
}

.product-mini-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.product-mini-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-mini-info h5 {
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
}

.rating-selection .stars {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.rating-selection .stars i {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.rating-selection .stars i.bi-star-fill {
  color: #ffc107;
  filter: drop-shadow(0 0 5px rgba(255, 193, 7, 0.3));
}

.rating-selection .stars i:hover {
  transform: scale(1.2);
}

.rating-text {
  font-size: 0.85rem;
}

.upload-preview {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.upload-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-img {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  background: rgba(0,0,0,0.7);
  color: #fff;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
}

.upload-trigger {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  border: 2px dashed rgba(212, 175, 55, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: rgba(212, 175, 55, 0.7);
}

.upload-trigger:hover {
  background: rgba(212, 175, 55, 0.05);
  border-color: #d4af37;
  color: #d4af37;
}

.upload-trigger i {
  font-size: 1.25rem;
}

.upload-trigger span {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.ls-wide { letter-spacing: 0.05em; }

/* Custom Scrollbar */
.modal-body-lux::-webkit-scrollbar {
  width: 4px;
}

.modal-body-lux::-webkit-scrollbar-thumb {
  background: rgba(212, 175, 55, 0.2);
  border-radius: 10px;
}
</style>
