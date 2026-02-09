import api from './axios';

/**
 * Supplier Service - API calls for supplier management
 */

export const supplierService = {
    // Get all suppliers
    getAllSuppliers() {
        return api.get('/admin/suppliers');
    },

    // Get active suppliers only
    getActiveSuppliers() {
        return api.get('/admin/suppliers/active');
    },

    // Get supplier by ID
    getSupplierById(id) {
        return api.get(`/admin/suppliers/${id}`);
    },

    // Search suppliers
    searchSuppliers(keyword) {
        return api.get('/admin/suppliers/search', { params: { keyword } });
    },

    // Create supplier
    createSupplier(data) {
        return api.post('/admin/suppliers', data);
    },

    // Update supplier
    updateSupplier(id, data) {
        return api.put(`/admin/suppliers/${id}`, data);
    },

    // Delete supplier
    deleteSupplier(id) {
        return api.delete(`/admin/suppliers/${id}`);
    }
};

export default supplierService;
