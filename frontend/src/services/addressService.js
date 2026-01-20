import axios from 'axios';

const API_URL = 'http://localhost:8080/api/users';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const addressService = {
    async getAddresses() {
        try {
            const response = await apiClient.get('/addresses');
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải danh sách địa chỉ!' };
        }
    },

    async createAddress(addressData) {
        try {
            const response = await apiClient.post('/addresses', addressData);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể thêm địa chỉ!' };
        }
    },

    async updateAddress(id, addressData) {
        try {
            const response = await apiClient.put(`/addresses/${id}`, addressData);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể cập nhật địa chỉ!' };
        }
    },

    async deleteAddress(id) {
        try {
            const response = await apiClient.delete(`/addresses/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể xóa địa chỉ!' };
        }
    },

    async setDefaultAddress(id) {
        try {
            const response = await apiClient.put(`/addresses/${id}/set-default`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể đặt địa chỉ mặc định!' };
        }
    }
};
