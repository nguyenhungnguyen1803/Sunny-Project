<template>
    <div class="staff-orders-page-lux">
        <!-- Page Header -->
        <div class="page-header-lux">
            <div class="header-content">
                <div class="header-icon">
                    <i class="bi bi-cart-check-fill"></i>
                </div>
                <div class="header-text">
                    <h1>Quản lý đơn hàng</h1>
                    <p>Xem và cập nhật trạng thái đơn hàng được giao</p>
                </div>
            </div>
            <div class="header-stats">
                <div class="stat-card">
                    <div class="stat-value">{{ totalOrders }}</div>
                    <div class="stat-label">Tổng đơn</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{{ processingOrders }}</div>
                    <div class="stat-label">Chờ lấy</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{{ shippingOrders }}</div>
                    <div class="stat-label">Đang giao</div>
                </div>
            </div>
        </div>

        <!-- Filters Section -->
        <div class="filters-section-lux">
            <div class="search-box">
                <i class="bi bi-search"></i>
                <input 
                    type="text" 
                    v-model="searchQuery"
                    placeholder="Tìm kiếm theo mã đơn hàng..."
                    @input="handleSearch"
                />
                <button v-if="searchQuery" class="clear-btn" @click="clearSearch">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>

            <div class="filter-group">
                <div class="filter-item">
                    <label>Trạng thái</label>
                    <select v-model="statusFilter" @change="handleFilterChange">
                        <option value="ALL">Tất cả</option>
                        <option value="PROCESSING">Chờ lấy hàng</option>
                        <option value="SHIPPING">Đang giao hàng</option>
                        <option value="DELIVERED">Đã giao hàng</option>
                        <option value="RETURNED">Đã hoàn trả</option>
                    </select>
                </div>

                <div class="filter-item">
                    <label>Từ ngày</label>
                    <input 
                        type="date" 
                        v-model="startDate"
                        @change="handleFilterChange"
                    />
                </div>

                <div class="filter-item">
                    <label>Đến ngày</label>
                    <input 
                        type="date" 
                        v-model="endDate"
                        @change="handleFilterChange"
                    />
                </div>

                <div class="filter-item view-all-toggle">
                    <label class="checkbox-container">
                        <input type="checkbox" v-model="viewAll" @change="handleFilterChange">
                        <span class="checkmark"></span>
                        Xem tất cả đơn hàng
                    </label>
                </div>

                <button class="btn-reset" @click="resetFilters">
                    <i class="bi bi-arrow-clockwise"></i>
                    Đặt lại
                </button>
            </div>
        </div>

        <!-- Orders List -->
        <OrderList 
            :orders="filteredOrders"
            :loading="loading"
            :currentUserId="store.user.value?.id"
            @viewDetail="handleViewDetail"
            @updateStatus="handleUpdateStatusClick"
        />

        <!-- Pagination -->
        <div v-if="!loading && filteredOrders.length > 0" class="pagination-lux">
            <button 
                class="btn-page"
                :disabled="currentPage === 1"
                @click="changePage(currentPage - 1)">
                <i class="bi bi-chevron-left"></i>
                Trước
            </button>
            
            <div class="page-info">
                Trang <span class="current-page">{{ currentPage }}</span> / {{ totalPages }}
            </div>

            <button 
                class="btn-page"
                :disabled="currentPage === totalPages"
                @click="changePage(currentPage + 1)">
                Sau
                <i class="bi bi-chevron-right"></i>
            </button>
        </div>

        <!-- Order Detail Modal -->
        <OrderDetailModal 
            :isOpen="showDetailModal"
            :order="selectedOrder"
            :currentUserId="store.user.value?.id"
            @close="closeDetailModal"
            @updateStatus="handleUpdateStatus"
            @printInvoice="handlePrintInvoice"
        />

        <!-- Toast Notifications -->
        <div class="toast-container">
            <transition-group name="toast">
                <div 
                    v-for="toast in toasts" 
                    :key="toast.id"
                    class="toast-notification"
                    :class="toast.type">
                    <i :class="getToastIcon(toast.type)"></i>
                    <span>{{ toast.message }}</span>
                </div>
            </transition-group>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import OrderList from '../../components/staff/OrderList.vue';
import OrderDetailModal from '../../components/staff/OrderDetailModal.vue';
import { orderService } from '../../../services/orderService';
import useStore from '../../store/index';

const store = useStore();

// State
const orders = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const statusFilter = ref('ALL');
const startDate = ref('');
const endDate = ref('');
const currentPage = ref(1);
const pageSize = ref(20);
const totalOrders = ref(0);
const showDetailModal = ref(false);
const selectedOrder = ref(null);
const toasts = ref([]);
const viewAll = ref(false);

// Computed
const filteredOrders = computed(() => {
    console.log('📊 Computing filteredOrders from:', orders.value.length, 'orders');
    console.log('🔍 Current search query:', searchQuery.value);
    console.log('🎯 Current status filter:', statusFilter.value);
    
    let result = [...orders.value];

    // Search filter
    if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(order => 
            String(order.id).includes(query) || 
            String(order.orderNumber).toLowerCase().includes(query)
        );
        console.log('✂️ After search filter:', result.length, 'orders');
    }

    console.log('✅ Final filtered result:', result.length, 'orders');
    return result;
});

const totalPages = computed(() => {
    return Math.ceil(totalOrders.value / pageSize.value) || 1;
});

const processingOrders = computed(() => {
    return orders.value.filter(o => o.status === 'PROCESSING').length;
});

const shippingOrders = computed(() => {
    return orders.value.filter(o => o.status === 'SHIPPING').length;
});

// Methods
const fetchOrders = async () => {
    loading.value = true;
    try {
        // Sử dụng API chính thức cho Staff
        const response = await orderService.getStaffOrders({
            page: currentPage.value - 1, 
            size: pageSize.value, 
            status: statusFilter.value === 'ALL' ? undefined : statusFilter.value,
            viewAll: viewAll.value
        });
        
        console.log('Staff Orders Response:', response); // Debug log
        
        // Handle customer API response format
        if (response && response.success) {
            // Customer API format: { success: true, orders: [...], currentPage, totalPages, totalItems }
            orders.value = response.orders || [];
            // Use totalItems from API response instead of calculating from totalPages * pageSize
            totalOrders.value = response.totalItems || response.orders?.length || 0;
            
            console.log('Orders loaded:', orders.value.length, 'orders'); // Debug log
        } else if (response && response.content) {
            // Paginated Spring Boot format
            orders.value = response.content;
            totalOrders.value = response.totalElements || response.content.length;
        } else if (Array.isArray(response) || (response && typeof response === 'object' && response.length !== undefined)) {
            // Direct array support (Standard List or Proxy Array)
            const list = Array.from(response); // Convert to standard array
            orders.value = list;
            totalOrders.value = list.length;
            console.log('✅ Loaded direct array:', list.length, 'orders');
        } else {
            console.warn('⚠️ Unexpected response format. Type:', typeof response, 'IsArray:', Array.isArray(response));
            console.log('Raw Data:', response);
            orders.value = [];
            totalOrders.value = 0;
        }
    } catch (error) {
        console.error('Error fetching orders:', error);
        showToast('Không thể tải danh sách đơn hàng', 'error');
        orders.value = [];
        totalOrders.value = 0;
    } finally {
        loading.value = false;
    }
};

const handleSearch = () => {
    // Client-side search, no need to refetch
};

const clearSearch = () => {
    searchQuery.value = '';
};

const handleFilterChange = () => {
    currentPage.value = 1;
    fetchOrders();
};

const resetFilters = () => {
    searchQuery.value = '';
    statusFilter.value = 'ALL';
    viewAll.value = false;
    startDate.value = '';
    endDate.value = '';
    currentPage.value = 1;
    fetchOrders();
};

const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchOrders();
    }
};

const handleViewDetail = async (order) => {
    try {
        // Sử dụng API staff để lấy chi tiết
        const response = await orderService.getStaffOrderDetail(order.id);
        
        if (response.success && response.order) {
            selectedOrder.value = response.order;
        } else {
            selectedOrder.value = order; // Fallback to basic order data
        }
        
        showDetailModal.value = true;
    } catch (error) {
        console.error('Error fetching order details:', error);
        showToast('Không thể tải chi tiết đơn hàng', 'error');
    }
};

const handleUpdateStatusClick = (order) => {
    // Open detail modal for status update
    handleViewDetail(order);
};

const handleUpdateStatus = async (order, newStatus) => {
    try {
        // TEMPORARY: Check if staff API is available
        // TODO: Backend cần implement endpoint update status cho staff
        try {
            await orderService.updateOrderStatus(order.id, newStatus);
            showToast('Cập nhật trạng thái thành công', 'success');
            
            // Refresh orders list
            await fetchOrders();
            
            // Update selected order
            if (selectedOrder.value && selectedOrder.value.id === order.id) {
                selectedOrder.value.status = newStatus;
            }
            
            // Close modal after successful update
            closeDetailModal();
        } catch (apiError) {
            // If staff API not available, show helpful message
            if (apiError.message && apiError.message.includes('404')) {
                showToast('Chức năng cập nhật trạng thái đang được phát triển. Vui lòng liên hệ admin.', 'error');
            } else {
                throw apiError;
            }
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        showToast(error.message || 'Không thể cập nhật trạng thái đơn hàng', 'error');
    }
};

const handlePrintInvoice = (order) => {
    // Create printable invoice
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
        showToast('Vui lòng cho phép popup để in hóa đơn', 'error');
        return;
    }

    const invoiceHTML = generateInvoiceHTML(order);
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    
    printWindow.onload = () => {
        printWindow.print();
    };
};

const generateInvoiceHTML = (order) => {
    const items = order.orderItems || order.items || [];
    const itemsHTML = items.map(item => `
        <tr>
            <td>${item.productName || item.name}</td>
            <td>${item.sku || 'N/A'}</td>
            <td>${item.size || 'N/A'}</td>
            <td>${item.color || 'N/A'}</td>
            <td class="text-center">${item.quantity}</td>
        </tr>
    `).join('');

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Hóa đơn giao hàng - ${order.orderNumber || '#' + order.id}</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: Arial, sans-serif; padding: 40px; background: #fff; }
                .invoice { max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #d4af37; }
                .header h1 { color: #d4af37; font-size: 32px; margin-bottom: 10px; }
                .header p { color: #666; }
                .section { margin-bottom: 30px; }
                .section h2 { color: #1a1a1a; font-size: 18px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #eee; }
                .info-row { display: flex; margin-bottom: 10px; }
                .info-row label { font-weight: bold; width: 150px; color: #666; }
                .info-row span { color: #1a1a1a; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
                th { background: #f8f9fa; font-weight: bold; color: #1a1a1a; }
                .text-center { text-align: center; }
                .total { text-align: right; margin-top: 20px; font-size: 24px; font-weight: bold; color: #d4af37; }
                .footer { margin-top: 50px; text-align: center; color: #999; font-size: 14px; }
                @media print {
                    body { padding: 20px; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="invoice">
                <div class="header">
                    <h1>HÓA ĐƠN GIAO HÀNG</h1>
                    <p>Mã đơn hàng: ${order.orderNumber || '#' + order.id}</p>
                    <p>Ngày tạo: ${formatDateTime(order.createdAt)}</p>
                </div>

                <div class="section">
                    <h2>Thông tin người nhận</h2>
                    <div class="info-row">
                        <label>Tên người nhận:</label>
                        <span>${order.shippingName || 'N/A'}</span>
                    </div>
                    <div class="info-row">
                        <label>Số điện thoại:</label>
                        <span>${order.shippingPhone || 'N/A'}</span>
                    </div>
                    <div class="info-row">
                        <label>Địa chỉ:</label>
                        <span>${order.shippingAddressText || order.shippingAddress || 'N/A'}</span>
                    </div>
                    ${order.note ? `
                    <div class="info-row">
                        <label>Ghi chú:</label>
                        <span>${order.note}</span>
                    </div>
                    ` : ''}
                </div>

                <div class="section">
                    <h2>Danh sách sản phẩm</h2>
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
                            ${itemsHTML}
                        </tbody>
                    </table>
                </div>

                <div class="section">
                    <h2>Thanh toán</h2>
                    <div class="info-row">
                        <label>Phương thức:</label>
                        <span>${getPaymentMethodLabel(order.paymentMethod)}</span>
                    </div>
                    <div class="total">
                        Tổng tiền: ${formatCurrency(order.totalAmount)}
                    </div>
                </div>

                <div class="footer">
                    <p>Cảm ơn quý khách đã mua hàng!</p>
                    <p>Vui lòng kiểm tra hàng trước khi thanh toán</p>
                </div>
            </div>
        </body>
        </html>
    `;
};

const getPaymentMethodLabel = (method) => {
    const labels = {
        'COD': 'Thanh toán khi nhận hàng (COD)',
        'INTERNET_BANKING': 'Chuyển khoản ngân hàng',
        'VNPAY': 'VNPay',
        'CARD': 'Thẻ tín dụng/ghi nợ'
    };
    return labels[method] || 'COD';
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(value);
};

const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const closeDetailModal = () => {
    showDetailModal.value = false;
    selectedOrder.value = null;
};

const showToast = (message, type = 'success') => {
    const id = Date.now();
    toasts.value.push({ id, message, type });
    
    setTimeout(() => {
        toasts.value = toasts.value.filter(t => t.id !== id);
    }, 4000);
};

const getToastIcon = (type) => {
    const icons = {
        'success': 'bi bi-check-circle-fill',
        'error': 'bi bi-exclamation-circle-fill',
        'info': 'bi bi-info-circle-fill'
    };
    return icons[type] || 'bi bi-info-circle-fill';
};

// Lifecycle
onMounted(() => {
    fetchOrders();
});
</script>

<style scoped>
.staff-orders-page-lux {
    padding: 2rem;
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    min-height: 100vh;
}

/* Page Header */
.page-header-lux {
    background: linear-gradient(135deg, rgba(26, 26, 26, 0.98) 0%, rgba(26, 26, 26, 1) 100%);
    border-radius: 24px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.header-content {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.header-icon {
    width: 70px;
    height: 70px;
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    color: #0f0f0f;
    box-shadow: 0 8px 24px rgba(212, 175, 55, 0.4);
}

.header-text h1 {
    font-size: 2rem;
    font-weight: 800;
    color: #fff;
    margin: 0 0 0.5rem;
    letter-spacing: -0.02em;
}

.header-text p {
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.7);
    margin: 0;
}

.header-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1.5rem;
}

.stat-card {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 1.5rem;
    text-align: center;
    transition: all 0.3s ease;
}

.stat-card:hover {
    background: rgba(255, 255, 255, 0.12);
    transform: translateY(-4px);
}

.stat-value {
    font-size: 2rem;
    font-weight: 800;
    color: #d4af37;
    margin-bottom: 0.5rem;
}

.stat-label {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.7);
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

/* Filters Section */
.filters-section-lux {
    background: #fff;
    border-radius: 20px;
    padding: 1.5rem;
    margin-bottom: 2rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.search-box {
    position: relative;
    margin-bottom: 1.5rem;
}

.search-box i {
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    font-size: 1.1rem;
}

.search-box input {
    width: 100%;
    padding: 1rem 3.5rem 1rem 3.25rem;
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-radius: 16px;
    font-size: 0.95rem;
    transition: all 0.3s ease;
}

.search-box input:focus {
    outline: none;
    border-color: #d4af37;
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.1);
}

.clear-btn {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    border: none;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
}

.clear-btn:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
}

.filter-group {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    align-items: end;
}

.filter-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.filter-item label {
    font-size: 0.8rem;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.filter-item select,
.filter-item input {
    padding: 0.875rem 1rem;
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-radius: 12px;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    background: #fff;
}

.filter-item select:focus,
.filter-item input:focus {
    outline: none;
    border-color: #d4af37;
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.btn-reset {
    padding: 0.875rem 1.5rem;
    background: linear-gradient(135deg, rgba(26, 26, 26, 0.05) 0%, rgba(26, 26, 26, 0.02) 100%);
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 700;
    color: #1a1a1a;
    cursor: pointer;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.btn-reset:hover {
    background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
    color: #fff;
    border-color: #1a1a1a;
}

/* Checkbox Styles */
.view-all-toggle {
    margin-bottom: 5px;
}

.checkbox-container {
    display: flex;
    align-items: center;
    position: relative;
    padding-left: 35px;
    cursor: pointer;
    font-size: 0.9rem;
    font-weight: 600;
    color: #1a1a1a;
    user-select: none;
}

.checkbox-container input {
    position: absolute;
    opacity: 0;
    cursor: pointer;
    height: 0;
    width: 0;
}

.checkmark {
    position: absolute;
    left: 0;
    height: 24px;
    width: 24px;
    background-color: #eee;
    border-radius: 6px;
    transition: all 0.3s ease;
    border: 2px solid rgba(0, 0, 0, 0.1);
}

.checkbox-container:hover input ~ .checkmark {
    background-color: #ccc;
}

.checkbox-container input:checked ~ .checkmark {
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    border-color: #d4af37;
}

.checkmark:after {
    content: "";
    position: absolute;
    display: none;
}

.checkbox-container input:checked ~ .checkmark:after {
    display: block;
}

.checkbox-container .checkmark:after {
    left: 8px;
    top: 4px;
    width: 5px;
    height: 10px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
}

/* Pagination */
.pagination-lux {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    margin-top: 2rem;
    padding: 1.5rem;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.btn-page {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background: linear-gradient(135deg, #d4af37 0%, #c9a227 100%);
    border: none;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 700;
    color: #0f0f0f;
    cursor: pointer;
    transition: all 0.3s ease;
}

.btn-page:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
}

.btn-page:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.page-info {
    font-size: 0.95rem;
    color: #6b7280;
}

.current-page {
    font-weight: 700;
    color: #d4af37;
    font-size: 1.1rem;
}

/* Toast Notifications */
.toast-container {
    position: fixed;
    top: 2rem;
    right: 2rem;
    z-index: 10001;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.toast-notification {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    min-width: 300px;
    border-left: 4px solid;
}

.toast-notification.success {
    border-left-color: #22c55e;
}

.toast-notification.success i {
    color: #22c55e;
}

.toast-notification.error {
    border-left-color: #ef4444;
}

.toast-notification.error i {
    color: #ef4444;
}

.toast-notification i {
    font-size: 1.5rem;
}

.toast-notification span {
    flex: 1;
    font-size: 0.9rem;
    font-weight: 600;
    color: #1a1a1a;
}

/* Toast Transitions */
.toast-enter-active,
.toast-leave-active {
    transition: all 0.3s ease;
}

.toast-enter-from {
    opacity: 0;
    transform: translateX(100%);
}

.toast-leave-to {
    opacity: 0;
    transform: translateX(100%);
}

/* Responsive */
@media (max-width: 1024px) {
    .staff-orders-page-lux {
        padding: 1.5rem;
    }

    .header-stats {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (max-width: 768px) {
    .staff-orders-page-lux {
        padding: 1rem;
    }

    .page-header-lux {
        padding: 1.5rem;
    }

    .header-content {
        flex-direction: column;
        align-items: flex-start;
        text-align: left;
    }

    .header-icon {
        width: 56px;
        height: 56px;
        font-size: 1.5rem;
    }

    .header-text h1 {
        font-size: 1.5rem;
    }

    .header-stats {
        grid-template-columns: 1fr;
    }

    .filter-group {
        grid-template-columns: 1fr;
    }

    .toast-container {
        left: 1rem;
        right: 1rem;
    }

    .toast-notification {
        min-width: auto;
    }
}
</style>
