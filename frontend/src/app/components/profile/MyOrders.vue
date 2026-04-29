<script setup>
import { ref, onMounted, computed } from 'vue';
import { orderService } from '../../../services/orderService';
import Swal from 'sweetalert2';
import ReviewModal from '../../components/ReviewModal.vue';
import ReturnRequestModal from './ReturnRequestModal.vue';
import useStore from '../../store/index';

const { systemConfig } = useStore();

const orders = ref([]);
const selectedOrder = ref(null);
const isLoading = ref(false);
const showDetailModal = ref(false);
const showCancelModal = ref(false);
const isCancelling = ref(false);
const currentTab = ref('PENDING');
const showReviewModal = ref(false);
const orderToReview = ref(null);

// Return Request
const showReturnModal = ref(false);
const orderToReturn = ref(null);
// Cache: orderId -> returnRequest info
const returnRequestCache = ref({});

// Order counts per status
const orderCounts = ref({});

const orderTabs = [
    { label: 'Tất cả', value: 'ALL' },
    { label: 'Chờ xác nhận', value: 'PENDING' },
    { label: 'Chờ lấy hàng', value: 'PROCESSING' },
    { label: 'Đang giao hàng', value: 'SHIPPING' },
    { label: 'Đã giao', value: 'DELIVERED' },
    { label: 'Đã hủy', value: 'CANCELLED' },
    { label: 'Trả hàng/Hoàn tiền', value: 'RETURNED' }
];

const cancelReasons = [
    'Thay đổi ý định mua hàng',
    'Tìm thấy giá rẻ hơn ở nơi khác',
    'Nhập sai thông tin giao hàng/sản phẩm',
    'Thời gian giao hàng quá lâu',
    'Khác'
];

const cancellationData = ref({
    orderId: null,
    reason: '',
    customReason: ''
});

// Pagination
const currentPage = ref(0);
const totalPages = ref(0);
const pageSize = 10;

onMounted(() => {
    loadOrders();
    loadOrderCounts();
});

const loadOrders = async (page = 0) => {
    isLoading.value = true;
    orders.value = []; // Clear current list to avoid status leaks
    try {
        const response = await orderService.getOrders(page, pageSize, currentTab.value);
        if (response.success) {
            orders.value = response.orders;
            currentPage.value = response.currentPage;
            totalPages.value = response.totalPages;
            // Load return request cache cho các đơn DELIVERED
            loadReturnRequestCache(response.orders);
        }
    } catch (error) {
        console.error('Load orders error:', error);
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: error.message || 'Không thể tải danh sách đơn hàng!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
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
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: error.message || 'Không thể tải chi tiết đơn hàng!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
    }
};

const closeModal = () => {
    showDetailModal.value = false;
    selectedOrder.value = null;
};

const openCancelModal = (orderId) => {
    cancellationData.value = {
        orderId: orderId,
        reason: cancelReasons[0],
        customReason: ''
    };
    showCancelModal.value = true;
};

const closeCancelModal = () => {
    showCancelModal.value = false;
    cancellationData.value = { orderId: null, reason: '', customReason: '' };
};

const confirmCancelOrder = async () => {
    const finalReason = cancellationData.value.reason === 'Khác' 
        ? cancellationData.value.customReason 
        : cancellationData.value.reason;

    if (!finalReason.trim()) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'warning',
            title: 'Vui lòng chọn hoặc nhập lý do hủy đơn!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        return;
    }

    isCancelling.value = true;
    try {
        const response = await orderService.cancelOrder(cancellationData.value.orderId, finalReason);
        if (response.success) {
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: 'Đã hủy đơn hàng thành công!',
                showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
            closeCancelModal();
            closeModal();
            loadOrders(currentPage.value);
        }
    } catch (error) {
        console.error('Cancel order error:', error);
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: error.message || 'Không thể hủy đơn hàng!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
    } finally {
        isCancelling.value = false;
    }
};

// ====== Return Request Logic ======

// Kiểm tra đơn hàng có còn trong 24h không (dựa vào updatedAt của order)
const canShowReturnButton = (order) => {
    if (order.status !== 'DELIVERED') return false;
    // Nếu đã có yêu cầu trả hàng thì không hiện nút nữa
    if (returnRequestCache.value[order.id]) return false;
    const updatedAt = order.updatedAt || order.createdAt;
    if (!updatedAt) return true; // fallback: hiện
    const elapsed = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60);
    return elapsed < 24;
};

const openReturnModal = async (order) => {
    // Load đầy đủ thông tin nếu chưa có
    if (!order.updatedAt) {
        try {
            const response = await orderService.getOrderDetail(order.id);
            if (response.success) {
                orderToReturn.value = response.order;
            } else {
                orderToReturn.value = order;
            }
        } catch {
            orderToReturn.value = order;
        }
    } else {
        orderToReturn.value = order;
    }
    showReturnModal.value = true;
};

const handleReturnSuccess = (returnRequest) => {
    if (returnRequest) {
        returnRequestCache.value[returnRequest.orderId] = returnRequest;
    }
    loadOrders(currentPage.value);
};

// Kiểm tra return request khi load orders
const loadReturnRequestCache = async (orderList) => {
    const deliveredOrders = orderList.filter(o => o.status === 'DELIVERED');
    for (const order of deliveredOrders) {
        try {
            const res = await orderService.getReturnRequestByOrder(order.id);
            if (res.success && res.returnRequest) {
                returnRequestCache.value[order.id] = res.returnRequest;
            }
        } catch {
            // ignore
        }
    }
};

const openReviewModal = async (order) => {
    if (!order.items || order.items.length === 0) {
        try {
            const response = await orderService.getOrderDetail(order.id);
            if (response.success) {
                orderToReview.value = response.order;
            } else {
                Swal.fire({
                    toast: true, position: 'top-end', icon: 'error',
                    title: 'Không thể tải thông tin sản phẩm để đánh giá!',
                    showConfirmButton: false, timer: 3000, timerProgressBar: true
                });
                return;
            }
        } catch (error) {
            console.error('Fetch order detail for review error:', error);
            Swal.fire({
                toast: true, position: 'top-end', icon: 'error',
                title: 'Có lỗi xảy ra khi tải thông tin đơn hàng!',
                showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
            return;
        }
    } else {
        orderToReview.value = order;
    }
    showReviewModal.value = true;
};

const handleReviewSuccess = () => {
    loadOrders(currentPage.value);
};

const handlePageChange = (page) => {
    loadOrders(page - 1);
};

const handleTabChange = (status) => {
    currentTab.value = status;
    loadOrders(0);
};

const loadOrderCounts = async () => {
    try {
        const response = await orderService.getOrders(0, 999, 'ALL');
        if (response.success) {
            const counts = {};
            for (const order of response.orders) {
                const s = order.status?.toUpperCase();
                if (s) counts[s] = (counts[s] || 0) + 1;
            }
            orderCounts.value = counts;
        }
    } catch {
        // silently ignore
    }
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
        'PROCESSING': 'Chờ lấy hàng',
        'SHIPPING': 'Đang giao',
        'DELIVERED': 'Đã giao',
        'CANCELLED': 'Đã hủy',
        'RETURNED': 'Đã trả hàng'
    };
    return texts[status] || status;
};

const getReturnStatusText = (status) => {
    const map = {
        'PENDING': 'Đang chờ duyệt',
        'APPROVED': 'Đã được duyệt',
        'REJECTED': 'Đã bị từ chối',
        'COMPLETED': 'Hoàn tiền xong'
    };
    return map[status] || status;
};

const filteredOrders = computed(() => {
    if (!orders.value) return [];
    const filter = currentTab.value ? currentTab.value.toUpperCase() : 'ALL';
    if (filter === 'ALL') return orders.value;
    return orders.value.filter(o => o.status && o.status.toUpperCase() === filter);
});

const showBankingInfo = computed(() => {
    return selectedOrder.value && 
           selectedOrder.value.paymentMethod === 'INTERNET_BANKING' && 
           (selectedOrder.value.status === 'PENDING' || selectedOrder.value.paymentStatus === 'PENDING');
});

const qrCodeUrl = computed(() => {
    if (!showBankingInfo.value) return '';
    const bankId = systemConfig.value.shipping.bankId || 'MB';
    const accountNo = systemConfig.value.shipping.bankAccountNo || '0368913982';
    const template = 'compact2'; 
    const amount = Math.trunc(selectedOrder.value.totalAmount);
    const content = encodeURIComponent(`SUNNY ${selectedOrder.value.orderNumber}`);
    const accountName = encodeURIComponent(systemConfig.value.shipping.bankAccountName || 'NGUYEN HUNG NGUYEN');
    
    return `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?amount=${amount}&addInfo=${content}&accountName=${accountName}`;
});

const copyContent = (text) => {
    navigator.clipboard.writeText(text);
    Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: 'Đã sao chép nội dung',
        showConfirmButton: false, timer: 2000, timerProgressBar: true
    });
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

        <!-- Tabs Filter -->
        <div class="orders-tabs-lux">
            <div class="tabs-scroll-container">
                <button 
                    v-for="tab in orderTabs" 
                    :key="tab.value"
                    :class="['tab-item-lux', { active: currentTab === tab.value }]"
                    @click="handleTabChange(tab.value)"
                >
                    {{ tab.label }}
                    <span 
                        v-if="tab.value !== 'ALL' && orderCounts[tab.value] > 0"
                        class="tab-count-badge"
                        :class="{ 'badge-active': currentTab === tab.value }"
                    >{{ orderCounts[tab.value] }}</span>
                    <span 
                        v-if="tab.value === 'ALL'"
                        class="tab-count-badge"
                        :class="{ 'badge-active': currentTab === tab.value }"
                    >{{ Object.values(orderCounts).reduce((a, b) => a + b, 0) || '' }}</span>
                </button>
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
        <div v-else-if="!filteredOrders || filteredOrders.length === 0" class="empty-state-lux">
            <div class="empty-icon">
                <i class="bi bi-box-seam"></i>
            </div>
            <h4>Chưa có đơn hàng nào</h4>
            <p v-if="currentTab === 'ALL'">Bạn chưa đặt đơn hàng nào. Hãy bắt đầu mua sắm ngay!</p>
            <p v-else>Bạn không có đơn hàng nào trong mục "{{ orderTabs.find(t => t.value === currentTab)?.label }}".</p>
            <router-link to="/products" class="btn-lux btn-gold">
                <i class="bi bi-shop"></i>
                Mua sắm ngay
            </router-link>
        </div>

        <!-- Orders List -->
        <div v-else class="orders-list-lux">
            <div v-for="order in filteredOrders" :key="order.id" class="order-card-lux">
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
                    <div class="card-actions">
                        <button v-if="order.status === 'PENDING'" @click.stop="openCancelModal(order.id)" class="btn-lux btn-danger btn-sm">
                            <i class="bi bi-x-circle"></i>
                            Hủy đơn
                        </button>
                        <template v-if="order.status === 'DELIVERED'">
                            <button @click.stop="openReviewModal(order)" class="btn-lux btn-gold btn-sm">
                                <i class="bi bi-star-fill"></i>
                                Đánh giá
                            </button>
                            <!-- Nút trả hàng: chỉ hiện trong 24h đầu và chưa có yêu cầu -->
                            <button
                                v-if="canShowReturnButton(order)"
                                @click.stop="openReturnModal(order)"
                                class="btn-lux btn-return btn-sm"
                            >
                                <i class="bi bi-arrow-return-left"></i>
                                Trả hàng
                            </button>
                            <!-- Đã gửi yêu cầu trả hàng -->
                            <span
                                v-else-if="returnRequestCache[order.id]"
                                class="return-status-badge"
                                :class="'rts-' + returnRequestCache[order.id].status.toLowerCase()"
                            >
                                <i class="bi bi-arrow-return-left"></i>
                                {{ getReturnStatusText(returnRequestCache[order.id].status) }}
                            </span>
                        </template>
                        <button @click="viewOrderDetail(order.id)" class="btn-lux btn-gold">
                            <i class="bi bi-eye"></i>
                            Xem chi tiết
                        </button>
                    </div>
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

                        <!-- Banking Info Section -->
                        <div v-if="showBankingInfo" class="detail-section payment-instruction">
                            <h5>
                                <i class="bi bi-qr-code-scan"></i>
                                Hướng dẫn thanh toán chuyển khoản
                            </h5>
                            <div class="banking-content p-3 bg-light rounded-3 border">
                                <div class="row align-items-center">
                                    <div class="col-sm-5 text-center mb-3 mb-sm-0">
                                        <img :src="qrCodeUrl" alt="QR Thanh toán" class="img-fluid rounded border bg-white p-1" style="max-height: 180px;">
                                    </div>
                                    <div class="col-sm-7">
                                        <div class="bank-details small">
                                            <div class="d-flex justify-content-between mb-1">
                                                <span class="text-muted">Ngân hàng:</span>
                                                <span class="fw-bold">{{ systemConfig.shipping.bankId }}</span>
                                            </div>
                                            <div class="d-flex justify-content-between mb-1">
                                                <span class="text-muted">Số tài khoản:</span>
                                                <span class="fw-bold text-primary">{{ systemConfig.shipping.bankAccountNo }}</span>
                                            </div>
                                            <div class="d-flex justify-content-between mb-1">
                                                <span class="text-muted">Số tiền:</span>
                                                <span class="fw-bold text-success">{{ selectedOrder.totalAmount.toLocaleString('vi-VN') }}đ</span>
                                            </div>
                                            <div class="mt-2 p-2 bg-white rounded border">
                                                <div class="text-muted smallest">Nội dung chuyển khoản:</div>
                                                <div class="d-flex justify-content-between align-items-center">
                                                    <span class="fw-bold text-primary">SUNNY {{ selectedOrder.orderNumber }}</span>
                                                    <button class="btn btn-sm p-0 text-primary" @click="copyContent(`SUNNY ${selectedOrder.orderNumber}`)">
                                                        <i class="bi bi-files"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <p class="mt-2 mb-0 smallest text-muted fst-italic text-center">
                                    * Vui lòng chuyển đúng nội dung để đơn hàng được duyệt tự động.
                                </p>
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
                        <button v-if="selectedOrder.status === 'PENDING'" class="btn-lux btn-danger me-auto" @click="openCancelModal(selectedOrder.id)">
                            <i class="bi bi-x-circle"></i>
                            Hủy đơn hàng
                        </button>
                        <template v-if="selectedOrder.status === 'DELIVERED'">
                            <button class="btn-lux btn-gold" @click="openReviewModal(selectedOrder)">
                                <i class="bi bi-star-fill"></i>
                                Đánh giá sản phẩm
                            </button>
                            <button
                                v-if="canShowReturnButton(selectedOrder)"
                                class="btn-lux btn-return"
                                @click="openReturnModal(selectedOrder)"
                            >
                                <i class="bi bi-arrow-return-left"></i>
                                Trả hàng/Hoàn tiền
                            </button>
                            <span
                                v-else-if="returnRequestCache[selectedOrder.id]"
                                class="return-status-badge"
                                :class="'rts-' + returnRequestCache[selectedOrder.id].status.toLowerCase()"
                            >
                                <i class="bi bi-arrow-return-left"></i>
                                {{ getReturnStatusText(returnRequestCache[selectedOrder.id].status) }}
                            </span>
                        </template>
                        <button class="btn-lux btn-outline" @click="closeModal">
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>

        <!-- Cancel Order Modal -->
        <Teleport to="body">
            <div v-if="showCancelModal" class="modal-overlay-lux second-modal" @click.self="closeCancelModal">
                <div class="modal-content-lux modal-sm shadow-lg">
                    <div class="modal-header-lux">
                        <h3>
                            <i class="bi bi-exclamation-triangle-fill text-danger"></i>
                            Xác nhận hủy đơn
                        </h3>
                        <button class="close-btn" @click="closeCancelModal">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </div>
                    
                    <div class="modal-body-lux">
                        <p class="mb-4 text-muted-lux small">Vui lòng chọn lý do bạn muốn hủy đơn hàng này. Hành động này không thể hoàn tác.</p>
                        
                        <div class="cancel-reasons">
                            <div v-for="reason in cancelReasons" :key="reason" class="reason-option mb-3">
                                <label class="custom-radio">
                                    <input type="radio" :value="reason" v-model="cancellationData.reason">
                                    <span class="radio-box"></span>
                                    <span class="radio-text">{{ reason }}</span>
                                </label>
                            </div>
                        </div>

                        <div v-if="cancellationData.reason === 'Khác'" class="mt-3">
                            <textarea 
                                v-model="cancellationData.customReason"
                                class="form-control-lux" 
                                rows="3" 
                                placeholder="Nhập lý do của bạn..."
                            ></textarea>
                        </div>
                    </div>

                    <div class="modal-footer-lux">
                        <button class="btn-lux btn-outline" @click="closeCancelModal" :disabled="isCancelling">
                            Quay lại
                        </button>
                        <button class="btn-lux btn-danger" @click="confirmCancelOrder" :disabled="isCancelling">
                            <span v-if="isCancelling" class="spinner-border spinner-border-sm me-2"></span>
                            {{ isCancelling ? 'Đang xử lý...' : 'Xác nhận hủy' }}
                        </button>
                    </div>
                </div>
            </div>
        </Teleport>

        <!-- Product Review Modal -->
        <ReviewModal 
            :show="showReviewModal" 
            :order="orderToReview"
            @close="showReviewModal = false"
            @success="handleReviewSuccess"
        />

        <!-- Return Request Modal -->
        <ReturnRequestModal
            :show="showReturnModal"
            :order="orderToReturn"
            @close="showReturnModal = false"
            @success="handleReturnSuccess"
        />
    </div>
</template>

<style scoped>
.my-orders-lux {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

/* Page Header */
.page-header-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 20px;
    padding: 1.5rem 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.header-content {
    display: flex;
    align-items: center;
    gap: 1.5rem;
}

.header-icon {
    width: 60px;
    height: 60px;
    background: #1a1a1a;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.75rem;
    color: #fff;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.header-text h2 {
    font-size: 1.5rem;
    font-weight: 800;
    color: #1a1a1a;
    margin: 0 0 0.25rem;
}

.header-text p {
    font-size: 0.9rem;
    color: #666;
    margin: 0;
}

/* Tabs Filter */
.orders-tabs-lux {
    background: #fff;
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.05);
    padding: 0.5rem;
    position: sticky;
    top: 80px; /* Below navbar sticky top */
    z-index: 10;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.tabs-scroll-container {
    display: flex;
    overflow-x: auto;
    gap: 0.4rem;
    padding-bottom: 2px;
}

.tabs-scroll-container::-webkit-scrollbar {
    height: 3px;
}

.tabs-scroll-container::-webkit-scrollbar-thumb {
    background: #eee;
    border-radius: 10px;
}

.tab-item-lux {
    padding: 0.7rem 1.2rem;
    border: none;
    background: transparent;
    color: #666;
    font-size: 0.85rem;
    font-weight: 700;
    white-space: nowrap;
    border-radius: 10px;
    transition: all 0.2s ease;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 0.02em;
}

.tab-item-lux:hover {
    color: #1a1a1a;
    background: #f8f9fa;
}

.tab-item-lux.active {
    background: #1a1a1a;
    color: #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.tab-count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    margin-left: 5px;
    border-radius: 9px;
    background: #e8e8e8;
    color: #555;
    font-size: 0.7rem;
    font-weight: 800;
    line-height: 1;
    vertical-align: middle;
    transition: all 0.2s ease;
}

.tab-count-badge.badge-active {
    background: rgba(255, 255, 255, 0.25);
    color: #fff;
}

/* Loading State */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 2rem;
    background: #fff;
    border-radius: 20px;
    border: 1px solid rgba(0, 0, 0, 0.05);
}

.loading-spinner {
    width: 50px;
    height: 50px;
    margin-bottom: 1rem;
}

.spinner-ring {
    width: 100%;
    height: 100%;
    border: 3px solid #f0f0f0;
    border-top-color: #1a1a1a;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

/* Empty State */
.empty-state-lux {
    text-align: center;
    padding: 5rem 2rem;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 24px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.empty-icon {
    width: 110px;
    height: 110px;
    background: #f8f9fa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 2rem;
}

.empty-icon i {
    font-size: 3.5rem;
    color: #dee2e6;
}

.empty-state-lux h4 {
    color: #1a1a1a;
    font-size: 1.5rem;
    font-weight: 800;
    margin-bottom: 0.75rem;
}

.empty-state-lux p {
    color: #666;
    margin-bottom: 2rem;
    font-size: 1rem;
}

/* Orders List */
.orders-list-lux {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.order-card-lux {
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.05);
    border-radius: 20px;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
}

.order-card-lux:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
    border-color: rgba(0, 0, 0, 0.1);
}

.order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 1.75rem;
    background: #fafafa;
    border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}

.order-info {
    display: flex;
    gap: 1.5rem;
    align-items: center;
}

.order-number {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
    color: #1a1a1a;
}

.order-number i { color: #adb5bd; }

.order-date {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: #666;
    font-weight: 500;
}

.status-badge {
    padding: 0.5rem 1rem;
    border-radius: 100px;
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.status-pending { background: #fff8e1; color: #f57c00; }
.status-processing { background: #e3f2fd; color: #1976d2; }
.status-shipping { background: #f3e5f5; color: #7b1fa2; }
.status-delivered { background: #e8f5e9; color: #2e7d32; }
.status-cancelled { background: #ffebee; color: #c62828; }
.status-returned { background: #eceff1; color: #455a64; }

.order-body {
    padding: 1.5rem 1.75rem;
}

.order-details {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
}

.detail-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #666;
    font-size: 0.95rem;
    font-weight: 500;
}

.detail-item i { font-size: 1.2rem; color: #ced4da; }

.detail-item.total {
    color: #1a1a1a;
}

.detail-item.total .amount {
    font-size: 1.25rem;
    font-weight: 800;
}

.card-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
}

/* Pagination */
.pagination-lux {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1.5rem;
    margin-top: 2rem;
    padding: 1.5rem;
}

.page-btn {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    border: 1.5px solid #eee;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
    border-color: #1a1a1a;
    background: #f8f9fa;
}

.page-info {
    font-weight: 700;
    font-size: 0.9rem;
    color: #1a1a1a;
}

/* Modal UI Overhaul */
.modal-overlay-lux {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 1.5rem;
}

.modal-content-lux {
    background: #fff;
    width: 100%;
    max-width: 700px;
    border-radius: 28px;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.modal-header-lux {
    padding: 1.75rem 2rem;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header-lux h3 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 800;
    color: #1a1a1a;
    display: flex;
    align-items: center;
    gap: 1rem;
}

.modal-body-lux {
    padding: 2rem;
    overflow-y: auto;
}

.detail-section {
    margin-bottom: 2rem;
}

.detail-section h5 {
    font-size: 0.85rem;
    font-weight: 800;
    color: #adb5bd;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
    background: #f8f9fa;
    padding: 1.5rem;
    border-radius: 16px;
}

.info-label { color: #868e96; font-size: 0.85rem; font-weight: 600; }
.info-value { color: #1a1a1a; font-weight: 700; font-size: 0.9rem; }

.shipping-info {
    padding: 1.25rem;
    border: 1.5px solid #f0f0f0;
    border-radius: 16px;
}

.shipping-name { font-weight: 800; font-size: 1rem; margin-bottom: 0.25rem; }
.shipping-phone { color: #666; font-weight: 600; margin-bottom: 0.5rem; }
.shipping-address { color: #495057; line-height: 1.5; font-size: 0.95rem; }

.order-items-lux { border: 1px solid #f0f0f0; border-radius: 16px; overflow: hidden; }
.order-item-lux { padding: 1.25rem; display: flex; align-items: center; gap: 1.5rem; }
.order-item-lux:not(:last-child) { border-bottom: 1px solid #f8f9fa; }

.item-name { display: block; font-weight: 700; font-size: 0.95rem; color: #1a1a1a; margin-bottom: 0.25rem; }
.item-variant { font-size: 0.8rem; color: #adb5bd; font-weight: 600; }
.item-quantity { font-weight: 800; color: #1a1a1a; font-family: monospace; }
.item-price { margin-left: auto; font-weight: 800; color: #1a1a1a; }

.summary-grid { padding: 1.5rem; background: #fff; border: 1.5px solid #1a1a1a; border-radius: 16px; }
.summary-row { display: flex; justify-content: space-between; margin-bottom: 0.75rem; color: #666; font-weight: 600; }
.summary-row.total { margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed #eee; color: #1a1a1a; }
.total-amount { font-size: 1.5rem; font-weight: 900; }

.modal-footer-lux { padding: 1.5rem 2rem; border-top: 1px solid #f0f0f0; display: flex; gap: 1rem; justify-content: flex-end; }

/* Buttons */
.btn-lux {
    padding: 0.7rem 1.25rem;
    border-radius: 12px;
    font-weight: 700;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.btn-gold { background: #1a1a1a; color: #fff; }
.btn-gold:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1); }

.btn-outline {
    background: #fff;
    border: 1.5px solid #bbb;
    color: #1a1a1a;
}
.btn-outline:hover { border-color: #1a1a1a; background: #f8f9fa; }

.btn-danger { background: #fff5f5; color: #dc3545; border: 1.5px solid #fee2e2; }
.btn-danger:hover { background: #dc3545; color: #fff; border-color: #dc3545; }

.btn-return { background: #eefdf3; color: #2e7d32; border: 1.5px solid #def7e5; }
.btn-return:hover { background: #2e7d32; color: #fff; border-color: #2e7d32; }

@media (max-width: 768px) {
    .order-header { flex-direction: column; align-items: flex-start; gap: 1rem; }
    .order-info { flex-wrap: wrap; gap: 0.75rem; }
    .info-grid { grid-template-columns: 1fr; }
    .card-actions { flex-direction: column; }
    .btn-lux { width: 100%; justify-content: center; }
}
.second-modal {
    z-index: 1100;
}

.modal-sm {
    max-width: 450px;
}

.card-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.cancel-reasons {
    display: flex;
    flex-direction: column;
}

.custom-radio {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    user-select: none;
    color: #1a1a1a;
    font-size: 0.95rem;
    transition: all 0.2s ease;
}

.custom-radio:hover {
    color: #dc3545;
}

.custom-radio input {
    display: none;
}

.radio-box {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    border: 2px solid #dee2e6;
    border-radius: 50%;
    position: relative;
    transition: all 0.3s ease;
}

.custom-radio input:checked + .radio-box {
    border-color: #f44336;
    background: rgba(244, 67, 54, 0.08);
}

.custom-radio input:checked + .radio-box::after {
    content: '';
    position: absolute;
    width: 10px;
    height: 10px;
    background: #f44336;
    border-radius: 50%;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

.custom-radio:hover .radio-box {
    border-color: rgba(244, 67, 54, 0.5);
}

.form-control-lux {
    width: 100%;
    background: #f8f9fa;
    border: 1.5px solid #e9ecef;
    border-radius: 12px;
    color: #1a1a1a;
    padding: 0.75rem 1rem;
    font-size: 0.9rem;
    outline: none;
    resize: none;
    transition: all 0.3s ease;
}

.form-control-lux::placeholder {
    color: #adb5bd;
}

.form-control-lux:focus {
    border-color: rgba(244, 67, 54, 0.5);
    background: #fff;
    box-shadow: 0 0 0 3px rgba(244, 67, 54, 0.08);
}

.modal-body-lux .text-muted-lux {
    color: #6c757d !important;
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
    border: 1.5px solid #bbb;
    color: #1a1a1a;
}

.btn-outline:hover {
    border-color: #1a1a1a;
    background: #f8f9fa;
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

.btn-danger {
    background: rgba(244, 67, 54, 0.1);
    border: 1px solid rgba(244, 67, 54, 0.3);
    color: #f44336;
}

.btn-danger:hover:not(:disabled) {
    background: #f44336;
    color: #fff;
    box-shadow: 0 4px 15px rgba(244, 67, 54, 0.4);
}

.btn-sm {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
    border-radius: 8px;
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

.btn-return {
    background: linear-gradient(135deg, rgba(255, 152, 0, 0.15) 0%, rgba(255, 87, 34, 0.15) 100%);
    border: 1px solid rgba(255, 152, 0, 0.4);
    color: #ff9800;
}

.btn-return:hover:not(:disabled) {
    background: linear-gradient(135deg, #ff9800 0%, #ff5722 100%);
    color: #fff;
    box-shadow: 0 4px 15px rgba(255, 152, 0, 0.35);
    transform: translateY(-1px);
}

.return-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.85rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
}

.rts-pending {
    background: rgba(255, 193, 7, 0.12);
    border: 1px solid rgba(255, 193, 7, 0.3);
    color: #ffc107;
}

.rts-approved {
    background: rgba(33, 150, 243, 0.12);
    border: 1px solid rgba(33, 150, 243, 0.3);
    color: #2196f3;
}

.rts-rejected {
    background: rgba(244, 67, 54, 0.12);
    border: 1px solid rgba(244, 67, 54, 0.3);
    color: #f44336;
}

.rts-completed {
    background: rgba(76, 175, 80, 0.12);
    border: 1px solid rgba(76, 175, 80, 0.3);
    color: #4caf50;
}

</style>
