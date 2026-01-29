import { reactive, computed } from 'vue';
import router from '../router/index';
import Swal from 'sweetalert2';
import { authService } from '../../services/authService';

// Get wishlist key for current user
const getWishlistKey = () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user ? `wishlist_user_${user.id}` : 'wishlist_guest';
};

<<<<<<< HEAD
// Get cart key for current user
const getCartKey = () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user ? `cart_user_${user.id}` : 'cart_guest';
};

// Load cart from localStorage for specific user
const loadCartFromStorage = () => {
    try {
        const key = getCartKey();
        const savedCart = localStorage.getItem(key);
        return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        return [];
    }
};

// Save cart to localStorage for specific user
const saveCartToStorage = (cart) => {
    try {
        const key = getCartKey();
        localStorage.setItem(key, JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving cart to localStorage:', error);
    }
};

=======
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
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

const state = reactive({
<<<<<<< HEAD
    cart: loadCartFromStorage(),
    wishlist: loadWishlistFromStorage(),
    user: JSON.parse(localStorage.getItem('user') || 'null')
=======
    cart: [],
    wishlist: loadWishlistFromStorage(),
    user: null
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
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
    saveCartToStorage(state.cart);
    console.log('Cart updated:', state.cart);
    return true;
};

const removeFromCart = (productId) => {
    const index = state.cart.findIndex(item => item.id === productId);
    if (index > -1) {
        state.cart.splice(index, 1);
        saveCartToStorage(state.cart);
    }
};

const updateCartQuantity = (productId, quantity, size = null, color = null) => {
    const item = state.cart.find(item =>
        item.id === productId &&
        item.selectedSize === size &&
        item.selectedColor === color
    );
    if (item) {
        item.quantity = quantity;
        saveCartToStorage(state.cart);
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
<<<<<<< HEAD
    // Load cart and wishlist for this user when they log in
    state.cart = loadCartFromStorage();
=======
    // Load wishlist for this user when they log in
>>>>>>> e45b41f62522567dd962582b8e70b9b09f00ac90
    state.wishlist = loadWishlistFromStorage();
};

const logout = async () => {
    try {
        await authService.logout();
    } finally {
        // Save current cart before logging out if needed, 
        // but typically logout clears the current active state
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
        updateCartQuantity,
        addToWishlist,
        removeFromWishlist,
        setUser,
        logout
    };
};

export default useStore;
