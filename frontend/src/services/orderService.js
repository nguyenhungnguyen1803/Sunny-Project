import axios from 'axios';

const API_URL = 'http://localhost:8080/api/users';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const orderService = {
    async getOrders(page = 0, size = 10) {
        try {
            const response = await apiClient.get(`/orders?page=${page}&size=${size}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải danh sách đơn hàng!' };
        }
    },

    async getOrderDetail(orderId) {
        try {
            const response = await apiClient.get(`/orders/${orderId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải chi tiết đơn hàng!' };
        }
    }
};
