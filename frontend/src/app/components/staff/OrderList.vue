<template>
    <div class="order-list-lux">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
            <div class="spinner-lux"></div>
            <p>Đang tải danh sách đơn hàng...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="!orders || orders.length === 0" class="empty-state-lux">
            <div class="empty-icon">
                <i class="bi bi-inbox"></i>
            </div>
            <h3>Không có đơn hàng nào</h3>
            <p>Hiện tại không có đơn hàng phù hợp với bộ lọc của bạn</p>
        </div>

        <!-- Orders Table -->
        <div v-else class="table-container-lux">
            <table class="orders-table">
                <thead>
                    <tr>
                        <th class="text-center">Hành động</th>
                        <th>Mã đơn hàng</th>
                        <th>Trạng thái</th>
                        <th>Khách hàng</th>
                        <th>Nhân viên xử lý</th>
                        <th class="text-right">Tổng tiền</th>
                        <th>Thanh toán</th>
                        <th>Thời gian tạo</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="order in orders" :key="order.id" class="order-row">
                        <td class="actions">
                            <div class="action-buttons">
                                <button 
                                    class="btn-action btn-detail"
                                    @click="handleViewDetail(order)"
                                    title="Xem chi tiết">
                                    <i class="bi bi-eye"></i>
                                </button>
                                <button 
                                    v-if="canUpdateStatus(order)"
                                    class="btn-action btn-update"
                                    @click="handleUpdateStatus(order)"
                                    title="Cập nhật trạng thái">
                                    <i class="bi bi-arrow-repeat"></i>
                                </button>
                            </div>
                        </td>
                        <td class="order-id">
                            <span class="id-badge">{{ order.orderNumber || order.id }}</span>
                        </td>
                        <td class="order-status">
                            <OrderStatusBadge :status="order.status" />
                        </td>
                        <td class="customer-info">
                            <div class="customer-name">{{ order.shippingName || 'N/A' }}</div>
                            <div class="phone-number">{{ order.shippingPhone || 'N/A' }}</div>
                        </td>
                        <td class="assigned-staff">
                            <span v-if="order.assignedStaffName" class="staff-badge">
                                <i class="bi bi-person-badge"></i>
                                {{ order.assignedStaffName }}
                            </span>
                            <span v-else class="unassigned">Chưa phân công</span>
                        </td>
                        <td class="total-amount text-right">
                            <span class="amount-text">{{ formatCurrency(order.totalAmount) }}</span>
                        </td>
                        <td class="payment-method">
                            <span class="method-badge" :class="getPaymentMethodClass(order.paymentMethod)">
                                <i :class="getPaymentMethodIcon(order.paymentMethod)"></i>
                                {{ getPaymentMethodLabel(order.paymentMethod) }}
                            </span>
                        </td>
                        <td class="created-at">
                            <div class="date-time">
                                <span class="date">{{ formatDate(order.createdAt) }}</span>
                                <span class="time">{{ formatTime(order.createdAt) }}</span>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import OrderStatusBadge from './OrderStatusBadge.vue';

const props = defineProps({
    orders: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    },
    currentUserId: {
        type: [Number, String],
        default: null
    }
});

const emit = defineEmits(['viewDetail', 'updateStatus']);

const handleViewDetail = (order) => {
    emit('viewDetail', order);
};

const handleUpdateStatus = (order) => {
    emit('updateStatus', order);
};

const canUpdateStatus = (order) => {
    // Only allow status updates if:
    // 1. Order status is PENDING, PROCESSING, or SHIPPING
    // 2. Order is assigned to the current staff
    const isStatusEligible = ['PENDING', 'PROCESSING', 'SHIPPING'].includes(order.status);
    const isAssignedToMe = order.assignedStaffId == props.currentUserId;
    
    return isStatusEligible && isAssignedToMe;
};

const getPaymentMethodLabel = (method) => {
    const labels = {
        'COD': 'COD',
        'INTERNET_BANKING': 'Internet Banking',
        'VNPAY': 'VNPay',
        'CARD': 'Thẻ'
    };
    return labels[method] || 'COD';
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

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
    });
};
</script>

<style scoped>
.order-list-lux {
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;
}

/* Loading State */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 5rem 2rem;
    gap: 1.5rem;
}

.spinner-lux {
    width: 60px;
    height: 60px;
    border: 4px solid rgba(212, 175, 55, 0.1);
    border-top-color: #d4af37;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.loading-state p {
    font-size: 1rem;
    color: #6b7280;
    margin: 0;
}

/* Empty State */
.empty-state-lux {
    text-align: center;
    padding: 5rem 2rem;
}

.empty-icon {
    width: 100px;
    height: 100px;
    margin: 0 auto 2rem;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.empty-icon i {
    font-size: 3rem;
    color: #d4af37;
    opacity: 0.5;
}

.empty-state-lux h3 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 0.75rem;
}

.empty-state-lux p {
    font-size: 0.95rem;
    color: #6b7280;
    margin: 0;
}

/* Table Container */
.table-container-lux {
    overflow-x: auto;
}

.orders-table {
    width: 100%;
    border-collapse: collapse;
}

.orders-table thead th {
    background: linear-gradient(135deg, rgba(26, 26, 26, 0.98) 0%, rgba(26, 26, 26, 1) 100%);
    color: #fff;
    padding: 1.25rem 1rem;
    text-align: left;
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    white-space: nowrap;
    position: sticky;
    top: 0;
    z-index: 10;
}

.orders-table thead th.text-center {
    text-align: center;
}

.orders-table thead th.text-right {
    text-align: right;
}

.orders-table tbody tr {
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
}

.orders-table tbody tr:hover {
    background: rgba(212, 175, 55, 0.03);
}

.orders-table tbody td {
    padding: 0.75rem 1rem;
    font-size: 0.85rem;
    color: #1a1a1a;
    vertical-align: middle;
}

/* Table Cells */
.order-id {
    font-weight: 700;
}

.id-badge {
    display: inline-block;
    padding: 0.4rem 0.875rem;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0.08) 100%);
    border: 1px solid rgba(212, 175, 55, 0.3);
    border-radius: 12px;
    color: #d4af37;
    font-weight: 700;
    font-size: 0.85rem;
}

.customer-info .customer-name {
    font-weight: 700;
    font-size: 0.85rem;
    color: #111;
}

.customer-info .phone-number {
    font-size: 0.75rem;
    color: #6b7280;
    font-family: inherit;
}

.phone-number {
    color: #6b7280;
    font-family: 'Courier New', monospace;
}

.staff-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.75rem;
    background: rgba(26, 26, 26, 0.05);
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 600;
}

.unassigned {
    font-style: italic;
    color: #9ca3af;
    font-size: 0.8rem;
}

.total-amount {
    font-weight: 700;
}

.total-amount.text-right {
    text-align: right;
}

.amount-text {
    color: #d4af37;
    font-size: 0.9rem;
}

.method-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.875rem;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 600;
}

.method-badge.cod {
    background: rgba(34, 197, 94, 0.1);
    border: 1px solid rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.method-badge.online {
    background: rgba(59, 130, 246, 0.1);
    border: 1px solid rgba(59, 130, 246, 0.2);
    color: #3b82f6;
}

.date-time {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.date {
    font-weight: 600;
    color: #1a1a1a;
}

.time {
    font-size: 0.75rem;
    color: #9ca3af;
}

/* Actions */
.actions {
    text-align: center;
}

.action-buttons {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
}

.btn-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 8px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.3s ease;
}

.btn-detail {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #3b82f6;
}

.btn-detail:hover {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    color: #fff;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.btn-update {
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
    border: 1px solid rgba(212, 175, 55, 0.3);
    color: #d4af37;
}

.btn-update:hover {
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    color: #0f0f0f;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

/* Responsive */
@media (max-width: 1024px) {
    .table-container-lux {
        overflow-x: scroll;
    }

    .orders-table {
        min-width: 1000px;
    }
}

@media (max-width: 768px) {
    .orders-table thead th,
    .orders-table tbody td {
        padding: 0.875rem 0.75rem;
        font-size: 0.8rem;
    }

    .btn-action {
        padding: 0.5rem 0.75rem;
        font-size: 0.75rem;
    }

    .btn-action span {
        display: none;
    }
}
</style>
