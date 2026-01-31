import { reactive, computed } from 'vue';
import router from '../router/index';
import Swal from 'sweetalert2';
import { authService } from '../../services/authService';

// Get wishlist key for current user
const getWishlistKey = () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user ? `wishlist_user_${user.id}` : 'wishlist_guest';
};

// Load wishlist from localStorage for specific user
const loadWishlistFromStorage = () => {
    try {
        const key = getWishlistKey();
        const savedWishlist = localStorage.getItem(key);
        return savedWishlist ? JSON.parse(savedWishlist) : [];
    } catch (error) {
        console.error('Error loading wishlist from localStorage:', error);
        return [];
    }
};

// Save wishlist to localStorage for specific user
const saveWishlistToStorage = (wishlist) => {
    try {
        const key = getWishlistKey();
        localStorage.setItem(key, JSON.stringify(wishlist));
    } catch (error) {
        console.error('Error saving wishlist to localStorage:', error);
    }
};

// Load user from localStorage on app start
const loadUserFromStorage = () => {
    try {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        console.error('Error loading user from localStorage:', error);
        return null;
    }
};

const state = reactive({
    cart: [],
    wishlist: loadWishlistFromStorage(),
    user: loadUserFromStorage() // Auto-load user on app start
});

const checkAuth = () => {
    if (!state.user) {
        Swal.fire({
            title: 'Chưa đăng nhập!',
            text: 'Bạn cần đăng nhập để thực hiện hành động này.',
            icon: 'warning',
            confirmButtonColor: '#8B4513',
            confirmButtonText: 'Đăng nhập ngay'
        }).then((result) => {
            if (result.isConfirmed) {
                router.push('/login');
            }
        });
        return false;
    }
    return true;
};

const addToCart = (product, quantity = 1, size = null, color = null) => {
    if (!checkAuth()) return false;

    const existingItem = state.cart.find(item =>
        item.id === product.id &&
        item.selectedSize === size &&
        item.selectedColor === color
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        state.cart.push({
            ...product,
            quantity,
            selectedSize: size,
            selectedColor: color
        });
    }
    console.log('Cart updated:', state.cart);
    return true;
};

const removeFromCart = (productId) => {
    const index = state.cart.findIndex(item => item.id === productId);
    if (index > -1) {
        state.cart.splice(index, 1);
    }
};

const addToWishlist = (product) => {
    if (!checkAuth()) return false;

    if (!state.wishlist.some(item => item.id === product.id)) {
        state.wishlist.push(product);
        saveWishlistToStorage(state.wishlist);
        console.log('Added to wishlist:', product);
    }
    return true;
};

const removeFromWishlist = (productId) => {
    const index = state.wishlist.findIndex(item => item.id === productId);
    if (index > -1) {
        state.wishlist.splice(index, 1);
        saveWishlistToStorage(state.wishlist);
    }
};

const setUser = (userData) => {
    state.user = userData;
    // Load wishlist for this user when they log in
    state.wishlist = loadWishlistFromStorage();
};

const logout = async () => {
    try {
        await authService.logout();
    } finally {
        state.user = null;
        state.cart = [];
        state.wishlist = [];
        localStorage.removeItem('user');
        // Keep wishlist in localStorage for when user logs back in
        router.push('/login');
    }
};

const useStore = () => {
    return {
        cart: computed(() => state.cart),
        wishlist: computed(() => state.wishlist),
        user: computed(() => state.user),
        addToCart,
        removeFromCart,
        addToWishlist,
        removeFromWishlist,
        setUser,
        logout
    };
};

export default useStore;
