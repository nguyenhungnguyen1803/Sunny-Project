import { reactive, computed } from 'vue';
import router from '../router/index';
import Swal from 'sweetalert2';
import { authService } from '../../services/authService';

const state = reactive({
    cart: [],
    wishlist: [],
    user: null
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

    if (!state.wishlist.some(id => id === product.id)) {
        state.wishlist.push(product.id);
        console.log('Added to wishlist:', product.id);
    }
    return true;
};

const removeFromWishlist = (productId) => {
    const index = state.wishlist.indexOf(productId);
    if (index > -1) {
        state.wishlist.splice(index, 1);
    }
};

const setUser = (userData) => {
    state.user = userData;
};

const logout = async () => {
    try {
        await authService.logout();
    } finally {
        state.user = null;
        state.cart = [];
        state.wishlist = [];
        localStorage.removeItem('user');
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
