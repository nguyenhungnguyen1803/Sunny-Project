<template>
  <div class="cart-lux-page pb-5">
    <!-- Luxury Header aligned with Wishlist -->
    <section class="cart-hero py-5 mb-4">
      <div class="container py-4">
        <div class="row align-items-center">
          <div class="col-md-7">
            <span class="text-uppercase ls-widest fw-bold text-accent mb-2 d-block small">GIỎ HÀNG CỦA BẠN</span>
            <h1 class="display-4 fw-800 text-main mb-1 text-uppercase">Giỏ Hàng</h1>
            <p class="text-muted lead-lux mb-0">Nâng tầm phong cách cùng Sunny Collection</p>
          </div>
          <div class="col-md-5 text-md-end mt-4 mt-md-0">
            <div class="stats-badge-lux glass-effect">
              <span class="fw-800 text-main h4 mb-0 me-2">{{ cart.length }}</span>
              <span class="text-uppercase ls-wide smaller text-muted">SẢN PHẨM</span>
            </div>
          </div>
        </div>
        <div class="divider-gold mt-4"></div>
      </div>
    </section>

    <div class="container pb-5">
      <div v-if="loading" class="text-center py-5">
        <div class="luxury-loader mx-auto"></div>
        <p class="mt-4 text-secondary ls-widest animate-pulse">ĐANG TẢI GIỎ HÀNG...</p>
      </div>

      <!-- Empty State matching Wishlist -->
      <div v-else-if="!cart || cart.length === 0" class="empty-cart-lux text-center py-5 glass-card rounded-5">
        <div class="empty-icon-lux mb-4">
          <i class="bi bi-bag-x"></i>
        </div>
        <h2 class="fw-800 text-main mb-3">Giỏ hàng đang trống</h2>
        <p class="text-muted mb-5 max-w-400 mx-auto">Hãy khám phá những bộ sưu tập tuyệt tác của chúng tôi để tìm thấy phong cách riêng cho bạn.</p>
        <router-link to="/products" class="btn-luxury-gold px-5 py-3 text-decoration-none d-inline-block">
          KHÁM PHÁ NGAY
        </router-link>
      </div>

      <div v-else class="row g-4">
        <!-- Main Cart Items -->
        <div class="col-lg-8">
          <div class="cart-actions-top d-flex justify-content-between align-items-center mb-4 px-3">
            <div class="form-check custom-checkbox">
              <input 
                class="form-check-input" 
                type="checkbox" 
                id="selectAll" 
                :checked="isAllSelected"
                @change="toggleSelectAll"
              >
              <label class="form-check-label ms-2 text-dark fw-bold small ls-wide" for="selectAll">
                CHỌN TẤT CẢ ({{ cart.length }})
              </label>
            </div>
            <button @click="handleClearCart" class="btn-clear btn btn-link text-danger text-decoration-none small fw-bold ls-wide">
              XÓA TẤT CẢ
            </button>
          </div>

          <div class="cart-items-list d-flex flex-column gap-3">
            <div 
              v-for="item in cart" 
              :key="item.id" 
              class="cart-item-card glass-card rounded-4 p-3 p-md-4 transition-all"
              :class="{ 'selected': selectedIds.includes(item.id) }"
            >
              <div class="row align-items-center g-3">
                <!-- Checkbox & Image -->
                <div class="col-auto">
                  <div class="form-check custom-checkbox">
                    <input 
                      class="form-check-input" 
                      type="checkbox" 
                      :id="`item-${item.id}`"
                      :value="item.id"
                      v-model="selectedIds"
                    >
                  </div>
                </div>
                
                <div class="col-auto">
                  <div class="item-img-wrapper rounded-3 overflow-hidden shadow-sm border-gold-soft">
                    <img :src="item.imageUrl || 'https://via.placeholder.com/150'" :alt="item.name" class="item-img">
                  </div>
                </div>

                <!-- Product Detail -->
                <div class="col">
                  <div class="item-info">
                    <h3 class="item-name h6 fw-bold mb-1 text-truncate">{{ item.name }}</h3>
                    <div class="item-variants d-flex gap-2 flex-wrap mb-2">
                      <span v-if="item.size" class="badge-variant">Size: {{ item.size }}</span>
                      <span v-if="item.color" class="badge-variant">Màu: {{ item.color }}</span>
                      <button @click="handleEditVariant(item)" class="btn-edit-variant" title="Đổi size/màu">
                        <i class="bi bi-pencil-square"></i>
                      </button>
                    </div>
                    <div class="item-price">
                        <span v-if="item.salePrice" class="price-current fw-bold text-dark">{{ formatPrice(item.salePrice) }}</span>
                        <span v-else class="price-current fw-bold text-dark">{{ formatPrice(item.price) }}</span>
                        <span v-if="item.salePrice" class="price-old text-muted ms-2 small text-decoration-line-through">{{ formatPrice(item.price) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Quantity & Actions -->
                <div class="col-12 col-md-auto">
                  <div class="d-flex align-items-center justify-content-between gap-4">
                    <div class="luxury-qty-control">
                      <button @click="handleUpdateQuantity(item, item.quantity - 1)" :disabled="item.quantity <= 1" class="qty-btn btn-minus">
                        <i class="bi bi-dash"></i>
                      </button>
                      <input type="number" :value="item.quantity" readonly class="qty-input">
                      <button @click="handleUpdateQuantity(item, item.quantity + 1)" class="qty-btn btn-plus">
                        <i class="bi bi-plus"></i>
                      </button>
                    </div>
                    <button @click="handleRemoveItem(item.id)" class="btn-remove-lux transition-all">
                      <i class="bi bi-trash3 h5 mb-0"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar Summary -->
        <div class="col-lg-4">
          <div class="sticky-top" style="top: 100px;">
            <div class="glass-card rounded-4 p-4 shadow-sm mb-4 border-gold-top">
              <h3 class="h5 fw-800 mb-4 border-bottom pb-3 luxury-text-gold ls-wide text-uppercase">Tóm tắt đơn hàng</h3>
              <div class="summary-details d-flex flex-column gap-3 mb-4">
                <div class="d-flex justify-content-between">
                  <span class="text-secondary small">Tạm tính ({{ selectedItems.length }} sản phẩm)</span>
                  <span class="fw-bold text-dark">{{ formatPrice(selectedTotal) }}</span>
                </div>
                <div v-if="discountAmount > 0" class="d-flex justify-content-between">
                  <span class="text-secondary small">Giảm giá</span>
                  <span class="fw-bold text-success">-{{ formatPrice(discountAmount) }}</span>
                </div>
              </div>
              <div class="total-row d-flex justify-content-between align-items-center border-top pt-4 mb-4">
                <span class="h6 fw-800 mb-0">TỔNG CỘNG</span>
                <span class="h4 fw-800 text-gold mb-0">{{ formatPrice(finalTotal) }}</span>
              </div>
              <button 
                @click="handleCheckout" 
                class="btn-luxury-gold w-100 py-3 rounded-4 fw-bold text-uppercase ls-widest mb-3"
                :disabled="selectedIds.length === 0"
              >
                MUA NGAY ({{ selectedIds.length }})
              </button>
              <div class="text-center">
                <p class="small text-muted mb-0"><i class="bi bi-shield-check text-success me-1"></i> Thanh toán an toàn và bảo mật</p>
              </div>
            </div>

            <div class="glass-card rounded-4 p-4 shadow-sm">
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="d-flex align-items-center gap-2">
                        <i class="bi bi-ticket-perforated text-gold"></i>
                        <span class="fw-bold small ls-wide">MÃ GIẢM GIÁ</span>
                    </div>
                    <button v-if="appliedVoucher" @click="removeVoucher" class="btn btn-sm text-danger p-0 border-0 small fw-bold">Xóa</button>
                </div>
                
                <div v-if="!appliedVoucher" class="input-group">
                    <input 
                      v-model="voucherCode" 
                      type="text" 
                      class="form-control glass-input rounded-start" 
                      placeholder="Nhập mã ưu đãi..."
                      @keyup.enter="applyVoucher"
                    >
                    <button 
                      @click="applyVoucher" 
                      class="btn btn-luxury-gold rounded-end py-1 px-3 fw-bold small"
                      :disabled="isApplyingVoucher"
                    >
                      <span v-if="isApplyingVoucher" class="spinner-border spinner-border-sm"></span>
                      <span v-else>ÁP DỤNG</span>
                    </button>
                </div>
                
                <div v-else class="applied-voucher-info p-3 rounded-3 bg-success-soft border border-success-subtle">
                    <div class="d-flex align-items-center gap-2 text-success">
                        <i class="bi bi-check-circle-fill"></i>
                        <span class="fw-bold small">Đã áp dụng: {{ appliedVoucher }}</span>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Mobile Summary -->
    <Teleport to="body">
        <transition name="slide-up">
            <div v-if="selectedIds.length > 0" class="floating-summary-bar d-lg-none glass-effect fixed-bottom p-3 shadow-lg border-top">
                <div class="container d-flex justify-content-between align-items-center">
                    <div class="summary-info">
                        <div class="text-muted smaller">Đã chọn {{ selectedIds.length }} sản phẩm</div>
                        <div class="d-flex align-items-center gap-2">
                           <div class="h5 fw-800 mb-0 text-gold">{{ formatPrice(finalTotal) }}</div>
                           <div v-if="discountAmount > 0" class="smaller text-success fw-bold">(-{{ formatPrice(discountAmount) }})</div>
                        </div>
                    </div>
                    <button @click="handleCheckout" class="btn-luxury-gold px-4 py-2 rounded-pill fw-bold small">MUA NGAY</button>
                </div>
            </div>
        </transition>
    </Teleport>

    <!-- Quick Add Drawer (Adapted for Editing) -->
    <Teleport to="body">
      <div v-if="showQuickAdd" class="quick-add-overlay" @click="closeQuickAdd">
        <transition name="drawer-slide">
          <div v-if="showQuickAdd" class="quick-add-drawer glass-effect shadow-lg" @click.stop>
            <div class="drawer-header">
              <h5 class="drawer-title">CẬP NHẬT PHÂN LOẠI</h5>
              <button @click="closeQuickAdd" class="btn-close-drawer">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            
            <div class="drawer-body p-4">
              <div v-if="editingItem" class="d-flex gap-3 mb-4">
                <div class="drawer-img-wrapper rounded-3 shadow-sm">
                  <img :src="editingItem.imageUrl || 'https://via.placeholder.com/150'" class="img-fluid">
                </div>
                <div class="flex-grow-1">
                  <h6 class="fw-bold mb-1">{{ editingItem.name }}</h6>
                  <div class="price-stack-drawer">
                    <span v-if="editingItemPrice" class="price-now fw-bold text-gold">{{ formatPrice(editingItemPrice) }}</span>
                  </div>
                </div>
              </div>

              <!-- Variants selection -->
              <div v-if="tempProduct" class="selection-area">
                <div v-if="availableColors.length > 0" class="selection-group mb-4">
                  <label class="selection-label">MÀU SẮC: <span class="selection-value">{{ selectedColor || 'Chưa chọn' }}</span></label>
                  <div class="color-options d-flex flex-wrap gap-3">
                    <div 
                      v-for="color in availableColors" 
                      :key="color"
                      @click="selectedColor = color"
                      class="color-node"
                      :class="{ 
                        'active': selectedColor === color,
                        'light-color': isLightColor(color)
                      }"
                      :style="{ backgroundColor: getColorValue(color) }"
                      :title="color"
                    >
                      <div class="ring"></div>
                    </div>
                  </div>
                </div>

                <div v-if="availableSizes.length > 0" class="selection-group mb-4">
                  <label class="selection-label">KÍCH THƯỚC: <span class="selection-value">{{ selectedSize || 'Chưa chọn' }}</span></label>
                  <div class="size-options d-flex flex-wrap gap-2">
                    <button 
                      v-for="size in availableSizes" 
                      :key="size"
                      @click="selectedSize = size"
                      class="size-node"
                      :class="{ 'active': selectedSize === size }"
                    >
                      {{ size }}
                    </button>
                  </div>
                </div>
              </div>
              
              <div v-else-if="loadingProduct" class="text-center py-5">
                <div class="spinner-border spinner-border-sm text-gold" role="status"></div>
                <p class="small text-muted mt-2 ls-wide">Đang tải phân loại...</p>
              </div>
            </div>

            <div class="drawer-footer p-3 border-top bg-white">
              <button 
                @click="saveVariantChange" 
                class="btn-submit-cart w-100 py-3 rounded-4 fw-bold text-uppercase ls-widest"
                :disabled="!isVariantChanged || !currentVariant || isSavingVariant"
              >
                <span v-if="isSavingVariant" class="spinner-border spinner-border-sm me-2"></span>
                {{ isVariantChanged ? 'XÁC NHẬN CẬP NHẬT' : 'CHƯA CÓ THAY ĐỔI' }}
              </button>
              <div v-if="currentVariant && currentVariant.stockQuantity <= 0" class="text-danger text-center small mt-2 fw-bold">
                Phân loại này hiện đã hết hàng
              </div>
            </div>
          </div>
        </transition>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import useStore from '../store/index';
import { getColorValue, isLightColor } from '../../utils/colorHelper';

const router = useRouter();
const { cart, removeFromCart, updateQuantity, updateVariant, clearCart, loadCart } = useStore();
import voucherService from '../../services/voucherService';
import { getProductBySlug, getProductById } from '../../services/productService';

const loading = ref(false);
const selectedIds = ref([]);
const unselectedIds = ref(JSON.parse(localStorage.getItem('unselected_cart_ids') || '[]'));

// Voucher State
const voucherCode = ref('');
const appliedVoucher = ref(null);
const discountAmount = ref(0);
const isApplyingVoucher = ref(false);

// Watch cart to auto-select new items and maintain persistence
watch(cart, (newCart) => {
    if (!newCart) return;
    // Auto-select all current cart items except those explicitly unselected by user
    selectedIds.value = newCart.map(item => item.id).filter(id => !unselectedIds.value.includes(id));
}, { immediate: true, deep: true });

// Watch selection changes to persist unselected state
watch(selectedIds, (newSelected) => {
    if (!cart.value) return;
    const currentCartIds = cart.value.map(item => item.id);
    // Remember which IDs the user explicitly unticked
    unselectedIds.value = currentCartIds.filter(id => !newSelected.includes(id));
    localStorage.setItem('unselected_cart_ids', JSON.stringify(unselectedIds.value));
}, { deep: true });

const selectedItems = computed(() => {
    return cart.value.filter(item => selectedIds.value.includes(item.id));
});

const selectedTotal = computed(() => {
    return selectedItems.value.reduce((total, item) => {
        const price = item.salePrice || item.price;
        return total + (price * item.quantity);
    }, 0);
});

const finalTotal = computed(() => {
    const total = selectedTotal.value - discountAmount.value;
    return Math.max(0, total);
});

const isAllSelected = computed(() => {
    return cart.value.length > 0 && selectedIds.value.length === cart.value.length;
});

const toggleSelectAll = (e) => {
    if (e.target.checked) {
        selectedIds.value = cart.value.map(item => item.id);
    } else {
        selectedIds.value = [];
    }
};

const formatPrice = (price) => {
    if (!price) return '0₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const handleUpdateQuantity = async (item, newQty) => {
    if (newQty < 1) return;
    loading.value = true;
    try {
        const success = await updateQuantity(item.id, newQty);
        if (success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã cập nhật số lượng',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            });
        }
    } finally {
        loading.value = false;
    }
};

const handleRemoveItem = async (cartItemId) => {
    const result = await Swal.fire({
        title: 'Xóa sản phẩm?',
        text: 'Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#d4af37',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy'
    });

    if (result.isConfirmed) {
        const success = await removeFromCart(cartItemId);
        if (success) {
            selectedIds.value = selectedIds.value.filter(id => id !== cartItemId);
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã xóa sản phẩm',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            });
        }
    }
};

const handleClearCart = async () => {
    const result = await Swal.fire({
        title: 'Làm trống giỏ hàng?',
        text: 'Tất cả sản phẩm sẽ bị xóa khỏi giỏ hàng.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d4af37',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Đồng ý',
        cancelButtonText: 'Hủy'
    });

    if (result.isConfirmed) {
        const success = await clearCart();
        if (success) {
            selectedIds.value = [];
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'info',
                title: 'Giỏ hàng đã được làm trống',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            });
        }
    }
};

// Variant Editing Logic (Quick Add Drawer style)
const showQuickAdd = ref(false);
const editingItem = ref(null);
const tempProduct = ref(null);
const loadingProduct = ref(false);
const isSavingVariant = ref(false);
const selectedSize = ref(null);
const selectedColor = ref(null);

const handleEditVariant = async (item) => {
    editingItem.value = item;
    selectedSize.value = item.size;
    selectedColor.value = item.color;
    showQuickAdd.value = true;
    loadingProduct.value = true;
    
    try {
        let data;
        if (item.productSlug) {
            data = await getProductBySlug(item.productSlug);
        } else if (item.productId) {
            data = await getProductById(item.productId);
        }
        tempProduct.value = data;
    } catch (err) {
        console.error('Error loading item details:', err);
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Không thể tải thông tin sản phẩm',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        closeQuickAdd();
    } finally {
        loadingProduct.value = false;
    }
};

const closeQuickAdd = () => {
    showQuickAdd.value = false;
    editingItem.value = null;
    tempProduct.value = null;
    selectedSize.value = null;
    selectedColor.value = null;
};

const availableSizes = computed(() => {
    if (!tempProduct.value?.variants) return [];
    let queryColors = tempProduct.value.variants;
    if (selectedColor.value) {
        queryColors = queryColors.filter(v => v.color === selectedColor.value);
    }
    const sizes = queryColors.map(v => v.size).filter(v => v);
    return [...new Set(sizes)];
});

const availableColors = computed(() => {
    if (!tempProduct.value?.variants) return [];
    const colors = tempProduct.value.variants.map(v => v.color).filter(v => v);
    return [...new Set(colors)];
});

const currentVariant = computed(() => {
    if (!tempProduct.value?.variants) return null;
    return tempProduct.value.variants.find(
        v => v.size === selectedSize.value && v.color === selectedColor.value
    );
});

const isVariantChanged = computed(() => {
    if (!editingItem.value) return false;
    return editingItem.value.size !== selectedSize.value || editingItem.value.color !== selectedColor.value;
});

const editingItemPrice = computed(() => {
    if (currentVariant.value) {
        return currentVariant.value.salePrice || currentVariant.value.price || tempProduct.value.salePrice || tempProduct.value.price;
    }
    return tempProduct.value?.salePrice || tempProduct.value?.price;
});

const saveVariantChange = async () => {
    if (!currentVariant.value) return;
    if (currentVariant.value.stockQuantity <= 0) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Phân loại này đã hết hàng',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        return;
    }

    isSavingVariant.value = true;
    try {
        const success = await updateVariant(editingItem.value.id, currentVariant.value.id);
        if (success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Đã cập nhật phân loại',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
            closeQuickAdd();
        }
    } finally {
        isSavingVariant.value = false;
    }
};



const handleCheckout = () => {
    if (selectedIds.value.length === 0) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'warning',
            title: 'Vui lòng chọn ít nhất một sản phẩm!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        return;
    }
    // Navigate to checkout with selected cart item IDs
    router.push({
        path: '/checkout',
        query: {
            from: 'cart',
            ids: selectedIds.value.join(','),
            voucherCode: appliedVoucher.value || undefined
        }
    });
};

const applyVoucher = async () => {
    if (!voucherCode.value.trim()) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'warning',
            title: 'Vui lòng nhập mã giảm giá!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        return;
    }

    if (selectedTotal.value <= 0) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'warning',
            title: 'Vui lòng chọn sản phẩm trước khi áp dụng mã!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        return;
    }

    isApplyingVoucher.value = true;
    try {
        const response = await voucherService.applyVoucher(voucherCode.value, selectedTotal.value);
        if (response.success) {
            appliedVoucher.value = response.code;
            discountAmount.value = response.discountAmount;
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: `Đã áp dụng mã giảm giá! Giảm ${formatPrice(discountAmount.value)}`,
                showConfirmButton: false, timer: 3000, timerProgressBar: true
            });
        }
    } catch (error) {
        Swal.fire({
            toast: true, position: 'top-end', icon: 'error',
            title: error.response?.data?.message || 'Mã giảm giá không hợp lệ!',
            showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        removeVoucher();
    } finally {
        isApplyingVoucher.value = false;
    }
};

const removeVoucher = () => {
    appliedVoucher.value = null;
    discountAmount.value = 0;
    voucherCode.value = '';
};

// Re-validate voucher if subtotal changes
watch(selectedTotal, (newTotal) => {
    if (appliedVoucher.value && newTotal > 0) {
        // Debounce or just re-apply if it falls below some threshold if needed
        // For simplicity, we can just re-apply to get the latest discount amount
        voucherService.applyVoucher(appliedVoucher.value, newTotal)
            .then(response => {
                if (response.success) {
                    discountAmount.value = response.discountAmount;
                }
            })
            .catch(() => {
                Swal.fire({
                    toast: true, position: 'top-end', icon: 'warning',
                    title: 'Mã giảm giá không còn hiệu lực cho đơn hàng này',
                    showConfirmButton: false, timer: 3000, timerProgressBar: true
                });
                removeVoucher();
            });
    } else if (newTotal === 0) {
        removeVoucher();
    }
});

onMounted(async () => {
    loading.value = true;
    await loadCart();
    loading.value = false;
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.cart-lux-page {
  --accent: #28a745;
  --gold: #d4af37;
  --text-main: #1a1a1a;
  --bg-soft: #fcfcfc;
  --transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  background-color: var(--bg-soft);
  color: var(--text-main);
  font-family: 'Plus Jakarta Sans', sans-serif;
  min-height: 100vh;
}

.luxury-text { color: var(--text-main); }
.luxury-text-gold { color: var(--gold); }
.text-gold { color: var(--gold); }
.fw-800 { font-weight: 800; }
.ls-lg { letter-spacing: 0.2em; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.1em; }
.smaller { font-size: 0.75rem; }

.divider-gold {
    width: 60px;
    height: 3px;
    background: var(--gold);
}

.cart-hero {
  background: white;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.lead-lux {
  font-size: 1.1rem;
  opacity: 0.7;
}

.stats-badge-lux {
  display: inline-flex;
  align-items: center;
  padding: 15px 30px;
  border-radius: 100px;
  background: white;
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
}

.glass-card {
  background: white;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 25px rgba(0, 0, 0, 0.04);
  transition: var(--transition);
}

.cart-item-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.08);
  border-color: var(--gold);
}

.cart-item-card.selected {
  border-color: var(--gold);
  background: #fffcf5;
}

.border-gold-soft { border: 1px solid rgba(212, 175, 55, 0.2); }
.border-gold-top { border-top: 4px solid var(--gold); }

.item-img-wrapper {
  width: 110px;
  height: 110px;
  background: #fdfdfd;
}

.item-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.badge-variant {
    background: #f8f8f8;
    color: #666;
    padding: 4px 12px;
    font-size: 0.7rem;
    font-weight: 700;
    border-radius: 100px;
    letter-spacing: 0.05em;
    border: 1px solid #eee;
}

/* Custom Checkbox */
.custom-checkbox .form-check-input {
  width: 20px;
  height: 20px;
  border: 2px solid #ddd;
  border-radius: 5px;
  cursor: pointer;
}

.custom-checkbox .form-check-input:checked {
  background-color: var(--gold);
  border-color: var(--gold);
}

/* Luxury Quantity Control */
.luxury-qty-control {
  display: inline-flex;
  align-items: center;
  background: #f8f8f8;
  border-radius: 30px;
  padding: 4px;
  border: 1px solid #eee;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
}

.qty-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-main);
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.qty-btn:hover:not(:disabled) {
  background: var(--gold);
  color: white;
  transform: scale(1.1);
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qty-input {
  width: 45px;
  text-align: center;
  border: none;
  background: transparent;
  font-weight: 800;
  font-size: 0.95rem;
  color: var(--text-main);
}

/* Hide arrow for number input */
.qty-input::-webkit-inner-spin-button,
.qty-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.btn-remove-lux {
  background: transparent;
  border: none;
  color: #888;
  padding: 8px;
  border-radius: 50%;
}

.btn-remove-lux:hover {
  background: #fee2e2;
  color: #dc2626;
  transform: rotate(90deg);
}

/* Luxury Buttons */
.btn-luxury-gold {
  background: var(--gold);
  color: white !important;
  border: none;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.15em;
  border-radius: 100px;
  transition: var(--transition);
}

.btn-luxury-gold:hover:not(:disabled) {
  background: #b8962d;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(212, 175, 55, 0.3);
}

.btn-luxury-gold:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Empty State */
.empty-cart-lux {
  background: white;
  width: 100%;
  border: 1px solid rgba(0,0,0,0.03);
  box-shadow: 0 30px 60px rgba(0,0,0,0.05);
}

.empty-icon-lux {
  font-size: 4rem;
  color: var(--gold);
  animation: heartPulse 2s infinite;
}

@keyframes heartPulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

/* Animation */
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Luxury Loader */
.luxury-loader {
  width: 48px;
  height: 48px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid var(--gold);
  border-radius: 50%;
  animation: spin 1s cubic-bezier(0.5, 0, 0.5, 1) infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.glass-effect {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.bg-success-soft {
  background-color: rgba(40, 167, 69, 0.05);
}

.applied-voucher-info {
  transition: all 0.3s ease;
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Floating Mobile Summary */
.floating-summary-bar {
  z-index: 1040;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(15px);
  padding-bottom: calc(0.75rem + env(safe-area-inset-bottom));
}

.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
}

@media (max-width: 768px) {
  .item-img-wrapper { width: 80px; height: 80px; }
  .stats-badge-lux { width: 100%; justify-content: center; }
}

/* Variant Edit Styles (Quick Add Drawer style) */
.btn-edit-variant {
    background: rgba(212, 175, 55, 0.1);
    border: none;
    color: var(--gold);
    width: 28px;
    height: 28px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: var(--transition);
}

.btn-edit-variant:hover {
    background: var(--gold);
    color: white;
}

.quick-add-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(4px);
    z-index: 9999;
}

.quick-add-drawer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-radius: 24px 24px 0 0;
    max-height: 80vh;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

.drawer-slide-enter-active, .drawer-slide-leave-active {
    transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.drawer-slide-enter-from, .drawer-slide-leave-to {
    transform: translateY(100%);
}

.drawer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid #f0f0f0;
}

.drawer-title {
    margin: 0;
    font-size: 0.85rem;
    font-weight: 800;
    letter-spacing: 0.15em;
    color: var(--gold);
}

.btn-close-drawer {
    background: none;
    border: none;
    color: #1a1a1a;
    font-size: 1.25rem;
    cursor: pointer;
}

.drawer-img-wrapper {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    overflow: hidden;
}

.drawer-img-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.btn-submit-cart {
    background: #1a1a1a;
    color: white;
    border: none;
    transition: all 0.3s ease;
}

.btn-submit-cart:hover:not(:disabled) {
    background: var(--gold);
    transform: translateY(-2px);
}

.btn-submit-cart:disabled {
    background: #ccc;
    cursor: not-allowed;
}

.selection-label {
    display: block;
    font-size: 0.7rem;
    font-weight: 800;
    color: #1a1a1a;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 0.75rem;
}

.selection-value {
    color: var(--gold);
}

.color-node {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    position: relative;
    border: 1px solid #ddd;
    transition: all 0.3s ease;
}

.color-node.active {
    transform: scale(1.1);
    box-shadow: 0 0 0 2px white, 0 0 0 4px var(--gold);
}

.size-node {
    background: white;
    border: 2px solid #e0e0e0;
    border-radius: 12px;
    padding: 8px 16px;
    font-weight: 700;
    font-size: 0.85rem;
    transition: all 0.3s ease;
}

.size-node.active {
    background: #1a1a1a;
    color: white;
    border-color: #1a1a1a;
}
</style>

