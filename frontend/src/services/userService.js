import axios from 'axios';

const API_URL = 'http://localhost:8080/api/users';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const userService = {
    async getUserProfile() {
        try {
            const response = await apiClient.get('/profile');
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải thông tin người dùng!' };
        }
    },

    async updateUserProfile(profileData) {
        try {
            const response = await apiClient.put('/profile', profileData);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Cập nhật thất bại!' };
        }
    },

    async changePassword(passwordData) {
        try {
            const response = await apiClient.post('/change-password', passwordData);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Đổi mật khẩu thất bại!' };
        }
    }
};
