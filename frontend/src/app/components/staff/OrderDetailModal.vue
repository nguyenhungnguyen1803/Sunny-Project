<template>
    <div v-if="isOpen" class="modal-overlay-lux" @click="handleClose">
        <div class="modal-container-lux" @click.stop>
            <!-- Modal Header -->
            <div class="modal-header-lux">
                <div class="header-content">
                    <div class="header-icon">
                        <i class="bi bi-receipt"></i>
                    </div>
                    <div class="header-text">
                        <h3>Chi Tiết Đơn Hàng</h3>
                        <p>Mã đơn hàng: <span class="order-code">{{ order?.orderNumber || '#' + order?.id }}</span></p>
                    </div>
                </div>
                <button class="close-btn" @click="handleClose">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>

            <!-- Modal Body -->
            <div class="modal-body-lux">
                <!-- Customer Information Section -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="bi bi-person-lines-fill"></i>
                        <h4>Thông tin khách hàng</h4>
                    </div>
                    <div class="section-content">
                        <div class="info-grid">
                            <div class="info-item">
                                <label>Tên người nhận</label>
                                <p>{{ order?.shippingName || 'N/A' }}</p>
                            </div>
                            <div class="info-item">
                                <label>Số điện thoại</label>
                                <p>{{ order?.shippingPhone || 'N/A' }}</p>
                            </div>
                            <div class="info-item full-width">
                                <label>Địa chỉ giao hàng</label>
                                <p>{{ order?.shippingAddressText || order?.shippingAddress || 'N/A' }}</p>
                            </div>
                            <div class="info-item" v-if="order?.assignedStaffName">
                                <label>Nhân viên xử lý</label>
                                <p class="staff-text">
                                    <i class="bi bi-person-badge"></i>
                                    {{ order.assignedStaffName }}
                                </p>
                            </div>
                            <div class="info-item full-width" v-if="order?.note">
                                <label>Ghi chú khách hàng</label>
                                <p class="note-text">{{ order.note }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Products List Section -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="bi bi-box-seam"></i>
                        <h4>Danh sách sản phẩm</h4>
                    </div>
                    <div class="section-content">
                        <div class="products-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Tên sản phẩm</th>
                                        <th>SKU</th>
                                        <th>Size</th>
                                        <th>Màu sắc</th>
                                        <th class="text-center">Số lượng</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="item in orderItems" :key="item.id">
                                        <td class="product-name">{{ item.productName || item.name }}</td>
                                        <td class="sku">{{ item.sku || 'N/A' }}</td>
                                        <td>{{ item.size || 'N/A' }}</td>
                                        <td>
                                            <span v-if="item.color" class="color-badge">
                                                <span class="color-dot" :style="{ backgroundColor: item.colorCode || item.color }"></span>
                                                {{ item.color }}
                                            </span>
                                            <span v-else>N/A</span>
                                        </td>
                                        <td class="text-center">{{ item.quantity }}</td>
                                    </tr>
                                </tbody>
                            </table>
                            <div v-if="!orderItems || orderItems.length === 0" class="empty-table">
                                <i class="bi bi-inbox"></i>
                                <p>Không có sản phẩm trong đơn hàng</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Payment Information Section -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="bi bi-credit-card"></i>
                        <h4>Thông tin thanh toán</h4>
                    </div>
                    <div class="section-content">
                        <div class="payment-info">
                            <div class="payment-row">
                                <span class="label">Phương thức thanh toán</span>
                                <span class="value">
                                    <span class="payment-method" :class="getPaymentMethodClass(order?.paymentMethod)">
                                        <i :class="getPaymentMethodIcon(order?.paymentMethod)"></i>
                                        {{ getPaymentMethodLabel(order?.paymentMethod) }}
                                    </span>
                                </span>
                            </div>
                            <div class="payment-row">
                                <span class="label">Trạng thái thanh toán</span>
                                <span class="value">
                                    <span class="payment-status" :class="order?.paymentStatus === 'PAID' ? 'paid' : 'unpaid'">
                                        {{ order?.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán' }}
                                    </span>
                                </span>
                            </div>
                            <div class="payment-row total-row">
                                <span class="label">Tổng tiền COD</span>
                                <span class="value total-amount">{{ formatCurrency(order?.totalAmount || 0) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal Footer -->
            <div class="modal-footer-lux">
                <div class="footer-actions">
                    <button class="btn-secondary" @click="handlePrintInvoice">
                        <i class="bi bi-printer"></i>
                        In hóa đơn giao hàng
                    </button>
                    <div class="status-actions">
                        <button 
                            v-if="canUpdateStatus('PROCESSING')"
                            class="btn-status btn-processing"
                            @click="handleUpdateStatus('PROCESSING')"
                            :disabled="updating">
                            <i class="bi bi-gear-fill"></i>
                            {{ updating ? 'Đang cập nhật...' : 'Xác nhận & Xử lý' }}
                        </button>
                        <button 
                            v-if="canUpdateStatus('SHIPPING')"
                            class="btn-status btn-shipping"
                            @click="handleUpdateStatus('SHIPPING')"
                            :disabled="updating">
                            <i class="bi bi-truck"></i>
                            {{ updating ? 'Đang cập nhật...' : 'Bắt đầu giao hàng' }}
                        </button>
                        <button 
                            v-if="canUpdateStatus('DELIVERED')"
                            class="btn-status btn-delivered"
                            @click="handleUpdateStatus('DELIVERED')"
                            :disabled="updating">
                            <i class="bi bi-check-circle"></i>
                            {{ updating ? 'Đang cập nhật...' : 'Đã giao hàng' }}
                        </button>
                        <button 
                            v-if="canUpdateStatus('RETURNED')"
                            class="btn-status btn-returned"
                            @click="handleUpdateStatus('RETURNED')"
                            :disabled="updating">
                            <i class="bi bi-arrow-return-left"></i>
                            {{ updating ? 'Đang cập nhật...' : 'Hoàn trả' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false
    },
    order: {
        type: Object,
        default: null
    },
    currentUserId: {
        type: [Number, String],
        default: null
    }
});

const emit = defineEmits(['close', 'updateStatus', 'printInvoice']);

const updating = ref(false);

const orderItems = computed(() => {
    return props.order?.orderItems || props.order?.items || [];
});

const handleClose = () => {
    emit('close');
};

const handleUpdateStatus = async (newStatus) => {
    updating.value = true;
    try {
        await emit('updateStatus', props.order, newStatus);
    } finally {
        updating.value = false;
    }
};

const handlePrintInvoice = () => {
    emit('printInvoice', props.order);
};

const canUpdateStatus = (status) => {
    const currentStatus = props.order?.status;
    const isAssignedToMe = props.order?.assignedStaffId == props.currentUserId;

    if (!isAssignedToMe) return false;
    
    // PENDING -> PROCESSING
    if (status === 'PROCESSING' && currentStatus === 'PENDING') return true;
    
    // PROCESSING -> SHIPPING
    if (status === 'SHIPPING' && currentStatus === 'PROCESSING') return true;
    
    // SHIPPING -> DELIVERED or RETURNED
    if ((status === 'DELIVERED' || status === 'RETURNED') && currentStatus === 'SHIPPING') return true;
    
    return false;
};

const getPaymentMethodLabel = (method) => {
    const labels = {
        'COD': 'Thanh toán khi nhận hàng (COD)',
        'INTERNET_BANKING': 'Chuyển khoản ngân hàng',
        'VNPAY': 'VNPay',
        'CARD': 'Thẻ tín dụng/ghi nợ'
    };
    return labels[method] || method || 'COD';
};

const getPaymentMethodIcon = (method) => {
    const icons = {
        'COD': 'bi bi-cash-coin',
        'INTERNET_BANKING': 'bi bi-bank',
        'VNPAY': 'bi bi-credit-card',
        'CARD': 'bi bi-credit-card-2-front'
    };
    return icons[method] || 'bi bi-cash-coin';
};

const getPaymentMethodClass = (method) => {
    if (method === 'COD') return 'cod';
    return 'online';
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(value);
};
</script>

<style scoped>
.modal-overlay-lux {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 1rem;
    animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

.modal-container-lux {
    background: #fff;
    border-radius: 24px;
    width: 100%;
    max-width: 900px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Modal Header */
.modal-header-lux {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.05) 0%, rgba(212, 175, 55, 0.02) 100%);
}

.header-content {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.header-icon {
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: #0f0f0f;
}

.header-text h3 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 0.25rem;
}

.header-text p {
    font-size: 0.875rem;
    color: #6b7280;
    margin: 0;
}

.order-code {
    font-weight: 700;
    color: #d4af37;
}

.close-btn {
    width: 40px;
    height: 40px;
    border: none;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    color: #1a1a1a;
}

.close-btn:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
}

/* Modal Body */
.modal-body-lux {
    overflow-y: auto;
    padding: 2rem;
    flex: 1;
}

.detail-section {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 16px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
}

.detail-section:last-child {
    margin-bottom: 0;
}

.section-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid rgba(212, 175, 55, 0.2);
}

.section-header i {
    font-size: 1.25rem;
    color: #d4af37;
}

.section-header h4 {
    font-size: 1rem;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.section-content {
    padding: 0.5rem 0;
}

/* Info Grid */
.info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
}

.info-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.info-item.full-width {
    grid-column: span 2;
}

.info-item label {
    font-size: 0.75rem;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.info-item p {
    font-size: 0.95rem;
    font-weight: 600;
    color: #1a1a1a;
    margin: 0;
}

.note-text {
    background: rgba(212, 175, 55, 0.05);
    border-left: 3px solid #d4af37;
    padding: 0.75rem;
    border-radius: 8px;
    font-style: italic;
}

.staff-text {
    color: #d4af37;
    font-weight: 700;
}

.staff-text i {
    margin-right: 0.5rem;
}

/* Products Table */
.products-table {
    overflow-x: auto;
}

.products-table table {
    width: 100%;
    border-collapse: collapse;
}

.products-table thead th {
    background: rgba(0, 0, 0, 0.03);
    padding: 0.875rem 1rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: 700;
    color: #1a1a1a;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 2px solid rgba(0, 0, 0, 0.1);
}

.products-table tbody td {
    padding: 1rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    font-size: 0.875rem;
    color: #1a1a1a;
}

.product-name {
    font-weight: 600;
}

.sku {
    font-family: 'Courier New', monospace;
    color: #6b7280;
    font-size: 0.8rem;
}

.color-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.color-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid rgba(0, 0, 0, 0.1);
}

.text-center {
    text-align: center;
}

.empty-table {
    text-align: center;
    padding: 3rem 1rem;
    color: #9ca3af;
}

.empty-table i {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.3;
}

.empty-table p {
    margin: 0;
    font-size: 0.875rem;
}

/* Payment Info */
.payment-info {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.payment-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
}

.payment-row .label {
    font-size: 0.875rem;
    color: #6b7280;
    font-weight: 600;
}

.payment-row .value {
    font-size: 0.95rem;
    font-weight: 700;
    color: #1a1a1a;
}

.payment-method {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 12px;
}

.payment-method.cod {
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
}

.payment-method.online {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
}

.payment-status {
    padding: 0.4rem 0.875rem;
    border-radius: 12px;
    font-size: 0.8rem;
}

.payment-status.paid {
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
}

.payment-status.unpaid {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
}

.total-row {
    margin-top: 0.5rem;
    padding-top: 1.5rem;
    border-top: 2px solid rgba(212, 175, 55, 0.2);
}

.total-amount {
    font-size: 1.5rem;
    color: #d4af37;
}

/* Modal Footer */
.modal-footer-lux {
    border-top: 1px solid rgba(0, 0, 0, 0.1);
    padding: 1.5rem 2rem;
    background: rgba(0, 0, 0, 0.02);
}

.footer-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
}

.status-actions {
    display: flex;
    gap: 0.75rem;
}

/* Buttons */
button {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-secondary {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.15);
    color: #1a1a1a;
}

.btn-secondary:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.05);
}

.btn-status {
    color: #fff;
}

.btn-processing {
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    color: #0f0f0f;
}

.btn-processing:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
}

.btn-shipping {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.btn-shipping:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.btn-delivered {
    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
}

.btn-delivered:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}

.btn-returned {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.btn-returned:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
}

/* Responsive */
@media (max-width: 768px) {
    .modal-container-lux {
        max-width: 100%;
        max-height: 100vh;
        border-radius: 0;
    }

    .modal-header-lux,
    .modal-body-lux,
    .modal-footer-lux {
        padding: 1.25rem;
    }

    .info-grid {
        grid-template-columns: 1fr;
    }

    .info-item.full-width {
        grid-column: span 1;
    }

    .footer-actions {
        flex-direction: column;
        align-items: stretch;
    }

    .status-actions {
        flex-direction: column;
    }

    button {
        width: 100%;
        justify-content: center;
    }
}
</style>
