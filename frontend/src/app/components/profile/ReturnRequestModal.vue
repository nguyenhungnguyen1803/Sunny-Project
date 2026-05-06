<script setup>
import { ref, watch, computed } from 'vue';
import { orderService } from '../../../services/orderService';
import Swal from 'sweetalert2';

const props = defineProps({
    show: { type: Boolean, default: false },
    order: { type: Object, default: null }
});

const emit = defineEmits(['close', 'success']);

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
        Swal.fire({
            toast: true, position: 'top-end', icon: 'warning',
            title: 'Tối đa 5 ảnh!',
            showConfirmButton: false, timer: 2000, timerProgressBar: true
        });
        files = files.slice(0, 5 - uploadedImages.value.length);
    }
    files.forEach(file => {
        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                toast: true, position: 'top-end', icon: 'warning',
                title: `Ảnh "${file.name}" quá lớn (tối đa 5MB).`,
                showConfirmButton: false, timer: 2000, timerProgressBar: true
            });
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
        Swal.fire({
            toast: true, position: 'top-end', icon: 'warning',
            title: 'Vui lòng chọn lý do trả hàng!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        return;
    }
    if (!isWithin24h.value) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: 'Đã quá 24 giờ, không thể yêu cầu trả hàng!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        return;
    }

    isSubmitting.value = true;
    try {
        const payload = new FormData();
        payload.append('orderId', props.order.id);
        payload.append('reason', selectedReason.value);
        
        if (selectedReason.value === 'Khác' && customReason.value.trim()) {
            payload.append('customReason', customReason.value.trim());
        }

        // Append each file from uploadedImages
        uploadedImages.value.forEach(img => {
            payload.append('images', img.file);
        });

        const response = await orderService.createReturnRequest(payload);
        if (response.success) {
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: 'Gửi yêu cầu trả hàng thành công! Vui lòng chờ admin xét duyệt.',
                showConfirmButton: false, timer: 4000, timerProgressBar: true
            });
            emit('success', response.returnRequest);
            emit('close');
        } else {
            Swal.fire({
                toast: true, position: 'top-end', icon: 'error',
                title: response.message || 'Không thể gửi yêu cầu!',
                showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
        }
    } catch (error) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: error.message || 'Có lỗi xảy ra, vui lòng thử lại!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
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
                                <span class="timer-note">Chính sách trả hàng trong 24 giờ</span>
                            </div>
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
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 1rem;
}

.rr-modal {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 28px;
    width: 100%;
    max-width: 680px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
    overflow: hidden;
}

/* =========================================
   HEADER
   ========================================= */
.rr-header {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 1.75rem 2rem;
    background: #fafafa;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    position: relative;
}

.rr-header-icon {
    width: 48px;
    height: 48px;
    background: #1a1a1a;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.3rem;
    color: #fff;
    flex-shrink: 0;
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.rr-header-text h3 {
    font-size: 1.25rem;
    font-weight: 800;
    color: #1a1a1a;
    margin: 0 0 0.2rem;
}

.rr-header-text p {
    font-size: 0.85rem;
    color: #666;
    margin: 0;
}

.rr-header-text strong {
    color: #1a1a1a;
    font-weight: 800;
}

.rr-close-btn {
    position: absolute;
    right: 1.5rem;
    top: 50%;
    transform: translateY(-50%);
    width: 38px;
    height: 38px;
    background: #fff;
    border: 1px solid #eee;
    border-radius: 10px;
    color: #adb5bd;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
}

.rr-close-btn:hover {
    background: #fff5f5;
    border-color: #fee2e2;
    color: #dc3545;
}

/* =========================================
   BODY
   ========================================= */
.rr-body {
    flex: 1;
    overflow-y: auto;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 2rem;
    scrollbar-width: thin;
    scrollbar-color: rgba(0, 0, 0, 0.1) transparent;
}

.rr-body::-webkit-scrollbar { width: 4px; }
.rr-body::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.15); border-radius: 10px; }

/* =========================================
   TIMER BANNER
   ========================================= */
.rr-timer-banner {
    background: #f0fff4;
    border: 1px solid #c6f6d5;
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1.25rem;
    position: relative;
    overflow: visible;
}

.rr-timer-banner::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #4caf50, transparent);
    animation: scan 2s linear infinite;
    border-radius: 16px 16px 0 0;
    overflow: hidden;
}

@keyframes scan {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
}

.timer-icon {
    width: 48px;
    height: 48px;
    background: #fff;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: #38a169;
    box-shadow: 0 4px 10px rgba(56, 161, 105, 0.1);
    flex-shrink: 0;
}

.timer-text {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 0.25rem;
    min-width: 0;
}

.timer-label {
    display: block;
    font-size: 0.8rem;
    font-weight: 700;
    color: #2f855a;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: normal;
    word-break: break-word;
}

.timer-value {
    font-size: 1.4rem;
    font-weight: 900;
    color: #1a1a1a;
    letter-spacing: -0.5px;
    white-space: nowrap;
}

.timer-note {
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 700;
    color: #38a169;
    background: #fff;
    padding: 0.3rem 0.65rem;
    border-radius: 100px;
    margin-top: 0.25rem;
    align-self: flex-start;
    border: 1px solid #c6f6d5;
}

.rr-expired-banner {
    background: #fff5f5;
    border: 1px solid #fed7d7;
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    color: #c53030;
    font-weight: 700;
    font-size: 0.9rem;
}

.rr-expired-banner i { font-size: 1.3rem; flex-shrink: 0; }

/* =========================================
   POLICY CARD
   ========================================= */
.rr-policy-card {
    background: #f8f9fa;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 20px;
    padding: 1.5rem;
}

.policy-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.85rem;
    font-weight: 800;
    color: #1a1a1a;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.25rem;
}

.policy-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
}

.policy-list li {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    font-size: 0.9rem;
    color: #4a5568;
    font-weight: 500;
}

.policy-list li i.bi-check2 { font-size: 1.1rem; color: #38a169; flex-shrink: 0; margin-top: 2px; }
.policy-list li i.bi-info-circle { font-size: 1.1rem; color: #2196f3; flex-shrink: 0; margin-top: 2px; }

/* =========================================
   SECTION
   ========================================= */
.rr-section { display: flex; flex-direction: column; gap: 1rem; }

.rr-section-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1rem;
    font-weight: 800;
    color: #1a1a1a;
}

.rr-section-title i { color: #adb5bd; }
.required { color: #e53e3e; margin-left: 2px; }
.optional { font-size: 0.8rem; font-weight: 500; color: #adb5bd; }

/* =========================================
   REASON GRID
   ========================================= */
.reason-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
}

.reason-card {
    cursor: pointer;
    user-select: none;
}

.reason-card input { display: none; }

.reason-card-inner {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.25rem;
    background: #fff;
    border: 1.5px solid #eee;
    border-radius: 16px;
    transition: all 0.2s;
    font-size: 0.9rem;
    font-weight: 600;
    color: #4a5568;
    line-height: 1.4;
}

.reason-card:hover .reason-card-inner {
    border-color: #1a1a1a;
    background: #fdfdfd;
    color: #1a1a1a;
}

.reason-card.active .reason-card-inner {
    border-color: #1a1a1a;
    background: #fafafa;
    color: #1a1a1a;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.reason-radio-dot {
    width: 20px;
    height: 20px;
    border: 2px solid #eee;
    border-radius: 50%;
    flex-shrink: 0;
    margin-top: 0px;
    transition: all 0.2s;
    position: relative;
}

.reason-card.active .reason-radio-dot {
    border-color: #1a1a1a;
    background: transparent;
}

.reason-card.active .reason-radio-dot::after {
    content: '';
    position: absolute;
    inset: 4px;
    background: #1a1a1a;
    border-radius: 50%;
}

/* =========================================
   CUSTOM REASON
   ========================================= */
.custom-reason-box {
    background: #f8f9fa;
    border: 1px solid #eee;
    border-radius: 16px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 0.5rem;
}

.custom-reason-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.82rem;
    font-weight: 600;
    color: #4a5568;
}

.custom-reason-label i { color: #adb5bd; }

.rr-textarea {
    width: 100%;
    background: #fdfdfd;
    border: 1.5px solid #eee;
    border-radius: 16px;
    color: #1a1a1a;
    padding: 1.25rem;
    font-size: 0.95rem;
    font-family: inherit;
    font-weight: 500;
    outline: none;
    resize: vertical;
    min-height: 120px;
    transition: all 0.2s;
    box-sizing: border-box;
}

.rr-textarea:focus {
    border-color: #1a1a1a;
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.05);
}
.rr-textarea::placeholder { color: #adb5bd; }

.char-count {
    font-size: 0.75rem;
    font-weight: 700;
    color: #adb5bd;
    text-align: right;
}

/* =========================================
   DROPZONE
   ========================================= */
.rr-dropzone {
    border: 2px dashed #eee;
    border-radius: 20px;
    padding: 3rem;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    background: #fafafa;
}

.rr-dropzone:hover:not(.disabled) {
    border-color: #adb5bd;
    background: #f8f9fa;
}

.rr-dropzone.dragging {
    border-color: #1a1a1a;
    background: rgba(0, 0, 0, 0.02);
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
    background: #f0f0f0;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.5rem;
    color: #adb5bd;
    margin-bottom: 1rem;
}

.dropzone-text {
    font-size: 0.95rem;
    color: #4a5568;
    margin: 0 0 0.5rem;
}

.dropzone-link { color: #1a1a1a; font-weight: 800; text-decoration: underline; }

.dropzone-hint {
    font-size: 0.8rem;
    color: #adb5bd;
    margin: 0;
}

/* =========================================
   IMAGE PREVIEW
   ========================================= */
.image-preview-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}

.image-thumb {
    width: 100px;
    height: 100px;
    border-radius: 16px;
    overflow: hidden;
    position: relative;
    border: 1.5px solid #eee;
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
    top: 0.5rem;
    right: 0.5rem;
    width: 24px;
    height: 24px;
    background: rgba(0, 0, 0, 0.6);
    border: none;
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    z-index: 2;
    transition: all 0.2s;
    backdrop-filter: blur(4px);
}

.remove-img-btn:hover { background: #dc3545; transform: scale(1.1); }

.image-thumb.add-more {
    background: #f8f9fa;
    border: 1.5px dashed #adb5bd;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    color: #adb5bd;
    font-size: 0.75rem;
    font-weight: 700;
    transition: all 0.25s;
}

.image-thumb.add-more:hover {
    border-color: #1a1a1a;
    color: #1a1a1a;
}

.image-thumb.add-more i { font-size: 1.3rem; }

/* =========================================
   NOTICE
   ========================================= */
.rr-notice {
    background: #e0f2f7;
    border: 1px solid #b3e0f2;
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
    color: #4a5568;
    margin: 0;
    line-height: 1.6;
}

/* =========================================
   FOOTER
   ========================================= */
.rr-footer {
    padding: 1.5rem 2rem;
    border-top: 1px solid #f0f0f0;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    background: #fff;
}

.rr-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.875rem 1.75rem;
    border-radius: 14px;
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
    border: none;
    transition: all 0.2s;
    font-family: inherit;
}

.rr-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
}

.rr-btn-cancel {
    background: #f8f9fa;
    border: 1px solid #f0f0f0;
    color: #4a5568;
}

.rr-btn-cancel:hover:not(:disabled) {
    background: #edf2f7;
    border-color: #e2e8f0;
    color: #2d3748;
}

.rr-btn-submit {
    background: #1a1a1a;
    color: #fff;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.rr-btn-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.btn-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: #fff;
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
