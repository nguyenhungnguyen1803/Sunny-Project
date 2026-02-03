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
    }
};
