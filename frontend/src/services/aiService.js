import axios from 'axios';

const aiApi = axios.create({
    baseURL: 'http://localhost:8000/api', // FastAPI AI Service URL
    headers: {
        'Content-Type': 'application/json',
    },
});

export const aiService = {
    // ----------------------------------------------------
    // Recommendation Endpoints
    // ----------------------------------------------------
    
    // Lấy gợi ý cho user (nếu chưa login truyền null, server có thể trả về popular)
    getRecommendationsForUser(userId) {
        if (!userId) return this.getPopularProducts();
        return aiApi.get(`/recommend/user/${userId}`);
    },

    // Lấy sản phẩm tương tự
    getSimilarProducts(productId) {
        return aiApi.get(`/recommend/similar/${productId}`);
    },

    // Lấy sản phẩm phổ biến
    getPopularProducts() {
        return aiApi.get('/recommend/popular');
    },

    // ----------------------------------------------------
    // Sentiment Analysis Endpoints
    // ----------------------------------------------------
    
    // Tổng hợp cảm xúc đánh giá sản phẩm (từ database)
    getProductSentimentSummary(productId) {
        return aiApi.get(`/sentiment/product/${productId}`);
    },

    // Tổng hợp nhanh cảm xúc đánh giá sản phẩm
    getQuickProductSentimentSummary(productId) {
        return aiApi.get(`/sentiment/product/${productId}/quick`);
    },

    // Phân tích cảm xúc một review cụ thể
    analyzeSentiment(text, rating = null) {
        return aiApi.post('/sentiment/analyze', { text, rating });
    }
};

export default aiService;
