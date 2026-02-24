<script setup>
import { ref, watch, computed } from 'vue';
import { orderService } from '../../../services/orderService';
import { useToast } from 'vue-toastification';

const props = defineProps({
    show: { type: Boolean, default: false },
    order: { type: Object, default: null }
});

const emit = defineEmits(['close', 'success']);
const toast = useToast();

// Lý do trả hàng phổ biến
const returnReasons = [
    'Sản phẩm bị lỗi/hỏng khi nhận',
    'Sản phẩm không đúng mô tả (màu sắc, kích thước)',
    'Nhận sai sản phẩm/thiếu hàng',
    'Sản phẩm kém chất lượng so với quảng cáo',
    'Sản phẩm bị ẩm, mốc, hết hạn sử dụng',
    'Không còn nhu cầu sử dụng',
    'Khác'
];

const selectedReason = ref('');
const customReason = ref('');
const uploadedImages = ref([]); // Danh sách { file, dataUrl }
const isSubmitting = ref(false);
const isDragging = ref(false);
const fileInputRef = ref(null);

// Reset form khi modal đóng/mở
watch(() => props.show, (val) => {
    if (val) {
        selectedReason.value = '';
        customReason.value = '';
        uploadedImages.value = [];
    }
});

// Kiểm tra thời hạn 24h
const hoursElapsed = computed(() => {
    if (!props.order?.updatedAt && !props.order?.deliveredAt) return 0;
    const deliveredTime = new Date(props.order.updatedAt || props.order.deliveredAt);
    const now = new Date();
    return (now - deliveredTime) / (1000 * 60 * 60);
});

const isWithin24h = computed(() => hoursElapsed.value < 24);

const remainingHours = computed(() => {
    const remaining = 24 - hoursElapsed.value;
    if (remaining <= 0) return '0 giờ';
    const hours = Math.floor(remaining);
    const minutes = Math.floor((remaining - hours) * 60);
    if (hours === 0) return `${minutes} phút`;
    return `${hours} giờ ${minutes} phút`;
});

const canSubmit = computed(() => {
    if (!selectedReason.value) return false;
    if (selectedReason.value === 'Khác' && !customReason.value.trim()) return false;
    return true;
});

// ====== Xử lý upload ảnh ======
const triggerFileInput = () => {
    fileInputRef.value?.click();
};

const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    processFiles(files);
    event.target.value = '';
};

const handleDrop = (event) => {
    isDragging.value = false;
    const files = Array.from(event.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    processFiles(files);
};

const processFiles = (files) => {
    if (uploadedImages.value.length + files.length > 5) {
        toast.warning('Tối đa 5 ảnh!');
        files = files.slice(0, 5 - uploadedImages.value.length);
    }
    files.forEach(file => {
        if (file.size > 5 * 1024 * 1024) {
            toast.warning(`Ảnh "${file.name}" quá lớn (tối đa 5MB).`);
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImages.value.push({
                file,
                dataUrl: e.target.result
            });
        };
        reader.readAsDataURL(file);
    });
};

const removeImage = (index) => {
    uploadedImages.value.splice(index, 1);
};

// ====== Submit ======
const submitReturn = async () => {
    if (!canSubmit.value) {
        toast.warning('Vui lòng chọn lý do trả hàng!');
        return;
    }
    if (!isWithin24h.value) {
        toast.error('Đã quá 24 giờ, không thể yêu cầu trả hàng!');
        return;
    }

    isSubmitting.value = true;
    try {
        const payload = {
            orderId: props.order.id,
            reason: selectedReason.value,
            customReason: selectedReason.value === 'Khác' ? customReason.value.trim() : null,
            imageUrls: uploadedImages.value.map(img => img.dataUrl)
        };

        const response = await orderService.createReturnRequest(payload);
        if (response.success) {
            toast.success('Gửi yêu cầu trả hàng thành công! Vui lòng chờ admin xét duyệt.');
            emit('success', response.returnRequest);
            emit('close');
        } else {
            toast.error(response.message || 'Không thể gửi yêu cầu!');
        }
    } catch (error) {
        toast.error(error.message || 'Có lỗi xảy ra, vui lòng thử lại!');
    } finally {
        isSubmitting.value = false;
    }
};
</script>

<template>
    <Teleport to="body">
        <Transition name="modal-fade">
            <div v-if="show" class="rr-overlay" @click.self="$emit('close')">
                <div class="rr-modal">
                    <!-- Header -->
                    <div class="rr-header">
                        <div class="rr-header-icon">
                            <i class="bi bi-arrow-return-left"></i>
                        </div>
                        <div class="rr-header-text">
                            <h3>Yêu Cầu Trả Hàng / Hoàn Tiền</h3>
                            <p v-if="order">Đơn hàng: <strong>{{ order.orderNumber }}</strong></p>
                        </div>
                        <button class="rr-close-btn" @click="$emit('close')">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>

                    <div class="rr-body">
                        <!-- Countdown Banner -->
                        <div v-if="isWithin24h" class="rr-timer-banner">
                            <div class="timer-icon">
                                <i class="bi bi-clock-history"></i>
                            </div>
                            <div class="timer-text">
                                <span class="timer-label">Thời hạn còn lại để trả hàng</span>
                                <span class="timer-value">{{ remainingHours }}</span>
                            </div>
                            <div class="timer-note">Chính sách trả hàng trong 24 giờ</div>
                        </div>

                        <div v-else class="rr-expired-banner">
                            <i class="bi bi-exclamation-triangle-fill"></i>
                            <span>Đã quá thời hạn 24 giờ. Không thể yêu cầu trả hàng cho đơn này.</span>
                        </div>

                        <!-- Policy Info -->
                        <div class="rr-policy-card">
                            <div class="policy-title">
                                <i class="bi bi-shield-check"></i>
                                Chính sách trả hàng
                            </div>
                            <ul class="policy-list">
                                <li><i class="bi bi-check2"></i> Trả hàng trong vòng <strong>24 giờ</strong> sau khi nhận</li>
                                <li><i class="bi bi-check2"></i> Sản phẩm còn nguyên vẹn, chưa qua sử dụng</li>
                                <li><i class="bi bi-check2"></i> Đầy đủ tem, nhãn, hóa đơn kèm theo</li>
                                <li><i class="bi bi-info-circle"></i> Hoàn tiền sau 3-5 ngày làm việc (sau khi admin duyệt)</li>
                            </ul>
                        </div>

                        <!-- Reason Section -->
                        <div class="rr-section">
                            <div class="rr-section-title">
                                <i class="bi bi-chat-square-text"></i>
                                Lý do trả hàng <span class="required">*</span>
                            </div>
                            <div class="reason-grid">
                                <label
                                    v-for="reason in returnReasons"
                                    :key="reason"
                                    :class="['reason-card', { active: selectedReason === reason }]"
                                >
                                    <input
                                        type="radio"
                                        :value="reason"
                                        v-model="selectedReason"
                                        :disabled="!isWithin24h"
                                    />
                                    <div class="reason-card-inner">
                                        <div class="reason-radio-dot"></div>
                                        <span>{{ reason }}</span>
                                    </div>
                                </label>
                            </div>

                            <!-- Custom Reason Textarea -->
                            <Transition name="slide-down">
                                <div v-if="selectedReason === 'Khác'" class="custom-reason-box">
                                    <div class="custom-reason-label">
                                        <i class="bi bi-pencil-square"></i>
                                        Mô tả chi tiết lý do của bạn
                                    </div>
                                    <textarea
                                        v-model="customReason"
                                        class="rr-textarea"
                                        rows="4"
                                        placeholder="Ví dụ: Sản phẩm bị vỡ lớp sơn tại góc trên bên phải..."
                                        :disabled="!isWithin24h"
                                        maxlength="500"
                                    ></textarea>
                                    <div class="char-count">{{ customReason.length }}/500 ký tự</div>
                                </div>
                            </Transition>
                        </div>

                        <!-- Image Upload Section -->
                        <div class="rr-section">
                            <div class="rr-section-title">
                                <i class="bi bi-images"></i>
                                Hình ảnh minh chứng <span class="optional">(Tùy chọn, tối đa 5 ảnh)</span>
                            </div>

                            <!-- Dropzone -->
                            <div
                                :class="['rr-dropzone', { dragging: isDragging, disabled: !isWithin24h }]"
                                @dragover.prevent="isDragging = true"
                                @dragleave="isDragging = false"
                                @drop.prevent="handleDrop"
                                @click="isWithin24h && triggerFileInput()"
                            >
                                <input
                                    ref="fileInputRef"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    style="display:none"
                                    @change="handleFileChange"
                                />
                                <div class="dropzone-content">
                                    <div class="dropzone-icon">
                                        <i class="bi bi-cloud-upload"></i>
                                    </div>
                                    <p class="dropzone-text">
                                        <strong>Kéo thả ảnh vào đây</strong> hoặc
                                        <span class="dropzone-link">chọn từ thiết bị</span>
                                    </p>
                                    <p class="dropzone-hint">PNG, JPG, WEBP – Tối đa 5MB mỗi ảnh</p>
                                </div>
                            </div>

                            <!-- Image Preview Grid -->
                            <div v-if="uploadedImages.length > 0" class="image-preview-grid">
                                <div
                                    v-for="(img, idx) in uploadedImages"
                                    :key="idx"
                                    class="image-thumb"
                                >
                                    <img :src="img.dataUrl" :alt="`Ảnh ${idx + 1}`" />
                                    <button class="remove-img-btn" @click="removeImage(idx)" title="Xóa ảnh">
                                        <i class="bi bi-x"></i>
                                    </button>
                                    <div class="img-overlay">
                                        <i class="bi bi-eye"></i>
                                    </div>
                                </div>
                                <div
                                    v-if="uploadedImages.length < 5"
                                    class="image-thumb add-more"
                                    @click="isWithin24h && triggerFileInput()"
                                >
                                    <i class="bi bi-plus-lg"></i>
                                    <span>Thêm</span>
                                </div>
                            </div>
                        </div>

                        <!-- Notice -->
                        <div class="rr-notice">
                            <i class="bi bi-info-circle-fill"></i>
                            <p>Sau khi gửi yêu cầu, đội ngũ admin sẽ xem xét và phản hồi trong vòng 1-2 ngày làm việc. Bạn sẽ nhận thông báo qua hệ thống.</p>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="rr-footer">
                        <button class="rr-btn rr-btn-cancel" @click="$emit('close')" :disabled="isSubmitting">
                            <i class="bi bi-x-circle"></i>
                            Hủy bỏ
                        </button>
                        <button
                            class="rr-btn rr-btn-submit"
                            @click="submitReturn"
                            :disabled="!canSubmit || !isWithin24h || isSubmitting"
                        >
                            <span v-if="isSubmitting" class="btn-spinner"></span>
                            <i v-else class="bi bi-send-check"></i>
                            {{ isSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu trả hàng' }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
/* =========================================
   OVERLAY & MODAL WRAPPER
   ========================================= */
.rr-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.88);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 1rem;
}

.rr-modal {
    background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f1117 100%);
    border: 1px solid rgba(212, 175, 55, 0.25);
    border-radius: 28px;
    width: 100%;
    max-width: 680px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-shadow:
        0 30px 80px rgba(0, 0, 0, 0.6),
        0 0 0 1px rgba(255, 255, 255, 0.03),
        inset 0 1px 0 rgba(255, 255, 255, 0.05);
    overflow: hidden;
}

/* =========================================
   HEADER
   ========================================= */
.rr-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem 2rem;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.08) 0%, rgba(212, 175, 55, 0.03) 100%);
    border-bottom: 1px solid rgba(212, 175, 55, 0.12);
    position: relative;
}

.rr-header-icon {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #d4af37, #c9a227);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.3rem;
    color: #0f0f0f;
    flex-shrink: 0;
    box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.rr-header-text h3 {
    font-size: 1.15rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.2rem;
}

.rr-header-text p {
    font-size: 0.82rem;
    color: rgba(255, 255, 255, 0.55);
    margin: 0;
}

.rr-header-text strong {
    color: #d4af37;
}

.rr-close-btn {
    position: absolute;
    right: 1.5rem;
    top: 50%;
    transform: translateY(-50%);
    width: 38px;
    height: 38px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.55);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.25s;
    font-size: 0.95rem;
}

.rr-close-btn:hover {
    background: rgba(244, 67, 54, 0.12);
    border-color: rgba(244, 67, 54, 0.3);
    color: #ff6b6b;
}

/* =========================================
   BODY
   ========================================= */
.rr-body {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    scrollbar-width: thin;
    scrollbar-color: rgba(212, 175, 55, 0.2) transparent;
}

.rr-body::-webkit-scrollbar { width: 4px; }
.rr-body::-webkit-scrollbar-thumb { background: rgba(212, 175, 55, 0.25); border-radius: 10px; }

/* =========================================
   TIMER BANNER
   ========================================= */
.rr-timer-banner {
    background: linear-gradient(135deg, rgba(76, 175, 80, 0.12) 0%, rgba(76, 175, 80, 0.06) 100%);
    border: 1px solid rgba(76, 175, 80, 0.25);
    border-radius: 16px;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    position: relative;
    overflow: hidden;
}

.rr-timer-banner::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #4caf50, transparent);
    animation: scan 2s linear infinite;
}

@keyframes scan {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
}

.timer-icon {
    width: 44px;
    height: 44px;
    background: rgba(76, 175, 80, 0.15);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    color: #4caf50;
    flex-shrink: 0;
}

.timer-text {
    display: flex;
    flex-direction: column;
    flex: 1;
}

.timer-label {
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.6);
}

.timer-value {
    font-size: 1.3rem;
    font-weight: 700;
    color: #4caf50;
    letter-spacing: -0.5px;
}

.timer-note {
    font-size: 0.75rem;
    color: rgba(76, 175, 80, 0.7);
    align-self: flex-end;
}

.rr-expired-banner {
    background: rgba(244, 67, 54, 0.08);
    border: 1px solid rgba(244, 67, 54, 0.25);
    border-radius: 14px;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #ff6b6b;
    font-size: 0.9rem;
    font-weight: 500;
}

.rr-expired-banner i { font-size: 1.3rem; flex-shrink: 0; }

/* =========================================
   POLICY CARD
   ========================================= */
.rr-policy-card {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 14px;
    padding: 1rem 1.25rem;
}

.policy-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    font-weight: 700;
    color: #d4af37;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 0.75rem;
}

.policy-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.policy-list li {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.7);
}

.policy-list li i.bi-check2 { color: #4caf50; flex-shrink: 0; margin-top: 2px; }
.policy-list li i.bi-info-circle { color: #2196f3; flex-shrink: 0; margin-top: 2px; }

/* =========================================
   SECTION
   ========================================= */
.rr-section { display: flex; flex-direction: column; gap: 0.75rem; }

.rr-section-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    font-weight: 700;
    color: #fff;
}

.rr-section-title i { color: #d4af37; }
.required { color: #f44336; margin-left: 2px; }
.optional { font-size: 0.78rem; color: rgba(255, 255, 255, 0.4); font-weight: 400; }

/* =========================================
   REASON GRID
   ========================================= */
.reason-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
}

.reason-card {
    cursor: pointer;
    user-select: none;
}

.reason-card input { display: none; }

.reason-card-inner {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    padding: 0.85rem 1rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 12px;
    transition: all 0.25s;
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.75);
    line-height: 1.4;
}

.reason-card:hover .reason-card-inner {
    background: rgba(212, 175, 55, 0.06);
    border-color: rgba(212, 175, 55, 0.2);
    color: #fff;
}

.reason-card.active .reason-card-inner {
    background: rgba(212, 175, 55, 0.1);
    border-color: rgba(212, 175, 55, 0.5);
    color: #fff;
}

.reason-radio-dot {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    flex-shrink: 0;
    margin-top: 1px;
    transition: all 0.25s;
    position: relative;
}

.reason-card.active .reason-radio-dot {
    border-color: #d4af37;
    background: rgba(212, 175, 55, 0.15);
}

.reason-card.active .reason-radio-dot::after {
    content: '';
    position: absolute;
    width: 8px;
    height: 8px;
    background: #d4af37;
    border-radius: 50%;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

/* =========================================
   CUSTOM REASON
   ========================================= */
.custom-reason-box {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(212, 175, 55, 0.15);
    border-radius: 14px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.custom-reason-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.82rem;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.7);
}

.custom-reason-label i { color: #d4af37; }

.rr-textarea {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    color: #fff;
    padding: 0.75rem 1rem;
    font-size: 0.88rem;
    font-family: inherit;
    outline: none;
    resize: vertical;
    min-height: 90px;
    transition: border-color 0.25s;
    box-sizing: border-box;
}

.rr-textarea:focus { border-color: rgba(212, 175, 55, 0.4); }
.rr-textarea::placeholder { color: rgba(255, 255, 255, 0.25); }

.char-count {
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.35);
    text-align: right;
}

/* =========================================
   DROPZONE
   ========================================= */
.rr-dropzone {
    border: 2px dashed rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    padding: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
    background: rgba(255, 255, 255, 0.02);
}

.rr-dropzone:hover:not(.disabled) {
    border-color: rgba(212, 175, 55, 0.35);
    background: rgba(212, 175, 55, 0.04);
}

.rr-dropzone.dragging {
    border-color: #d4af37;
    background: rgba(212, 175, 55, 0.08);
    transform: scale(1.01);
}

.rr-dropzone.disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.dropzone-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    text-align: center;
}

.dropzone-icon {
    width: 52px;
    height: 52px;
    background: rgba(212, 175, 55, 0.08);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: rgba(212, 175, 55, 0.6);
    margin-bottom: 0.25rem;
}

.dropzone-text {
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.65);
    margin: 0;
}

.dropzone-link { color: #d4af37; text-decoration: underline; }

.dropzone-hint {
    font-size: 0.78rem;
    color: rgba(255, 255, 255, 0.3);
    margin: 0;
}

/* =========================================
   IMAGE PREVIEW
   ========================================= */
.image-preview-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
}

.image-thumb {
    width: 90px;
    height: 90px;
    border-radius: 12px;
    overflow: hidden;
    position: relative;
    border: 1px solid rgba(255, 255, 255, 0.08);
    cursor: pointer;
}

.image-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.3s;
}

.image-thumb:hover img { transform: scale(1.08); }

.img-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 1.2rem;
    opacity: 0;
    transition: opacity 0.2s;
}

.image-thumb:hover .img-overlay { opacity: 1; }

.remove-img-btn {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 22px;
    height: 22px;
    background: rgba(244, 67, 54, 0.85);
    border: none;
    border-radius: 6px;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    z-index: 2;
    transition: all 0.2s;
}

.remove-img-btn:hover { background: #f44336; transform: scale(1.1); }

.image-thumb.add-more {
    background: rgba(255, 255, 255, 0.03);
    border: 2px dashed rgba(255, 255, 255, 0.12);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    color: rgba(255, 255, 255, 0.35);
    font-size: 0.75rem;
    transition: all 0.25s;
}

.image-thumb.add-more:hover {
    border-color: rgba(212, 175, 55, 0.35);
    color: #d4af37;
}

.image-thumb.add-more i { font-size: 1.3rem; }

/* =========================================
   NOTICE
   ========================================= */
.rr-notice {
    background: rgba(33, 150, 243, 0.06);
    border: 1px solid rgba(33, 150, 243, 0.15);
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
}

.rr-notice i {
    color: #2196f3;
    font-size: 1rem;
    flex-shrink: 0;
    margin-top: 2px;
}

.rr-notice p {
    font-size: 0.82rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
    line-height: 1.6;
}

/* =========================================
   FOOTER
   ========================================= */
.rr-footer {
    padding: 1.25rem 2rem 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    background: rgba(0, 0, 0, 0.2);
}

.rr-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.3s;
    font-family: inherit;
}

.rr-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    transform: none !important;
}

.rr-btn-cancel {
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: rgba(255, 255, 255, 0.7);
}

.rr-btn-cancel:hover:not(:disabled) {
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
    background: rgba(255, 255, 255, 0.04);
}

.rr-btn-submit {
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    color: #0f0f0f;
    box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.rr-btn-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.45);
}

.btn-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(0, 0, 0, 0.3);
    border-top-color: #0f0f0f;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* =========================================
   TRANSITIONS
   ========================================= */
.modal-fade-enter-active,
.modal-fade-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
    opacity: 0;
}

.modal-fade-enter-from .rr-modal,
.modal-fade-leave-to .rr-modal {
    transform: scale(0.92) translateY(20px);
}

.slide-down-enter-active,
.slide-down-leave-active {
    transition: all 0.3s ease;
    overflow: hidden;
}

.slide-down-enter-from,
.slide-down-leave-to {
    max-height: 0;
    opacity: 0;
    transform: translateY(-8px);
}

.slide-down-enter-to,
.slide-down-leave-from {
    max-height: 200px;
    opacity: 1;
    transform: translateY(0);
}

/* =========================================
   RESPONSIVE
   ========================================= */
@media (max-width: 600px) {
    .rr-modal {
        max-height: 96vh;
        border-radius: 20px;
    }

    .rr-header, .rr-body, .rr-footer {
        padding-left: 1.25rem;
        padding-right: 1.25rem;
    }

    .reason-grid {
        grid-template-columns: 1fr;
    }

    .rr-footer {
        flex-direction: column-reverse;
    }

    .rr-btn { width: 100%; justify-content: center; }
}
</style>
