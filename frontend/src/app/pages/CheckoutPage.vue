<template>
  <div class="checkout-page pb-5">
    <!-- Header -->
    <section class="checkout-hero py-5 mb-4">
      <div class="container py-4">
        <div class="row align-items-center">
          <div class="col-md-7">
            <span class="text-uppercase ls-widest fw-bold text-accent mb-2 d-block small">THANH TOÁN</span>
            <h1 class="display-4 fw-800 text-main mb-1 text-uppercase">Thanh Toán</h1>
            <p class="text-muted lead-lux mb-0">Hoàn tất đơn hàng của bạn</p>
          </div>
        </div>
        <div class="divider-gold mt-4"></div>
      </div>
    </section>

    <div class="container pb-5">
      <div v-if="loading" class="text-center py-5">
        <div class="luxury-loader mx-auto"></div>
        <p class="mt-4 text-secondary ls-widest animate-pulse">ĐANG TẢI...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="!checkoutItems || checkoutItems.length === 0" class="empty-checkout text-center py-5 glass-card rounded-5">
        <div class="empty-icon mb-4">
          <i class="bi bi-bag-x"></i>
        </div>
        <h2 class="fw-800 text-main mb-3">Không có sản phẩm để thanh toán</h2>
        <router-link to="/products" class="btn-luxury-gold px-5 py-3 text-decoration-none d-inline-block">
          MUA SẮM NGAY
        </router-link>
      </div>

      <!-- Checkout Form -->
      <div v-else class="row g-4">
        <!-- Left Column: Form -->
        <div class="col-lg-8">
          <!-- Products Section -->
          <div class="glass-card rounded-4 p-4 mb-4">
            <h3 class="h5 fw-800 mb-4 border-bottom pb-3 luxury-text-gold ls-wide text-uppercase">
              <i class="bi bi-bag-check me-2"></i>Sản Phẩm Đang Mua
            </h3>
            <div class="checkout-items-list">
              <div v-for="item in checkoutItems" :key="item.id || item.productId" class="checkout-item d-flex gap-3 mb-3 pb-3 border-bottom">
                <div class="item-img-wrapper rounded-3 overflow-hidden" style="width: 80px; height: 80px;">
                  <img :src="item.imageUrl || 'https://via.placeholder.com/150'" :alt="item.name" class="w-100 h-100 object-fit-cover">
                </div>
                <div class="flex-grow-1">
                  <h4 class="h6 fw-bold mb-1">{{ item.name }}</h4>
                  <div class="d-flex gap-2 flex-wrap mb-2">
                    <span v-if="item.size" class="badge-variant">Size: {{ item.size }}</span>
                    <span v-if="item.color" class="badge-variant">Màu: {{ item.color }}</span>
                  </div>
                  <div class="d-flex justify-content-between align-items-center">
                    <div>
                      <span class="text-muted small">Số lượng: {{ item.quantity }}</span>
                    </div>
                    <div class="text-end">
                      <span v-if="item.salePrice" class="price-current fw-bold text-dark d-block">{{ formatPrice(item.salePrice * item.quantity) }}</span>
                      <span v-else class="price-current fw-bold text-dark d-block">{{ formatPrice(item.price * item.quantity) }}</span>
                      <span v-if="item.salePrice" class="price-old text-muted small text-decoration-line-through">{{ formatPrice(item.price * item.quantity) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Address Section -->
          <div class="glass-card rounded-4 p-4 mb-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="h5 fw-800 mb-0 luxury-text-gold ls-wide text-uppercase">
                <i class="bi bi-geo-alt me-2"></i>Địa Chỉ Giao Hàng
              </h3>
              <button @click="showAddAddressModal = true" class="btn btn-sm btn-outline-gold">
                <i class="bi bi-plus-lg me-1"></i>Thêm địa chỉ mới
              </button>
            </div>

            <!-- Select Existing Address -->
            <div v-if="addresses && addresses.length > 0" class="mb-3">
              <div v-for="addr in addresses" :key="addr.id" class="address-option mb-3">
                <div class="form-check">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="address" 
                    :id="`addr-${addr.id}`"
                    :value="addr.id"
                    v-model="selectedAddressId"
                    @change="addressMode = 'existing'"
                  >
                  <label class="form-check-label w-100" :for="`addr-${addr.id}`">
                    <div class="address-card p-3 rounded-3" :class="{ 'selected': selectedAddressId === addr.id }">
                      <div class="d-flex justify-content-between align-items-start">
                        <div>
                          <div class="fw-bold mb-1">{{ addr.recipientName }}</div>
                          <div class="text-muted small mb-1">{{ addr.phone }}</div>
                          <div class="text-muted small">{{ formatAddress(addr) }}</div>
                          <span v-if="addr.isDefault" class="badge bg-success mt-2">Mặc định</span>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <!-- Manual Address Input -->
            <div class="manual-address-form">
              <div class="form-check mb-3">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="address" 
                  id="manual-address"
                  value="manual"
                  v-model="addressMode"
                  @change="selectedAddressId = null"
                >
                <label class="form-check-label" for="manual-address">
                  <strong>Nhập địa chỉ mới</strong>
                </label>
              </div>
              <div v-if="addressMode === 'manual'" class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Tên người nhận <span class="text-danger">*</span></label>
                  <input v-model="manualAddress.recipientName" type="text" class="form-control" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Số điện thoại <span class="text-danger">*</span></label>
                  <input v-model="manualAddress.phone" type="tel" class="form-control" required>
                </div>
                <div class="col-12">
                  <label class="form-label">Địa chỉ chi tiết <span class="text-danger">*</span></label>
                  <textarea v-model="manualAddress.addressLine1" class="form-control" rows="2" required></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Thành phố/Tỉnh <span class="text-danger">*</span></label>
                  <input v-model="manualAddress.city" type="text" class="form-control" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Quận/Huyện</label>
                  <input v-model="manualAddress.state" type="text" class="form-control">
                </div>
              </div>
            </div>
          </div>

          <!-- Voucher Section -->
          <div class="glass-card rounded-4 p-4 mb-4">
            <h3 class="h5 fw-800 mb-4 luxury-text-gold ls-wide text-uppercase">
              <i class="bi bi-ticket-perforated me-2"></i>Mã Giảm Giá
            </h3>
            <div class="input-group">
              <input 
                v-model="voucherCode" 
                type="text" 
                class="form-control" 
                placeholder="Nhập mã giảm giá..."
                @keyup.enter="applyVoucher"
              >
              <button @click="applyVoucher" class="btn btn-luxury-gold px-4">
                ÁP DỤNG
              </button>
            </div>
            <div v-if="appliedVoucher" class="mt-3">
              <div class="alert alert-success d-flex justify-content-between align-items-center">
                <span><i class="bi bi-check-circle me-2"></i>Đã áp dụng mã: {{ appliedVoucher }}</span>
                <button @click="removeVoucher" class="btn btn-sm btn-link text-danger p-0">Xóa</button>
              </div>
            </div>
          </div>

          <!-- Payment Method Section -->
          <div class="glass-card rounded-4 p-4 mb-4">
            <h3 class="h5 fw-800 mb-4 luxury-text-gold ls-wide text-uppercase">
              <i class="bi bi-credit-card me-2"></i>Phương Thức Thanh Toán
            </h3>
            <div class="payment-methods">
              <div class="form-check payment-option mb-3">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="paymentMethod" 
                  id="cod"
                  value="COD"
                  v-model="paymentMethod"
                >
                <label class="form-check-label w-100" for="cod">
                  <div class="payment-card p-3 rounded-3" :class="{ 'selected': paymentMethod === 'COD' }">
                    <div class="d-flex align-items-center gap-3">
                      <i class="bi bi-cash-coin fs-3 text-success"></i>
                      <div>
                        <div class="fw-bold">Thanh toán khi nhận hàng (COD)</div>
                        <div class="text-muted small">Thanh toán bằng tiền mặt khi nhận hàng</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>

              <div class="form-check payment-option">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="paymentMethod" 
                  id="vnpay"
                  value="VNPAY"
                  v-model="paymentMethod"
                >
                <label class="form-check-label w-100" for="vnpay">
                  <div class="payment-card p-3 rounded-3" :class="{ 'selected': paymentMethod === 'VNPAY' }">
                    <div class="d-flex align-items-center gap-3">
                      <i class="bi bi-qr-code fs-3 text-primary"></i>
                      <div class="flex-grow-1">
                        <div class="fw-bold">Internet Banking (VNPAY)</div>
                        <div class="text-muted small">Chuyển khoản qua ngân hàng</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>

              <!-- VNPAY QR Code Display -->
              <div v-if="paymentMethod === 'VNPAY'" class="vnpay-qr-section mt-4 p-4 rounded-3 bg-light">
                <h5 class="fw-bold mb-3">Quét mã QR để thanh toán</h5>
                <div class="row g-4">
                  <div class="col-md-6 text-center">
                    <div class="qr-code-wrapper mb-3">
                      <img :src="qrCodeUrl" alt="VNPAY QR Code" class="qr-code-img">
                    </div>
                    <p class="text-muted small">Quét mã QR bằng ứng dụng ngân hàng của bạn</p>
                    <p class="text-muted small mt-2">
                      <i class="bi bi-info-circle me-1"></i>
                      Máy sẽ tự động điền số tiền và nội dung khi quét
                    </p>
                  </div>
                  <div class="col-md-6">
                    <div class="payment-info">
                      <div class="info-item mb-3">
                        <label class="text-muted small d-block mb-1">Số tiền:</label>
                        <div class="h5 fw-bold text-success">{{ formatPrice(vnpayAmount) }}</div>
                      </div>
                      <div class="info-item mb-3">
                        <label class="text-muted small d-block mb-1">Nội dung chuyển khoản:</label>
                        <div class="fw-bold text-dark">{{ vnpayContent }}</div>
                        <div class="text-muted small mt-1">(Nội dung cố định - máy sẽ tự động điền khi quét QR)</div>
                      </div>
                      <div v-if="vnpayInfo && vnpayInfo.orderNumber" class="info-item">
                        <label class="text-muted small d-block mb-1">Mã đơn hàng:</label>
                        <div class="fw-bold">{{ vnpayInfo.orderNumber }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Order Summary -->
        <div class="col-lg-4">
          <div class="sticky-top" style="top: 100px;">
            <div class="glass-card rounded-4 p-4 shadow-sm border-gold-top">
              <h3 class="h5 fw-800 mb-4 border-bottom pb-3 luxury-text-gold ls-wide text-uppercase">Tóm Tắt Đơn Hàng</h3>
              
              <div class="summary-details d-flex flex-column gap-3 mb-4">
                <div class="d-flex justify-content-between">
                  <span class="text-secondary small">Tạm tính ({{ checkoutItems.length }} sản phẩm)</span>
                  <span class="fw-bold text-dark">{{ formatPrice(subtotal) }}</span>
                </div>
                <div class="d-flex justify-content-between">
                  <span class="text-secondary small">Phí vận chuyển</span>
                  <span class="fw-bold text-dark">{{ formatPrice(shippingFee) }}</span>
                </div>
                <div v-if="discountAmount > 0" class="d-flex justify-content-between">
                  <span class="text-secondary small">Giảm giá</span>
                  <span class="fw-bold text-success">-{{ formatPrice(discountAmount) }}</span>
                </div>
              </div>

              <div class="total-row d-flex justify-content-between align-items-center border-top pt-4 mb-4">
                <span class="h6 fw-800 mb-0">TỔNG CỘNG</span>
                <span class="h4 fw-800 text-gold mb-0">{{ formatPrice(totalAmount) }}</span>
              </div>

              <button 
                @click="handlePlaceOrder" 
                class="btn-luxury-gold w-100 py-3 rounded-4 fw-bold text-uppercase ls-widest mb-3"
                :disabled="!canPlaceOrder || placingOrder"
              >
                <span v-if="placingOrder">
                  <span class="spinner-border spinner-border-sm me-2"></span>Đang xử lý...
                </span>
                <span v-else>ĐẶT HÀNG</span>
              </button>

              <div class="text-center">
                <p class="small text-muted mb-0">
                  <i class="bi bi-shield-check text-success me-1"></i> Thanh toán an toàn và bảo mật
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Address Modal -->
    <Teleport to="body">
      <div v-if="showAddAddressModal" class="modal-overlay" @click.self="showAddAddressModal = false">
        <div class="modal-content glass-card rounded-4 p-4" style="max-width: 600px;">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-bold mb-0">Thêm địa chỉ mới</h4>
            <button @click="showAddAddressModal = false" class="btn btn-link p-0">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <form @submit.prevent="handleAddAddress">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Tên người nhận <span class="text-danger">*</span></label>
                <input v-model="newAddress.recipientName" type="text" class="form-control" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Số điện thoại <span class="text-danger">*</span></label>
                <input v-model="newAddress.phone" type="tel" class="form-control" required>
              </div>
              <div class="col-12">
                <label class="form-label">Địa chỉ chi tiết <span class="text-danger">*</span></label>
                <textarea v-model="newAddress.addressLine1" class="form-control" rows="2" required></textarea>
              </div>
              <div class="col-md-6">
                <label class="form-label">Thành phố/Tỉnh <span class="text-danger">*</span></label>
                <input v-model="newAddress.city" type="text" class="form-control" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Quận/Huyện</label>
                <input v-model="newAddress.state" type="text" class="form-control">
              </div>
              <div class="col-12">
                <div class="form-check">
                  <input v-model="newAddress.isDefault" class="form-check-input" type="checkbox" id="setDefault">
                  <label class="form-check-label" for="setDefault">Đặt làm địa chỉ mặc định</label>
                </div>
              </div>
            </div>
            <div class="d-flex gap-2 mt-4">
              <button type="submit" class="btn btn-luxury-gold flex-grow-1">Lưu địa chỉ</button>
              <button type="button" @click="showAddAddressModal = false" class="btn btn-outline-secondary">Hủy</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import Swal from 'sweetalert2';
import { addressService } from '../../services/addressService';
import { orderService } from '../../services/orderService';
import useStore from '../store/index';

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { cart, loadCart } = useStore();

// State
const loading = ref(true);
const checkoutItems = ref([]);
const addresses = ref([]);
const selectedAddressId = ref(null);
const addressMode = ref('existing'); // 'existing' or 'manual'
const manualAddress = ref({
  recipientName: '',
  phone: '',
  addressLine1: '',
  city: '',
  state: ''
});
const voucherCode = ref('');
const appliedVoucher = ref(null);
const discountAmount = ref(0);
const paymentMethod = ref('COD');
const placingOrder = ref(false);
const orderCreated = ref(false);
const vnpayInfo = ref(null);
const showAddAddressModal = ref(false);
const newAddress = ref({
  recipientName: '',
  phone: '',
  addressLine1: '',
  city: '',
  state: '',
  country: 'Vietnam',
  isDefault: false
});

// Computed
const subtotal = computed(() => {
  return checkoutItems.value.reduce((sum, item) => {
    const price = item.salePrice || item.price;
    return sum + (price * item.quantity);
  }, 0);
});

const shippingFee = computed(() => {
  return subtotal.value >= 500000 ? 0 : 30000;
});

const totalAmount = computed(() => {
  return subtotal.value + shippingFee.value - discountAmount.value;
});

const canPlaceOrder = computed(() => {
  if (checkoutItems.value.length === 0) return false;
  if (addressMode.value === 'existing' && !selectedAddressId.value) return false;
  if (addressMode.value === 'manual') {
    if (!manualAddress.value.recipientName || !manualAddress.value.phone || !manualAddress.value.addressLine1 || !manualAddress.value.city) {
      return false;
    }
  }
  return true;
});

// Generate random content for VNPAY (will be updated after order creation)
const generateVnpayContent = () => {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SUNNY${random}`;
};

const vnpayAmount = computed(() => {
  return vnpayInfo.value?.amount || totalAmount.value;
});

const vnpayContent = computed(() => {
  return vnpayInfo.value?.content || generateVnpayContent();
});

const qrCodeUrl = computed(() => {
  if (paymentMethod.value !== 'VNPAY') return '';
  // Generate QR code URL with amount and content
  // Format: content|amount for Vietnamese banking apps to auto-fill
  const qrData = `${vnpayContent.value}|${vnpayAmount.value}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;
});

// Methods
const formatPrice = (price) => {
  if (!price) return '0₫';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatAddress = (addr) => {
  let str = addr.addressLine1 || '';
  if (addr.addressLine2) str += ', ' + addr.addressLine2;
  if (addr.city) str += ', ' + addr.city;
  if (addr.state) str += ', ' + addr.state;
  if (addr.country) str += ', ' + addr.country;
  return str;
};

const loadAddresses = async () => {
  try {
    const response = await addressService.getAddresses();
    if (response.success) {
      addresses.value = response.addresses || [];
      const defaultAddr = addresses.value.find(a => a.isDefault);
      if (defaultAddr) {
        selectedAddressId.value = defaultAddr.id;
        addressMode.value = 'existing';
      }
    }
  } catch (error) {
    console.error('Error loading addresses:', error);
  }
};

const handleAddAddress = async () => {
  try {
    const response = await addressService.createAddress(newAddress.value);
    if (response.success) {
      toast.success('Đã thêm địa chỉ mới!');
      showAddAddressModal.value = false;
      await loadAddresses();
      selectedAddressId.value = response.address.id;
      addressMode.value = 'existing';
      // Reset form
      newAddress.value = {
        recipientName: '',
        phone: '',
        addressLine1: '',
        city: '',
        state: '',
        country: 'Vietnam',
        isDefault: false
      };
    }
  } catch (error) {
    toast.error(error.message || 'Không thể thêm địa chỉ!');
  }
};

const applyVoucher = () => {
  if (!voucherCode.value.trim()) {
    toast.warning('Vui lòng nhập mã giảm giá!');
    return;
  }
  // TODO: Call API to validate voucher
  // For now, stub
  toast.info('Mã giảm giá sẽ được xử lý sau!');
  appliedVoucher.value = voucherCode.value;
  discountAmount.value = 0; // TODO: Calculate discount
};

const removeVoucher = () => {
  appliedVoucher.value = null;
  voucherCode.value = '';
  discountAmount.value = 0;
};

const handlePlaceOrder = async () => {
  if (!canPlaceOrder.value) {
    toast.warning('Vui lòng điền đầy đủ thông tin!');
    return;
  }

  placingOrder.value = true;
  try {
    // Prepare order request
    const orderRequest = {
      cartItemIds: route.query.from === 'cart' ? checkoutItems.value.map(i => i.id) : null,
      buyNowItems: route.query.from === 'product' ? checkoutItems.value.map(item => ({
        productId: item.productId,
        productVariantId: item.productVariantId,
        quantity: item.quantity
      })) : null,
      addressId: addressMode.value === 'existing' ? selectedAddressId.value : null,
      shippingName: addressMode.value === 'manual' ? manualAddress.value.recipientName : null,
      shippingPhone: addressMode.value === 'manual' ? manualAddress.value.phone : null,
      shippingAddressText: addressMode.value === 'manual' ? formatAddress(manualAddress.value) : null,
      paymentMethod: paymentMethod.value,
      voucherCode: appliedVoucher.value || null,
      note: ''
    };

    const response = await orderService.createOrder(orderRequest);
    
    if (response.success) {
      orderCreated.value = true;
      
      // If COD, redirect to orders page
      if (paymentMethod.value === 'COD') {
        toast.success('Đặt hàng thành công!');
        await loadCart(); // Refresh cart
        router.push('/account/orders');
        return;
      }

      // If VNPAY, update QR code with actual order info
      if (paymentMethod.value === 'VNPAY') {
        vnpayInfo.value = {
          amount: response.vnpayAmount || response.order.totalAmount,
          content: response.vnpayTransferContent || `SUNNY ${response.order.orderNumber}`,
          orderNumber: response.order.orderNumber
        };
        toast.success('Đơn hàng đã được tạo! Vui lòng quét QR để thanh toán.');
        await loadCart(); // Refresh cart
        // Scroll to QR section
        setTimeout(() => {
          const qrSection = document.querySelector('.vnpay-qr-section');
          if (qrSection) {
            qrSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 300);
      }
    }
  } catch (error) {
    toast.error(error.message || 'Không thể đặt hàng!');
  } finally {
    placingOrder.value = false;
  }
};

// Initialize checkout items from route state or query
const initializeCheckoutItems = () => {
  // Check if coming from cart (selected items)
  if (route.query.from === 'cart' && route.query.ids) {
    const ids = route.query.ids.split(',').map(id => parseInt(id));
    checkoutItems.value = cart.value.filter(item => ids.includes(item.id));
  }
  // Check if coming from product detail (buy now) - check sessionStorage
  else if (route.query.from === 'product') {
    try {
      const buyNowItemStr = sessionStorage.getItem('buyNowItem');
      if (buyNowItemStr) {
        const buyNowItem = JSON.parse(buyNowItemStr);
        checkoutItems.value = [buyNowItem];
        sessionStorage.removeItem('buyNowItem'); // Clear after use
      } else {
        toast.warning('Không tìm thấy thông tin sản phẩm!');
        router.push('/products');
      }
    } catch (e) {
      console.error('Error parsing buyNowItem:', e);
      router.push('/products');
    }
  }
  // Fallback: use all cart items
  else if (cart.value.length > 0) {
    checkoutItems.value = cart.value;
  } else {
    // No items, redirect to products
    router.push('/products');
  }
};

onMounted(async () => {
  loading.value = true;
  await loadAddresses();
  initializeCheckoutItems();
  loading.value = false;
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.checkout-page {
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

.luxury-text-gold { color: var(--gold); }
.text-gold { color: var(--gold); }
.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.1em; }

.checkout-hero {
  background: white;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.divider-gold {
  width: 60px;
  height: 3px;
  background: var(--gold);
}

.glass-card {
  background: white;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 25px rgba(0, 0, 0, 0.04);
}

.border-gold-top {
  border-top: 4px solid var(--gold);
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

.address-card, .payment-card {
  border: 2px solid #eee;
  transition: var(--transition);
  cursor: pointer;
}

.address-card:hover, .payment-card:hover {
  border-color: var(--gold);
}

.address-card.selected, .payment-card.selected {
  border-color: var(--gold);
  background: #fffcf5;
}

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

.btn-outline-gold {
  border: 2px solid var(--gold);
  color: var(--gold);
  background: transparent;
}

.btn-outline-gold:hover {
  background: var(--gold);
  color: white;
}

.vnpay-qr-section {
  border: 2px solid var(--gold);
}

.qr-code-img {
  width: 200px;
  height: 200px;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px;
  background: white;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
  padding: 20px;
}

.modal-content {
  background: white;
  max-height: 90vh;
  overflow-y: auto;
}

.luxury-loader {
  width: 48px;
  height: 48px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid var(--gold);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
