import axios from './axios';

const BASE_URL = '/admin/revenue';

export const revenueService = {
    /**
     * Get revenue summary KPIs
     */
    async getSummary(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);
            if (params.categoryId) queryParams.append('categoryId', params.categoryId);
            if (params.productId) queryParams.append('productId', params.productId);

            const response = await axios.get(`${BASE_URL}/summary?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải thống kê doanh thu!' };
        }
    },

    /**
     * Get revenue chart data
     */
    async getChartData(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);
            if (params.groupBy) queryParams.append('groupBy', params.groupBy);

            const response = await axios.get(`${BASE_URL}/chart?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải biểu đồ doanh thu!' };
        }
    },

    /**
     * Get revenue by orders (paginated)
     */
    async getOrdersBreakdown(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);
            if (params.page !== undefined) queryParams.append('page', params.page);
            if (params.size !== undefined) queryParams.append('size', params.size);

            const response = await axios.get(`${BASE_URL}/orders?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải chi tiết đơn hàng!' };
        }
    },

    /**
     * Get revenue by products
     */
    async getProductsBreakdown(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);
            if (params.categoryId) queryParams.append('categoryId', params.categoryId);

            const response = await axios.get(`${BASE_URL}/products?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải chi tiết sản phẩm!' };
        }
    },

    /**
     * Get profit analysis
     */
    async getProfitAnalysis(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);

            const response = await axios.get(`${BASE_URL}/profit-analysis?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải phân tích lợi nhuận!' };
        }
    },

    /**
     * Get cancelled/returned orders
     */
    async getCancelledOrders(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);

            const response = await axios.get(`${BASE_URL}/cancelled-orders?${queryParams.toString()}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Không thể tải đơn hàng đã hủy!' };
        }
    },

    /**
     * Export revenue data
     */
    async exportData(params) {
        try {
            const queryParams = new URLSearchParams();
            if (params.startDate) queryParams.append('startDate', params.startDate);
            if (params.endDate) queryParams.append('endDate', params.endDate);
            if (params.status) queryParams.append('status', params.status);
            if (params.format) queryParams.append('format', params.format);

            const response = await axios.get(`${BASE_URL}/export?${queryParams.toString()}`, {
                responseType: 'blob'
            });

            // Trigger download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `doanhthu_${Date.now()}.${params.format === 'CSV' ? 'csv' : 'xlsx'}`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            return { success: true };
        } catch (error) {
            throw error.response?.data || { message: 'Không thể xuất dữ liệu!' };
        }
    }
};
