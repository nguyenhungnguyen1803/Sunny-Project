import api from './axios';

/**
 * Purchase Order Service - API calls for purchase order management
 */

export const purchaseOrderService = {
    // Get purchase orders with optional filters
    getAllPurchaseOrders(params = {}) {
        return api.get('/admin/purchase-orders', { params });
    },

    // Get purchase order by ID
    getPurchaseOrderById(id) {
        return api.get(`/admin/purchase-orders/${id}`);
    },

    // Get purchase orders by status
    getPurchaseOrdersByStatus(status) {
        return api.get(`/admin/purchase-orders/status/${status}`);
    },

    // Create purchase order
    createPurchaseOrder(data, userId = null) {
        return api.post('/admin/purchase-orders', data, {
            params: userId ? { userId } : {}
        });
    },

    // Confirm purchase order (updates stock)
    confirmPurchaseOrder(id) {
        return api.post(`/admin/purchase-orders/${id}/confirm`);
    },

    // Cancel purchase order
    cancelPurchaseOrder(id) {
        return api.post(`/admin/purchase-orders/${id}/cancel`);
    },

    // Mark as inspecting (goods received)
    receivePurchaseOrder(id) {
        return api.post(`/admin/purchase-orders/${id}/receive`);
    },

    // Get printable HTML
    getPrintableHTML(id) {
        return api.get(`/admin/purchase-orders/${id}/print`);
    }
};

export default purchaseOrderService;
