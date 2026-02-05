import axios from './axios';

const CART_API = '/cart';

export const getCart = () => axios.get(CART_API);

export const addToCart = (productId, variantId, quantity) =>
    axios.post(CART_API, { productId, variantId, quantity });

export const updateQuantity = (cartItemId, quantity) =>
    axios.put(`${CART_API}/${cartItemId}/quantity`, { quantity });

export const updateVariant = (cartItemId, variantId) =>
    axios.put(`${CART_API}/${cartItemId}/variant`, { variantId });

export const removeFromCart = (cartItemId) =>
    axios.delete(`${CART_API}/${cartItemId}`);

export const clearCart = () =>
    axios.delete(`${CART_API}/clear`);

export default {
    getCart,
    addToCart,
    updateQuantity,
    updateVariant,
    removeFromCart,
    clearCart
};
