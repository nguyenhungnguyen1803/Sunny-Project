import axios from '../utils/axios';

export const reviewService = {
    async submitReview(reviewData) {
        try {
            const response = await axios.post('/reviews', reviewData);
            return { success: true, review: response.data };
        } catch (error) {
            console.error('Submit review error:', error);
            if (error.code === 'ECONNABORTED') {
                throw { message: 'Gửi đánh giá quá lâu (hết thời gian chờ). Vui lòng thử lại với ảnh dung lượng nhỏ hơn.' };
            }
            if (!error.response) {
                throw { message: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.' };
            }
            throw error.response?.data || { message: 'Không thể gửi đánh giá!' };
        }
    },

    async getProductReviews(productId) {
        try {
            const response = await axios.get(`/reviews/product/${productId}`);
            return { success: true, reviews: response.data };
        } catch (error) {
            console.error('Get reviews error:', error);
            throw error.response?.data || { message: 'Không thể tải đánh giá!' };
        }
    },

    async checkCanReview(productId) {
        try {
            const response = await axios.get(`/reviews/can-review/${productId}`);
            return response.data.canReview;
        } catch (error) {
            console.error('Check can review error:', error);
            return false;
        }
    },

    async getReviewStatus(orderId, productId) {
        try {
            const response = await axios.get('/reviews/status', {
                params: { orderId, productId }
            });
            return response.data; // { canReview: bool, existingReview: ReviewResponse | null }
        } catch (error) {
            console.error('Get review status error:', error);
            return { canReview: false, existingReview: null };
        }
    }
};

