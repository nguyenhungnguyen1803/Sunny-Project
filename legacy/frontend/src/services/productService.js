import api from './axios';

/**
 * Product Service
 * Handles all product-related API calls
 */

/**
 * Get all products with optional filters
 * @param {Object} params - Query parameters for filtering
 * @param {Array<number>} params.categoryIds - Category IDs to filter by
 * @param {number} params.minPrice - Minimum price filter
 * @param {number} params.maxPrice - Maximum price filter
 * @param {string} params.sortBy - Sort order (e.g., 'price-asc', 'price-desc')
 * @param {string} params.search - Search keyword
 * @returns {Promise} Product list
 */
export const getAllProducts = async (params = {}) => {
    try {
        const response = await api.get('/products', { params });
        return response.data;
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};

/**
 * Get product details by slug
 * @param {string} slug - Product slug
 * @returns {Promise} Product detail data
 */
export const getProductBySlug = async (slug) => {
    try {
        const response = await api.get(`/products/${slug}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching product detail:', error);
        throw error;
    }
};

export const getProductById = async (id) => {
    try {
        const response = await api.get(`/products/get-by-id/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching product detail by ID:', error);
        throw error;
    }
};

export const getRelatedProducts = async (id, categoryIds, limit = 4) => {
    try {
        const response = await api.get(`/products/${id}/related`, {
            params: {
                categoryIds: categoryIds.join(','),
                limit
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching related products:', error);
        throw error;
    }
};

export default {
    getAllProducts,
    getProductBySlug,
    getProductById,
    getRelatedProducts
};
