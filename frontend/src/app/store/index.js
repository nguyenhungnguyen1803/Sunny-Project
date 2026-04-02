import { ref, computed, readonly } from 'vue';
import router from '../router/index';
import Swal from 'sweetalert2';
import { authService } from '../../services/authService';
import cartService from '../../services/cartService';
import publicService from '../../services/publicService';

// State as refs to ensure better reactivity and simpler replacement
const _cart = ref([]);
const _user = ref(JSON.parse(localStorage.getItem('user') || 'null'));
const _systemConfig = ref(null);

// Default config values (fallback)
const defaultConfig = {
    store: {
        name: 'Sunny Store',
        slogan: 'Chất lượng tạo nên sự khác biệt',
        email: 'contact@sunny.vn',
        phone: '0900 000 000',
        address: '',
        website: 'https://sunny.vn',
        currency: 'VND',
        openTime: '08:00',
        closeTime: '22:00',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        onlineOnly: true
    },
    shipping: {
        defaultFee: 30000,
        freeThreshold: 500000,
        estimatedDays: 3,
        maxWeight: 30,
        freeShippingEnabled: true,
        codEnabled: true,
        bankingEnabled: true,
        bankId: 'MB',
        bankAccountNo: '0368913982',
        bankAccountName: 'NGUYEN HUNG NGUYEN',
        returnDays: 7,
        returnPolicy: ''
    },
    seo: {
        metaTitle: 'Sunny Store - Mua sắm thông minh',
        metaDescription: 'Sunny Store cung cấp các sản phẩm chất lượng cao với giá cả hợp lý.',
        keywords: ['sunny store', 'mua sắm', 'thời trang'],
        googleAnalyticsId: '',
        facebookPixelId: '',
        robotsIndexing: true,
        autoSitemap: true
    },
    notifications: {
        fromEmail: 'noreply@sunny.vn',
        fromName: 'Sunny Store',
        adminEmail: 'admin@sunny.vn',
        orderConfirmEmail: true,
        orderStatusEmail: true,
        newReviewNotif: true,
        newOrderNotif: true,
        lowStockAlert: true,
        lowStockThreshold: 5
    },
    maintenance: {
        enabled: false,
        message: 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.',
        endTime: null
    }
};

// Helper to parse typed config
const parseTypedConfig = (data) => {
    if (!data) return null;
    const result = { ...data };

    // Define rules for parsing specific groups/keys
    const typeRules = {
        'shipping': {
            'defaultFee': 'number',
            'freeThreshold': 'number',
            'estimatedDays': 'number',
            'maxWeight': 'number',
            'freeShippingEnabled': 'boolean',
            'codEnabled': 'boolean',
            'bankingEnabled': 'boolean',
            'bankId': 'string',
            'bankAccountNo': 'string',
            'bankAccountName': 'string',
            'returnDays': 'number'
        },
        'seo': {
            'keywords': 'array',
            'robotsIndexing': 'boolean',
            'autoSitemap': 'boolean'
        },
        'notifications': {
            'orderConfirmEmail': 'boolean',
            'orderStatusEmail': 'boolean',
            'newReviewNotif': 'boolean',
            'newOrderNotif': 'boolean',
            'lowStockAlert': 'boolean',
            'lowStockThreshold': 'number'
        },
        'maintenance': {
            'enabled': 'boolean'
        },
        'store': {
            'workingDays': 'array',
            'onlineOnly': 'boolean'
        }
    };

    for (const [group, rules] of Object.entries(typeRules)) {
        if (result[group]) {
            for (const [key, type] of Object.entries(rules)) {
                const val = result[group][key];
                if (val !== undefined) {
                    if (type === 'boolean') {
                        result[group][key] = val === 'true';
                    } else if (type === 'number') {
                        result[group][key] = val !== '' ? Number(val) : 0;
                    } else if (type === 'array') {
                        try {
                            result[group][key] = val ? JSON.parse(val) : [];
                        } catch (e) {
                            result[group][key] = [];
                        }
                    }
                }
            }
        }
    }
    return result;
};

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
const systemConfig = computed(() => {
    if (!_systemConfig.value) return defaultConfig;

    // Deep merge defaultConfig with loaded _systemConfig.value
    // to ensure all groups/keys have at least default values
    const merged = JSON.parse(JSON.stringify(defaultConfig));
    for (const group in _systemConfig.value) {
        if (!merged[group]) {
            merged[group] = _systemConfig.value[group];
        } else {
            Object.assign(merged[group], _systemConfig.value[group]);
        }
    }
    return merged;
});
const cartCount = computed(() => _cart.value.reduce((sum, item) => sum + item.quantity, 0));
const wishlistCount = computed(() => _wishlist.value.length);

const loadSystemConfig = async () => {
    try {
        const data = await publicService.getPublicSystemConfig();
        _systemConfig.value = parseTypedConfig(data);
    } catch (error) {
        console.error('Failed to load system config:', error);
        _systemConfig.value = defaultConfig;
    }
};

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

const checkAuth = (actionContext = null) => {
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
                localStorage.setItem('redirectAfterLogin', router.currentRoute.value.fullPath);
                if (actionContext) {
                    localStorage.setItem('pendingAction', JSON.stringify(actionContext));
                }
                router.push('/login');
            }
        });
        return false;
    }
    return true;
};

const addToCart = async (product, quantity = 1, size = null, color = null) => {
    if (!checkAuth({ type: 'cart', product, quantity, size, color })) return false;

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
    if (!checkAuth({ type: 'wishlist', product })) return false;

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
loadSystemConfig();
if (_user.value) {
    loadCart();

    const pendingJson = localStorage.getItem('pendingAction');
    if (pendingJson) {
        try {
            const action = JSON.parse(pendingJson);
            localStorage.removeItem('pendingAction');
            
            setTimeout(async () => {
                if (action.type === 'cart') {
                    const success = await addToCart(action.product, action.quantity, action.size, action.color);
                    if (success) {
                        Swal.fire({
                            toast: true,
                            position: 'top-end',
                            icon: 'success',
                            title: 'Đã thêm vào giỏ hàng',
                            showConfirmButton: false,
                            timer: 3000,
                            timerProgressBar: true
                        });
                    }
                } else if (action.type === 'wishlist') {
                    const success = addToWishlist(action.product);
                    if (success) {
                        Swal.fire({
                            toast: true,
                            position: 'top-end',
                            icon: 'success',
                            title: 'Đã thêm vào danh sách yêu thích',
                            showConfirmButton: false,
                            timer: 3000,
                            timerProgressBar: true
                        });
                    }
                }
            }, 500);
        } catch (e) {
            console.error('Failed to parse pending action', e);
        }
    }
}

const useStore = () => {
    return {
        cart,
        wishlist,
        user,
        systemConfig,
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
        logout,
        loadSystemConfig
    };
};

export default useStore;
