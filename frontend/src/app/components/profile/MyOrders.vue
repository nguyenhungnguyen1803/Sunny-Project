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
    loadOrders(page - 1);  // Element Plus pagination is 1-indexed
};

const getStatusColor = (status) => {
    const colors = {
        'PENDING': 'warning',
        'PROCESSING': 'info',
        'SHIPPING': 'primary',
        'DELIVERED': 'success',
        'CANCELLED': 'danger',
        'RETURNED': 'secondary'
    };
    return colors[status] || 'secondary';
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
    <div class="profile-content">
        <div class="content-header">
            <h3 class="content-title">
                <i class="bi bi-bag-check me-2"></i>
                My Orders
            </h3>
            <p class="content-subtitle">Lịch sử đơn hàng của bạn</p>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="!orders || orders.length === 0" class="empty-state">
            <i class="bi bi-box-seam empty-icon"></i>
            <h4>Chưa có đơn hàng nào</h4>
            <p>Bạn chưa đặt đơn hàng nào. Hãy bắt đầu mua sắm ngay!</p>
            <router-link to="/products" class="btn btn-primary mt-3">
                <i class="bi bi-shop me-2"></i>
                Mua sắm ngay
            </router-link>
        </div>

        <!-- Orders List -->
        <div v-else class="orders-list">
            <div v-for="order in orders" :key="order.id" class="order-card">
                <div class="order-header">
                    <div class="order-number">
                        <strong>{{ order.orderNumber }}</strong>
                        <span class="ms-3 text-muted">
                            <i class="bi bi-calendar3"></i>
                            {{ new Date(order.createdAt).toLocaleDateString('vi-VN') }}
                        </span>
                    </div>
                    <span :class="['badge', 'bg-' + getStatusColor(order.status)]">
                        {{ getStatusText(order.status) }}
                    </span>
                </div>
                <div class="order-body">
                    <div class="order-info">
                        <div class="info-item">
                            <i class="bi bi-box"></i>
                            <span>{{ order.itemCount }} sản phẩm</span>
                        </div>
                        <div class="info-item">
                            <i class="bi bi-currency-dollar"></i>
                            <span class="amount">{{ order.totalAmount.toLocaleString('vi-VN') }}đ</span>
                        </div>
                    </div>
                    <button @click="viewOrderDetail(order.id)" class="btn btn-outline-primary btn-sm">
                        <i class="bi bi-eye"></i>
                        Xem chi tiết
                    </button>
                </div>
            </div>

            <!-- Pagination -->
            <div v-if="totalPages > 1" class="pagination-wrapper">
                <el-pagination
                    :current-page="currentPage + 1"
                    :page-size="pageSize"
                    :total="totalPages * pageSize"
                    layout="prev, pager, next"
                    @current-change="handlePageChange"
                />
            </div>
        </div>

        <!-- Order Detail Modal -->
        <el-dialog
            v-model="showDetailModal"
            title="Chi tiết đơn hàng"
            width="600px"
            @close="closeModal"
        >
            <div v-if="selectedOrder" class="order-detail">
                <div class="detail-section">
                    <h6>Thông tin đơn hàng</h6>
                    <table class="info-table">
                        <tr>
                            <td>Mã đơn:</td>
                            <td><strong>{{ selectedOrder.orderNumber }}</strong></td>
                        </tr>
                        <tr>
                            <td>Ngày đặt:</td>
                            <td>{{ new Date(selectedOrder.createdAt).toLocaleString('vi-VN') }}</td>
                        </tr>
                        <tr>
                            <td>Trạng thái:</td>
                            <td>
                                <span :class="['badge', 'bg-' + getStatusColor(selectedOrder.status)]">
                                    {{ getStatusText(selectedOrder.status) }}
                                </span>
                            </td>
                        </tr>
                    </table>
                </div>

                <div class="detail-section">
                    <h6>Địa chỉ giao hàng</h6>
                    <p class="mb-1"><strong>{{ selectedOrder.shippingName }}</strong></p>
                    <p class="mb-1">{{ selectedOrder.shippingPhone }}</p>
                    <p class="text-muted">{{ selectedOrder.shippingAddressText }}</p>
                </div>

                <div class="detail-section">
                    <h6>Sản phẩm</h6>
                    <div class="order-items">
                        <div v-for="item in selectedOrder.items" :key="item.id" class="order-item">
                            <div class="item-info">
                                <div class="item-name">{{ item.productName }}</div>
                                <div class="item-variant text-muted">
                                    <span v-if="item.size">Size: {{ item.size }}</span>
                                    <span v-if="item.color" class="ms-2">Màu: {{ item.color }}</span>
                                </div>
                            </div>
                            <div class="item-quantity">x{{ item.quantity }}</div>
                            <div class="item-price">{{ item.totalPrice.toLocaleString('vi-VN') }}đ</div>
                        </div>
                    </div>
                </div>

                <div class="detail-section">
                    <h6>Tổng cộng</h6>
                    <table class="summary-table">
                        <tr>
                            <td>Tạm tính:</td>
                            <td>{{ selectedOrder.subtotal.toLocaleString('vi-VN') }}đ</td>
                        </tr>
                        <tr>
                            <td>Phí vận chuyển:</td>
                            <td>{{ selectedOrder.shippingFee.toLocaleString('vi-VN') }}đ</td>
                        </tr>
                        <tr v-if="selectedOrder.discountAmount > 0">
                            <td>Giảm giá:</td>
                            <td class="text-danger">-{{ selectedOrder.discountAmount.toLocaleString('vi-VN') }}đ</td>
                        </tr>
                        <tr class="total-row">
                            <td><strong>Tổng cộng:</strong></td>
                            <td><strong class="text-primary">{{ selectedOrder.totalAmount.toLocaleString('vi-VN') }}đ</strong></td>
                        </tr>
                    </table>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<style scoped>
.profile-content {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 2rem;
}

.content-header {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 2px solid #f0f0f0;
}

.content-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: #2d3748;
    margin: 0 0 0.5rem 0;
    display: flex;
    align-items: center;
}

.content-subtitle {
    color: #718096;
    margin: 0;
    font-size: 0.95rem;
}

/* Empty State */
.empty-state {
    text-align: center;
    padding: 4rem 2rem;
}

.empty-icon {
    font-size: 5rem;
    color: #cbd5e0;
    margin-bottom: 1.5rem;
}

.empty-state h4 {
    color: #4a5568;
    font-weight: 600;
    margin-bottom: 0.5rem;
}

.empty-state p {
    color: #718096;
    margin-bottom: 0;
}

/* Orders List */
.orders-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.order-card {
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    transition: all 0.3s ease;
}

.order-card:hover {
    border-color: #667eea;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.order-header {
    padding: 1rem 1.5rem;
    background: #f7fafc;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
}

.order-number {
    display: flex;
    align-items: center;
}

.order-body {
    padding: 1rem 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.order-info {
    display: flex;
    gap: 2rem;
}

.info-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #4a5568;
}

.info-item i {
    color: #667eea;
}

.amount {
    font-weight: 600;
    color: #667eea;
    font-size: 1.1rem;
}

/* Pagination */
.pagination-wrapper {
    display: flex;
    justify-content: center;
    margin-top: 2rem;
    padding-top: 2rem;
    border-top: 1px solid #e2e8f0;
}

/* Modal */
.order-detail {
    max-height: 70vh;
    overflow-y: auto;
}

.detail-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #e2e8f0;
}

.detail-section:last-child {
    border-bottom: none;
}

.detail-section h6 {
    font-weight: 600;
    color: #2d3748;
    margin-bottom: 1rem;
}

.info-table,
.summary-table {
    width: 100%;
}

.info-table td,
.summary-table td {
    padding: 0.5rem 0;
}

.info-table td:first-child,
.summary-table td:first-child {
    color: #718096;
    width: 40%;
}

.summary-table .total-row td {
    padding-top: 1rem;
    border-top: 2px solid #e2e8f0;
}

/* Order Items */
.order-items {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.order-item {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 1rem;
    align-items: center;
    padding: 1rem;
    background: #f7fafc;
    border-radius: 6px;
}

.item-name {
    font-weight: 500;
    color: #2d3748;
}

.item-variant {
    font-size: 0.875rem;
    margin-top: 0.25rem;
}

.item-quantity {
    color: #718096;
}

.item-price {
    font-weight: 600;
    color: #667eea;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-content {
        padding: 1.5rem;
    }

    .order-body {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }

    .order-info {
        flex-direction: column;
        gap: 0.5rem;
    }
}
</style>
