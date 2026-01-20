import axios from 'axios';

const API_URL = 'http://localhost:8080/api/auth';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const authService = {
    async login(credentials) {
        try {
            const response = await apiClient.post('/login', credentials);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Đã có lỗi xảy ra!' };
        }
    },

    async register(userData) {
        try {
            const response = await apiClient.post('/register', userData);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Đã có lỗi xảy ra!' };
        }
    },

    async getCurrentUser() {
        try {
            const response = await apiClient.get('/me?t=' + Date.now());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Chưa đăng nhập!' };
        }
    },

    async setPassword(password) {
        try {
            const response = await apiClient.post('/set-password', { password });
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Đã có lỗi xảy ra!' };
        }
    },

    async logout() {
        try {
            await apiClient.post('/logout');
        } catch (error) {
            console.error('Logout error:', error);
        }
    }
};
