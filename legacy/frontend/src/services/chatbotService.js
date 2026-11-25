/**
 * Sunny Chatbot Service
 * Giao tiếp với FastAPI AI Service - Chatbot endpoint
 */

import axios from 'axios';

const aiApi = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: { 'Content-Type': 'application/json' },
});

/**
 * Lấy hoặc tạo session ID duy nhất cho trình duyệt này
 */
function getSessionId() {
    let sessionId = localStorage.getItem('chatbot_session_id');
    if (!sessionId) {
        sessionId = 'sess-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('chatbot_session_id', sessionId);
    }
    return sessionId;
}

export const chatbotService = {
    /**
     * Gửi tin nhắn đến chatbot và nhận phản hồi
     * @param {string} message - Nội dung tin nhắn
     * @param {number|null} userId - ID người dùng (null nếu chưa đăng nhập)
     */
    async sendMessage(message, userId = null) {
        const sessionId = getSessionId();
        const response = await aiApi.post('/chatbot/chat', {
            message,
            session_id: sessionId,
            user_id: userId,
        });
        return response.data;
    },

    /**
     * Lấy lịch sử hội thoại của session hiện tại
     */
    async getHistory() {
        const sessionId = getSessionId();
        const response = await aiApi.get(`/chatbot/history/${sessionId}`);
        return response.data;
    },

    /**
     * Xóa lịch sử và bắt đầu cuộc trò chuyện mới
     */
    async clearHistory() {
        const sessionId = getSessionId();
        await aiApi.delete(`/chatbot/history/${sessionId}`);
        // Tạo session ID mới cho lần chat tiếp theo
        localStorage.removeItem('chatbot_session_id');
    },

    /**
     * Kiểm tra trạng thái chatbot service
     */
    async getStatus() {
        const response = await aiApi.get('/chatbot/status');
        return response.data;
    },

    getSessionId,
};

export default chatbotService;
