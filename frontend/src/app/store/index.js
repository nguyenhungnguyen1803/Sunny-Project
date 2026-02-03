import { ref, computed, readonly } from 'vue';
import router from '../router/index';
import Swal from 'sweetalert2';
import { authService } from '../../services/authService';
import cartService from '../../services/cartService';

// State as refs to ensure better reactivity and simpler replacement
const _cart = ref([]);
const _user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

// Get wishlist key for current user
const getWishlistKey = () => {
    return _user.value ? `wishlist_user_${_user.value.id}` : 'wishlist_guest';
};

// Load wishlist from localStorage
const loadWishlistFromStorage = () => {
    try {
        const key = getWishlistKey();
        const savedWishlist = localStorage.getItem(key);
        return savedWishlist ? JSON.parse(savedWishlist) : [];
    } catch (error) {
        console.error('Error loading wishlist:', error);
        return [];
    }
};

const _wishlist = ref(loadWishlistFromStorage());

// Save wishlist to localStorage
const saveWishlistToStorage = (wishlist) => {
    try {
        const key = getWishlistKey();
        localStorage.setItem(key, JSON.stringify(wishlist));
    } catch (error) {
        console.error('Error saving wishlist:', error);
    }
};

// Computed properties (singletons)
const cart = computed(() => _cart.value);
const wishlist = computed(() => _wishlist.value);
const user = computed(() => _user.value);
const cartCount = computed(() => _cart.value.reduce((sum, item) => sum + item.quantity, 0));
const wishlistCount = computed(() => _wishlist.value.length);

const loadCart = async () => {
    if (!_user.value) {
        _cart.value = [];
        return;
    }
    try {
        const response = await cartService.getCart();
        if (response.data.success) {
            _cart.value = response.data.cart || [];
        }
    } catch (error) {
        console.error('Error loading cart:', error);
    }
};

const checkAuth = () => {
    if (!_user.value) {
        Swal.fire({
            title: 'Chưa đăng nhập!',
            text: 'Bạn cần đăng nhập để thực hiện hành động này.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d4af37',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Đăng nhập ngay',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                router.push('/login');
            }
        });
        return false;
    }
    return true;
};

const addToCart = async (product, quantity = 1, size = null, color = null) => {
    if (!checkAuth()) return false;

    try {
        if ((product.hasVariants || (product.variants && product.variants.length > 0)) && (!size || !color)) {
            Swal.fire({
                title: 'Thiếu thông tin!',
                text: 'Vui lòng chọn màu sắc và kích thước.',
                icon: 'info',
                confirmButtonColor: '#d4af37'
            });
            return false;
        }

        const variantId = product.variants?.find(v => v.size === size && v.color === color)?.id || product.variant?.id;

        const response = await cartService.addToCart(product.id, variantId, quantity);
        if (response.data.success) {
            await loadCart();
            return true;
        }
    } catch (error) {
        Swal.fire({
            title: 'Lỗi!',
            text: error.response?.data?.message || 'Không thể thêm vào giỏ hàng.',
            icon: 'error',
            confirmButtonColor: '#d4af37'
        });
        return false;
    }
    return false;
};

const removeFromCart = async (cartItemId) => {
    try {
        const response = await cartService.removeFromCart(cartItemId);
        if (response.data.success) {
            await loadCart();
            return true;
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
    }
    return false;
};

const updateQuantity = async (cartItemId, quantity) => {
    try {
        const response = await cartService.updateQuantity(cartItemId, quantity);
        if (response.data.success) {
            await loadCart();
            return true;
        }
    } catch (error) {
        Swal.fire({
            title: 'Hết hàng!',
            text: error.response?.data?.message || 'Không thể cập nhật số lượng.',
            icon: 'warning',
            confirmButtonColor: '#d4af37'
        });
        return false;
    }
    return false;
};

const updateVariant = async (cartItemId, variantId) => {
    try {
        const response = await cartService.updateVariant(cartItemId, variantId);
        if (response.data.success) {
            await loadCart();
            return true;
        }
    } catch (error) {
        Swal.fire({
            title: 'Lỗi!',
            text: error.response?.data?.message || 'Không thể cập nhật phân loại.',
            icon: 'error',
            confirmButtonColor: '#d4af37'
        });
        return false;
    }
    return false;
};

const clearCart = async () => {
    try {
        const response = await cartService.clearCart();
        if (response.data.success) {
            _cart.value = [];
            return true;
        }
    } catch (error) {
        console.error('Error clearing cart:', error);
    }
    return false;
};

const addToWishlist = (product) => {
    if (!checkAuth()) return false;

    if (!_wishlist.value.some(item => item.id === product.id)) {
        _wishlist.value.push(product);
        saveWishlistToStorage(_wishlist.value);
    }
    return true;
};

const removeFromWishlist = (productId) => {
    const index = _wishlist.value.findIndex(item => item.id === productId);
    if (index > -1) {
        _wishlist.value.splice(index, 1);
        saveWishlistToStorage(_wishlist.value);
    }
};

const setUser = (userData) => {
    _user.value = userData;
    _wishlist.value = loadWishlistFromStorage();
    if (userData) {
        loadCart();
    } else {
        _cart.value = [];
    }
};

const logout = async () => {
    try {
        await authService.logout();
    } finally {
        _user.value = null;
        _cart.value = [];
        _wishlist.value = [];
        localStorage.removeItem('user');
        router.push('/login');
    }
};

// Initial load
if (_user.value) {
    loadCart();
}

const useStore = () => {
    return {
        cart,
        wishlist,
        user,
        cartCount,
        wishlistCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateVariant,
        loadCart,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        setUser,
        logout
    };
};

export default useStore;

