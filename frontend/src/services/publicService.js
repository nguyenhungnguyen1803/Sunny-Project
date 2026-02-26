import api from './axios';

/**
 * Public Service
 * Handles all public API calls that don't require authentication
 */

/**
 * Get public system configurations
 * Returns: { store: {...}, shipping: {...}, seo: {...}, maintenance: {...} }
 */
export const getPublicSystemConfig = async () => {
    try {
        const response = await api.get('/public/system-config');
        return response.data;
    } catch (error) {
        console.error('Error fetching public system config:', error);
        throw error;
    }
};

export default {
    getPublicSystemConfig,
};
