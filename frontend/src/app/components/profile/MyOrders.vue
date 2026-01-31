<script setup>
import { ref, onMounted } from 'vue';
import { orderService } from '../../../services/orderService';
import { useToast } from 'vue-toastification';

const toast = useToast();

const orders = ref([]);
const selectedOrder = ref(null);
const isLoading = ref(false);
const showDetailModal = ref(false);

// Pagination
const currentPage = ref(0);
const totalPages = ref(0);
const pageSize = 10;

onMounted(() => {
    loadOrders();
});

const loadOrders = async (page = 0) => {
    isLoading.value = true;
    try {
        const response = await orderService.getOrders(page, pageSize);
        if (response.success) {
            orders.value = response.orders;
            currentPage.value = response.currentPage;
            totalPages.value = response.totalPages;
        }
    } catch (error) {
        console.error('Load orders error:', error);
        toast.error(error.message || 'Không thể tải danh sách đơn hàng!');
    } finally {
        isLoading.value = false;
    }
};

const viewOrderDetail = async (orderId) => {
    try {
        const response = await orderService.getOrderDetail(orderId);
        if (response.success) {
            selectedOrder.value = response.order;
            showDetailModal.value = true;
        }
    } catch (error) {
        console.error('Load order detail error:', error);
        toast.error(error.message || 'Không thể tải chi tiết đơn hàng!');
    }
};

const closeModal = () => {
    showDetailModal.value = false;
    selectedOrder.value = null;
};

const handlePageChange = (page) => {
    loadOrders(page - 1);
};

const getStatusColor = (status) => {
    const colors = {
        'PENDING': 'status-pending',
        'PROCESSING': 'status-processing',
        'SHIPPING': 'status-shipping',
        'DELIVERED': 'status-delivered',
        'CANCELLED': 'status-cancelled',
        'RETURNED': 'status-returned'
    };
    return colors[status] || 'status-default';
};

const getStatusText = (status) => {
    const texts = {
        'PENDING': 'Chờ xác nhận',
        'PROCESSING': 'Đang xử lý',
        'SHIPPING': 'Đang giao',
        'DELIVERED': 'Đã giao',
        'CANCELLED': 'Đã hủy',
        'RETURNED': 'Đã trả hàng'
    };
    return texts[status] || status;
};
</script>

<template>
    <div class="my-orders-lux">
        <!-- Page Header -->
        <div class="page-header-lux">
            <div class="header-content">
                <div class="header-icon">
                    <i class="bi bi-bag-check-fill"></i>
                </div>
                <div class="header-text">
                    <h2>Đơn Hàng Của Tôi</h2>
                    <p>Theo dõi và quản lý đơn hàng của bạn</p>
                </div>
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="loading-state">
            <div class="loading-spinner">
                <div class="spinner-ring"></div>
            </div>
            <p>Đang tải đơn hàng...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="!orders || orders.length === 0" class="empty-state-lux">
            <div class="empty-icon">
                <i class="bi bi-box-seam"></i>
            </div>
            <h4>Chưa có đơn hàng nào</h4>
            <p>Bạn chưa đặt đơn hàng nào. Hãy bắt đầu mua sắm ngay!</p>
            <router-link to="/products" class="btn-lux btn-gold">
                <i class="bi bi-shop"></i>
                Mua sắm ngay
            </router-link>
        </div>

        <!-- Orders List -->
        <div v-else class="orders-list-lux">
            <div v-for="order in orders" :key="order.id" class="order-card-lux">
                <div class="order-header">
                    <div class="order-info">
                        <div class="order-number">
                            <i class="bi bi-receipt"></i>
                            <strong>{{ order.orderNumber }}</strong>
                        </div>
                        <div class="order-date">
                            <i class="bi bi-calendar3"></i>
                            {{ new Date(order.createdAt).toLocaleDateString('vi-VN') }}
                        </div>
                    </div>
                    <span :class="['status-badge', getStatusColor(order.status)]">
                        {{ getStatusText(order.status) }}
                    </span>
                </div>
                <div class="order-body">
                    <div class="order-details">
                        <div class="detail-item">
                            <i class="bi bi-box"></i>
                            <span>{{ order.itemCount }} sản phẩm</span>
                        </div>
                        <div class="detail-item total">
                            <i class="bi bi-cash-coin"></i>
                            <span class="amount">{{ order.totalAmount.toLocaleString('vi-VN') }}đ</span>
                        </div>
                    </div>
                    <button @click="viewOrderDetail(order.id)" class="btn-lux btn-outline">
                        <i class="bi bi-eye"></i>
                        Xem chi tiết
                    </button>
                </div>
            </div>

            <!-- Pagination -->
            <div v-if="totalPages > 1" class="pagination-lux">
                <button 
                    class="page-btn" 
                    :disabled="currentPage === 0"
                    @click="handlePageChange(currentPage)">
                    <i class="bi bi-chevron-left"></i>
                </button>
                <span class="page-info">Trang {{ currentPage + 1 }} / {{ totalPages }}</span>
                <button 
                    class="page-btn" 
                    :disabled="currentPage >= totalPages - 1"
                    @click="handlePageChange(currentPage + 2)">
                    <i class="bi bi-chevron-right"></i>
                </button>
            </div>
        </div>

        <!-- Order Detail Modal -->
        <Teleport to="body">
            <div v-if="showDetailModal" class="modal-overlay-lux" @click.self="closeModal">
                <div class="modal-content-lux">
                    <div class="modal-header-lux">
                        <h3>
                            <i class="bi bi-receipt"></i>
                            Chi tiết đơn hàng
                        </h3>
                        <button class="close-btn" @click="closeModal">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>

                    <div v-if="selectedOrder" class="modal-body-lux">
                        <!-- Order Info Section -->
                        <div class="detail-section">
                            <h5>
                                <i class="bi bi-info-circle"></i>
                                Thông tin đơn hàng
                            </h5>
                            <div class="info-grid">
                                <div class="info-row">
                                    <span class="info-label">Mã đơn:</span>
                                    <span class="info-value">{{ selectedOrder.orderNumber }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Ngày đặt:</span>
                                    <span class="info-value">{{ new Date(selectedOrder.createdAt).toLocaleString('vi-VN') }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Trạng thái:</span>
                                    <span :class="['status-badge small', getStatusColor(selectedOrder.status)]">
                                        {{ getStatusText(selectedOrder.status) }}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <!-- Shipping Info Section -->
                        <div class="detail-section">
                            <h5>
                                <i class="bi bi-geo-alt"></i>
                                Địa chỉ giao hàng
                            </h5>
                            <div class="shipping-info">
                                <p class="shipping-name">{{ selectedOrder.shippingName }}</p>
                                <p class="shipping-phone">{{ selectedOrder.shippingPhone }}</p>
                                <p class="shipping-address">{{ selectedOrder.shippingAddressText }}</p>
                            </div>
                        </div>

                        <!-- Products Section -->
                        <div class="detail-section">
                            <h5>
                                <i class="bi bi-box-seam"></i>
                                Sản phẩm
                            </h5>
                            <div class="order-items-lux">
                                <div v-for="item in selectedOrder.items" :key="item.id" class="order-item-lux">
                                    <div class="item-info">
                                        <span class="item-name">{{ item.productName }}</span>
                                        <span class="item-variant">
                                            <span v-if="item.size">Size: {{ item.size }}</span>
                                            <span v-if="item.color"> | Màu: {{ item.color }}</span>
                                        </span>
                                    </div>
                                    <span class="item-quantity">x{{ item.quantity }}</span>
                                    <span class="item-price">{{ item.totalPrice.toLocaleString('vi-VN') }}đ</span>
                                </div>
                            </div>
                        </div>

                        <!-- Summary Section -->
                        <div class="detail-section summary-section">
                            <h5>
                                <i class="bi bi-calculator"></i>
                                Tổng cộng
                            </h5>
                            <div class="summary-grid">
                                <div class="summary-row">
                                    <span>Tạm tính:</span>
                                    <span>{{ selectedOrder.subtotal.toLocaleString('vi-VN') }}đ</span>
                                </div>
                                <div class="summary-row">
                                    <span>Phí vận chuyển:</span>
                                    <span>{{ selectedOrder.shippingFee.toLocaleString('vi-VN') }}đ</span>
                                </div>
                                <div v-if="selectedOrder.discountAmount > 0" class="summary-row discount">
                                    <span>Giảm giá:</span>
                                    <span>-{{ selectedOrder.discountAmount.toLocaleString('vi-VN') }}đ</span>
                                </div>
                                <div class="summary-row total">
                                    <span>Tổng cộng:</span>
                                    <span class="total-amount">{{ selectedOrder.totalAmount.toLocaleString('vi-VN') }}đ</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="modal-footer-lux">
                        <button class="btn-lux btn-outline" @click="closeModal">
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<style scoped>
.my-orders-lux {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

/* Page Header */
.page-header-lux {
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
    border: 1px solid rgba(212, 175, 55, 0.2);
    border-radius: 20px;
    padding: 1.5rem 2rem;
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

.header-text h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.25rem;
}

.header-text p {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
}

/* Loading State */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 2rem;
    background: rgba(30, 30, 30, 0.5);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.05);
}

.loading-spinner {
    width: 50px;
    height: 50px;
    margin-bottom: 1rem;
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

.loading-state p {
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
}

/* Empty State */
.empty-state-lux {
    text-align: center;
    padding: 4rem 2rem;
    background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
    border: 1px solid rgba(212, 175, 55, 0.15);
    border-radius: 24px;
}

.empty-icon {
    width: 100px;
    height: 100px;
    background: rgba(212, 175, 55, 0.1);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
}

.empty-icon i {
    font-size: 3rem;
    color: rgba(212, 175, 55, 0.5);
}

.empty-state-lux h4 {
    color: #fff;
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 0.5rem;
}

.empty-state-lux p {
    color: rgba(255, 255, 255, 0.5);
    margin: 0 0 1.5rem;
}

/* Orders List */
.orders-list-lux {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.order-card-lux {
    background: linear-gradient(180deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.95) 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    overflow: hidden;
    transition: all 0.3s ease;
}

.order-card-lux:hover {
    border-color: rgba(212, 175, 55, 0.3);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: rgba(212, 175, 55, 0.03);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.order-info {
    display: flex;
    align-items: center;
    gap: 1.5rem;
}

.order-number,
.order-date {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.9rem;
}

.order-number i,
.order-date i {
    color: #d4af37;
}

.order-number strong {
    color: #fff;
}

/* Status Badges */
.status-badge {
    padding: 0.4rem 1rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.status-badge.small {
    padding: 0.25rem 0.75rem;
    font-size: 0.7rem;
}

.status-pending {
    background: rgba(255, 193, 7, 0.15);
    color: #ffc107;
    border: 1px solid rgba(255, 193, 7, 0.3);
}

.status-processing {
    background: rgba(33, 150, 243, 0.15);
    color: #2196f3;
    border: 1px solid rgba(33, 150, 243, 0.3);
}

.status-shipping {
    background: rgba(156, 39, 176, 0.15);
    color: #9c27b0;
    border: 1px solid rgba(156, 39, 176, 0.3);
}

.status-delivered {
    background: rgba(76, 175, 80, 0.15);
    color: #4caf50;
    border: 1px solid rgba(76, 175, 80, 0.3);
}

.status-cancelled {
    background: rgba(244, 67, 54, 0.15);
    color: #f44336;
    border: 1px solid rgba(244, 67, 54, 0.3);
}

.status-returned {
    background: rgba(158, 158, 158, 0.15);
    color: #9e9e9e;
    border: 1px solid rgba(158, 158, 158, 0.3);
}

.order-body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
}

.order-details {
    display: flex;
    gap: 2rem;
}

.detail-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: rgba(255, 255, 255, 0.7);
}

.detail-item i {
    color: rgba(212, 175, 55, 0.7);
}

.detail-item.total .amount {
    font-weight: 700;
    color: #d4af37;
    font-size: 1.1rem;
}

/* Pagination */
.pagination-lux {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem 0;
    margin-top: 1rem;
}

.page-btn {
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.page-btn:hover:not(:disabled) {
    background: rgba(212, 175, 55, 0.1);
    border-color: rgba(212, 175, 55, 0.3);
    color: #d4af37;
}

.page-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
}

.page-info {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.9rem;
}

/* Modal */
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
    z-index: 1000;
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

.modal-header-lux h3 i {
    color: #d4af37;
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

.modal-body-lux {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem 2rem;
}

.detail-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-section:last-child {
    border-bottom: none;
    margin-bottom: 0;
}

.detail-section h5 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    font-weight: 700;
    color: #d4af37;
    margin: 0 0 1rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

.info-grid {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.info-label {
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.9rem;
}

.info-value {
    color: #fff;
    font-weight: 500;
}

.shipping-info {
    color: rgba(255, 255, 255, 0.8);
}

.shipping-name {
    font-weight: 600;
    color: #fff;
    margin: 0 0 0.25rem;
}

.shipping-phone {
    color: rgba(255, 255, 255, 0.7);
    margin: 0 0 0.25rem;
}

.shipping-address {
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    font-size: 0.9rem;
}

.order-items-lux {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.order-item-lux {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 1rem;
    align-items: center;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
}

.item-name {
    font-weight: 500;
    color: #fff;
}

.item-variant {
    display: block;
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.5);
    margin-top: 0.25rem;
}

.item-quantity {
    color: rgba(255, 255, 255, 0.5);
}

.item-price {
    font-weight: 600;
    color: #d4af37;
}

.summary-grid {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    color: rgba(255, 255, 255, 0.7);
}

.summary-row.discount span:last-child {
    color: #4caf50;
}

.summary-row.total {
    padding-top: 0.75rem;
    border-top: 1px solid rgba(212, 175, 55, 0.2);
    font-weight: 700;
    color: #fff;
}

.total-amount {
    color: #d4af37;
    font-size: 1.25rem;
}

.modal-footer-lux {
    padding: 1rem 2rem 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    justify-content: flex-end;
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

/* Responsive */
@media (max-width: 768px) {
    .page-header-lux {
        padding: 1.25rem 1.5rem;
    }

    .header-icon {
        width: 48px;
        height: 48px;
        font-size: 1.25rem;
    }

    .header-text h2 {
        font-size: 1.25rem;
    }

    .order-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
    }

    .order-info {
        flex-direction: column;
        gap: 0.5rem;
        align-items: flex-start;
    }

    .order-body {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
    }

    .order-details {
        flex-direction: column;
        gap: 0.5rem;
    }

    .modal-content-lux {
        max-height: 95vh;
    }

    .modal-body-lux {
        padding: 1rem 1.5rem;
    }

    .order-item-lux {
        grid-template-columns: 1fr;
        gap: 0.5rem;
    }

    .item-quantity,
    .item-price {
        justify-self: start;
    }
}
</style>
