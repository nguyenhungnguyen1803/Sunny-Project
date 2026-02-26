import api from './axios';

/**
 * System Config Service
 * Handles all system configuration API calls for Admin
 */

/**
 * Get all system configs grouped by category
 * Returns: { store: { key: val }, shipping: { key: val }, ... }
 */
export const getAllConfigs = async () => {
    const response = await api.get('/admin/system-config');
    return response.data;
};

/**
 * Get configs for a specific group
 */
export const getGroupConfigs = async (group) => {
    const response = await api.get(`/admin/system-config/${group}`);
    return response.data;
};

/**
 * Save all configs at once
 * @param {Object} allConfigs - nested object { store: {...}, shipping: {...} }
 */
export const saveAllConfigs = async (allConfigs) => {
    const response = await api.put('/admin/system-config', allConfigs);
    return response.data;
};

/**
 * Save configs for a specific group
 */
export const saveGroupConfigs = async (group, keyValues) => {
    const response = await api.put(`/admin/system-config/${group}`, keyValues);
    return response.data;
};

export default {
    getAllConfigs,
    getGroupConfigs,
    saveAllConfigs,
    saveGroupConfigs,
};
