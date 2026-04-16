import axios from 'axios';

const API_URL = 'http://localhost:8080/api';
const USERS_API = 'http://localhost:8080/api/users';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true
});

const usersApiClient = axios.create({
    baseURL: USERS_API,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true
});

export const orderService = {
    async getOrders(page = 0, size = 10, status = 'ALL') {
        try {
            const response = await usersApiClient.get(`/orders?page=${page}&size=${size}&status=${status}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải danh sách đơn hàng!' };
        }
    },

    async getOrderDetail(orderId) {
        try {
            const response = await usersApiClient.get(`/orders/${orderId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải chi tiết đơn hàng!' };
        }
    },

    async getOrderByNumber(orderNumber) {
        try {
            const response = await apiClient.get(`/orders/number/${orderNumber}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải thông tin đơn hàng!' };
        }
    },

    async createOrder(payload) {
        try {
            const response = await apiClient.post('/orders', payload);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tạo đơn hàng!' };
        }
    },

    async getVnpayQrInfo(orderNumber, amount) {
        try {
            const params = new URLSearchParams({ orderNumber });
            if (amount != null) params.append('amount', amount);
            const response = await apiClient.get(`/orders/vnpay-qr-info?${params}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải thông tin thanh toán!' };
        }
    },

    async cancelOrder(orderId, cancelReason) {
        try {
            const response = await apiClient.put(`/orders/${orderId}/cancel`, { cancelReason });
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể hủy đơn hàng!' };
        }
    },

    // Staff-specific methods
    async getStaffOrders(params = {}) {
        try {
            const queryParams = new URLSearchParams();
            if (params.page !== undefined) queryParams.append('page', params.page);
            if (params.size !== undefined) queryParams.append('size', params.size);
            if (params.status && params.status !== 'ALL') queryParams.append('status', params.status);
            if (params.viewAll !== undefined) queryParams.append('viewAll', params.viewAll);
            if (params.search) queryParams.append('search', params.search);
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);

            const response = await apiClient.get(`/staff/orders?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải danh sách đơn hàng!' };
        }
    },

    async getStaffOrderDetail(orderId) {
        try {
            const response = await apiClient.get(`/staff/orders/${orderId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải chi tiết đơn hàng!' };
        }
    },

    async updateOrderStatus(orderId, status) {
        try {
            const response = await apiClient.patch(`/staff/orders/${orderId}/status`, { status });
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể cập nhật trạng thái đơn hàng!' };
        }
    },

    // ========== Return Request ==========
    async createReturnRequest(payload) {
        try {
            const response = await usersApiClient.post('/return-requests', payload);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể gửi yêu cầu trả hàng!' };
        }
    },

    async getReturnRequestByOrder(orderId) {
        try {
            const response = await usersApiClient.get(`/return-requests/order/${orderId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải thông tin yêu cầu trả hàng!' };
        }
    },

    async getMyReturnRequests() {
        try {
            const response = await usersApiClient.get('/return-requests');
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải danh sách yêu cầu trả hàng!' };
        }
    }
};
