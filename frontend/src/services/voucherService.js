import api from './axios';

/**
 * Voucher Service
 * Handles all voucher-related API calls for Admin
 */

export const getAllVouchers = async (params = {}) => {
    try {
        const response = await api.get('/admin/vouchers', { params });
        return response.data;
    } catch (error) {
        console.error('Error fetching vouchers:', error);
        throw error;
    }
};

export const getVoucherById = async (id) => {
    try {
        const response = await api.get(`/admin/vouchers/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching voucher detail:', error);
        throw error;
    }
};

export const createVoucher = async (data) => {
    try {
        const response = await api.post('/admin/vouchers', data);
        return response.data;
    } catch (error) {
        console.error('Error creating voucher:', error);
        throw error;
    }
};

export const updateVoucher = async (id, data) => {
    try {
        const response = await api.put(`/admin/vouchers/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error updating voucher:', error);
        throw error;
    }
};

export const deleteVoucher = async (id) => {
    try {
        const response = await api.delete(`/admin/vouchers/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting voucher:', error);
        throw error;
    }
};

export const toggleVoucherStatus = async (id) => {
    try {
        const response = await api.patch(`/admin/vouchers/${id}/toggle`);
        return response.data;
    } catch (error) {
        console.error('Error toggling voucher status:', error);
        throw error;
    }
};

export const getVoucherUsage = async (id) => {
    try {
        const response = await api.get(`/admin/vouchers/${id}/usage`);
        return response.data;
    } catch (error) {
        console.error('Error fetching voucher usage:', error);
        throw error;
    }
};

export const applyVoucher = async (code, amount) => {
    try {
        const response = await api.post('/vouchers/apply', { code, amount });
        return response.data;
    } catch (error) {
        console.error('Error applying voucher:', error);
        throw error;
    }
};

export default {
    getAllVouchers,
    getVoucherById,
    createVoucher,
    updateVoucher,
    deleteVoucher,
    toggleVoucherStatus,
    getVoucherUsage,
    applyVoucher
};
