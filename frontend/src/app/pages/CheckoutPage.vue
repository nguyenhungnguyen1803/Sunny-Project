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
              <button @click="showAddForm" class="btn btn-sm btn-outline-gold">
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

          </div>

          <!-- Payment Method Section (Inline) -->
          <div class="glass-card rounded-4 p-4 mb-4">
            <h3 class="h5 fw-800 mb-4 luxury-text-gold ls-wide text-uppercase">
              <i class="bi bi-credit-card me-2"></i>Phương Thức Thanh Toán
            </h3>
            <div class="payment-methods">
              <div v-if="codEnabled" class="form-check payment-option mb-3">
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
                      <i class="bi bi-cash-stack fs-3 text-success"></i>
                      <div>
                        <div class="fw-bold">COD (tiền mặt)</div>
                        <div class="text-muted small">Thanh toán khi nhận hàng</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>
              <div v-else class="alert alert-warning py-2 px-3 mb-3 rounded-3 small">
                <i class="bi bi-info-circle me-1"></i>
                Cửa hàng hiện không hỗ trợ thanh toán khi nhận hàng (COD).
              </div>

              <div v-if="bankingEnabled" class="form-check payment-option">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="paymentMethod" 
                  id="internet_banking"
                  value="INTERNET_BANKING"
                  v-model="paymentMethod"
                >
                <label class="form-check-label w-100" for="internet_banking">
                  <div class="payment-card p-3 rounded-3" :class="{ 'selected': paymentMethod === 'INTERNET_BANKING' }">
                    <div class="d-flex align-items-center gap-3">
                      <i class="bi bi-bank fs-3 text-primary"></i>
                      <div>
                        <div class="fw-bold">Chuyển khoản ngân hàng</div>
                        <div class="text-muted small">Quét mã QR để thanh toán</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>
              <div v-else class="alert alert-info py-2 px-3 mb-0 rounded-3 small">
                <i class="bi bi-info-circle me-1"></i>
                Thanh toán qua ngân hàng tạm thời gián đoạn.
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
              <div class="alert alert-success d-flex justify-content-between align-items-center mb-0">
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-check-circle-fill"></i>
                  <div>
                    <span class="fw-bold">Mã đã áp dụng: {{ appliedVoucher }}</span>
                    <div class="small">Đã giảm {{ formatPrice(discountAmount) }}</div>
                  </div>
                </div>
                <button @click="removeVoucher" class="btn btn-sm btn-link text-danger p-0 text-decoration-none fw-bold">Xóa</button>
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

    <!-- Banking instructions now handled via persistent modal -->
    <!-- Banking QR Code Modal -->
    <Teleport to="body">
      <div v-if="showBankingModal" class="modal-overlay" @click.self="redirectFromBankingModal">
        <div class="modal-content glass-card rounded-4 p-4" style="max-width: 1200px;">
          <div class="d-flex justify-content-between align-items-start mb-4">
            <div class="text-center flex-grow-1 ps-4">
              <h4 class="fw-800 luxury-text-gold ls-wide text-uppercase mb-2">Thanh Toán Chuyển Khoản</h4>
              <p class="text-muted mb-0">Vui lòng quét mã QR bên dưới để hoàn tất đơn hàng</p>
            </div>
            <button @click="redirectFromBankingModal" class="btn btn-link p-0 ms-2">
              <i class="bi bi-x-lg text-dark fs-4"></i>
            </button>
          </div>

          <div class="vnpay-qr-section p-4 rounded-3 bg-light mb-4 text-center">
            <div class="qr-code-wrapper mb-3 d-inline-block bg-white p-2 rounded border">
              <img :src="qrCodeUrl" alt="Banking QR Code" class="qr-code-img img-fluid" style="width: 100%; max-width: 800px;">
            </div>
            
            <div class="payment-info text-start mx-auto" style="max-width: 400px;">
              <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Ngân hàng:</span>
                <span class="fw-bold">{{ systemConfig.shipping.bankId }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Số tài khoản:</span>
                <span class="fw-bold text-primary fs-5">{{ systemConfig.shipping.bankAccountNo }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Chủ tài khoản:</span>
                <span class="fw-bold text-uppercase">{{ systemConfig.shipping.bankAccountName }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-muted">Số tiền:</span>
                <span class="fw-bold text-success fs-5">{{ formatPrice(vnpayAmount) }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center bg-white p-2 rounded border">
                <span class="text-muted small">Nội dung:</span>
                <div class="d-flex align-items-center gap-2">
                  <span class="fw-bold text-primary">{{ vnpayContent }}</span>
                  <button class="btn btn-sm btn-light" @click="copyContent(vnpayContent)">
                    <i class="bi bi-files"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="d-grid gap-2">
             <button 
              @click="finishBankingOrder" 
              class="btn btn-dark py-3 rounded-pill fw-bold text-uppercase ls-widest"
              style="background-color: #000; border-color: #000;"
            >
              <i class="bi bi-check2-circle me-2"></i>XÁC NHẬN ĐÃ CHUYỂN KHOẢN
            </button>
            <p class="text-center text-muted small mt-2 fst-italic">
              *Đơn hàng của bạn sẽ được xử lý sau khi chúng tôi nhận được thanh toán.
            </p>
          </div>
        </div>
      </div>
    </Teleport>
    <!-- Add Address Modal (reuse fields from MyAddresses.vue) -->
    <Teleport to="body">
      <div v-if="showFormModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content glass-card rounded-4 p-4" style="max-width: 720px;">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="fw-bold mb-0">
              <i class="bi bi-geo-alt me-2"></i>Thêm địa chỉ mới
            </h4>
            <button @click="closeModal" class="btn btn-link p-0">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form @submit.prevent="handleSubmit">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Nhãn địa chỉ</label>
                <input v-model="formData.label" type="text" class="form-control" placeholder="VD: Nhà, Công ty...">
              </div>

              <div class="col-md-6">
                <label class="form-label">Quốc gia <span class="text-danger">*</span></label>
                <select v-model="formData.country" class="form-select" required>
                  <option value="">Chọn quốc gia</option>
                  <option value="Vietnam">Việt Nam</option>
                  <option value="United States">Hoa Kỳ</option>
                  <option value="Japan">Nhật Bản</option>
                  <option value="South Korea">Hàn Quốc</option>
                  <option value="China">Trung Quốc</option>
                  <option value="Thailand">Thái Lan</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Malaysia">Malaysia</option>
                  <option value="Indonesia">Indonesia</option>
                  <option value="Philippines">Philippines</option>
                  <option value="Other">Khác</option>
                </select>
              </div>

              <div class="col-md-6">
                <label class="form-label">Tên người nhận <span class="text-danger">*</span></label>
                <input v-model="formData.recipientName" type="text" class="form-control" placeholder="Nhập tên người nhận" required>
              </div>

              <div class="col-md-6">
                <label class="form-label">Số điện thoại <span class="text-danger">*</span></label>
                <input v-model="formData.phone" type="tel" class="form-control" placeholder="0123456789" required>
              </div>

              <div class="col-md-6">
                <label class="form-label">Tỉnh/Thành phố <span class="text-danger">*</span></label>
                <select
                  v-if="formData.country === 'Vietnam'"
                  v-model="formData.provinceId"
                  class="form-select"
                  @change="onProvinceChange"
                  required
                >
                  <option value="">Chọn Tỉnh/Thành phố</option>
                  <option v-for="p in provinces" :key="p.code" :value="p.code">{{ p.name }}</option>
                </select>
                <input
                  v-else
                  v-model="formData.state"
                  type="text"
                  class="form-control"
                  placeholder="Nhập tỉnh/thành phố"
                  required
                >
              </div>

              <div class="col-md-6">
                <label class="form-label">Quận/Huyện <span class="text-danger">*</span></label>
                <select
                  v-if="formData.country === 'Vietnam'"
                  v-model="formData.districtId"
                  class="form-select"
                  @change="onDistrictChange"
                  required
                >
                  <option value="">Chọn Quận/Huyện</option>
                  <option v-for="d in districts" :key="d.code" :value="d.code">{{ d.name }}</option>
                </select>
                <input
                  v-else
                  v-model="formData.city"
                  type="text"
                  class="form-control"
                  placeholder="Nhập quận/huyện"
                  required
                >
              </div>

              <div v-if="formData.country === 'Vietnam'" class="col-md-6">
                <label class="form-label">Phường/Xã <span class="text-danger">*</span></label>
                <select v-model="formData.wardId" class="form-select" required>
                  <option value="">Chọn Phường/Xã</option>
                  <option v-for="w in wards" :key="w.code" :value="w.code">{{ w.name }}</option>
                </select>
              </div>

              <div class="col-md-6">
                <label class="form-label">Mã bưu điện</label>
                <input v-model="formData.postalCode" type="text" class="form-control" placeholder="VD: 700000">
              </div>

              <div class="col-12">
                <label class="form-label">Địa chỉ 1 <span class="text-danger">*</span></label>
                <input v-model="formData.addressLine1" type="text" class="form-control" placeholder="Số nhà, tên đường..." required>
              </div>

              <div class="col-12">
                <label class="form-label">Địa chỉ 2 (Tùy chọn)</label>
                <input v-model="formData.addressLine2" type="text" class="form-control" placeholder="Tòa nhà, căn hộ, tầng...">
              </div>

              <div class="col-12">
                <div class="form-check">
                  <input v-model="formData.isDefault" class="form-check-input" type="checkbox" id="setDefaultCheckout">
                  <label class="form-check-label" for="setDefaultCheckout">Đặt làm địa chỉ mặc định</label>
                </div>
              </div>
            </div>

            <div class="d-flex gap-2 mt-4">
              <button type="button" class="btn btn-outline-secondary flex-grow-1" @click="closeModal">Hủy</button>
              <button type="submit" class="btn btn-luxury-black flex-grow-1" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ isSubmitting ? 'Đang lưu...' : 'Thêm địa chỉ' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>


    <!-- Confirmation Modal -->
    <Teleport to="body">
      <div v-if="showConfirmModal" class="modal-overlay" @click.self="showConfirmModal = false">
        <div class="modal-content glass-card rounded-4 p-4" style="max-width: 600px;">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-800 luxury-text-gold ls-wide text-uppercase mb-0">Xác Nhận Đơn Hàng</h4>
            <button @click="showConfirmModal = false" class="btn btn-link p-0">
              <i class="bi bi-x-lg text-dark fs-4"></i>
            </button>
          </div>

          <div class="mb-4">
            <h6 class="fw-bold mb-2">Sản phẩm:</h6>
            <div class="checkout-items-summary mb-3" style="max-height: 200px; overflow-y: auto;">
              <div v-for="item in checkoutItems" :key="item.id || item.productId" class="d-flex gap-2 mb-2 pb-2 border-bottom">
                <div class="item-img rounded-2 overflow-hidden" style="width: 50px; height: 50px;">
                  <img :src="item.imageUrl || 'https://via.placeholder.com/150'" :alt="item.name" class="w-100 h-100 object-fit-cover">
                </div>
                <div class="flex-grow-1">
                  <div class="fw-bold small text-truncate" style="max-width: 350px;">{{ item.name }}</div>
                  <div class="d-flex justify-content-between">
                    <span class="small text-muted">SL: {{ item.quantity }}</span>
                    <span class="small fw-bold">{{ formatPrice((item.salePrice || item.price) * item.quantity) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <h6 class="fw-bold mb-2">Địa chỉ nhận hàng:</h6>
            <div class="p-3 bg-light rounded-3 mb-3">
               <div v-if="addresses.find(a => a.id === selectedAddressId)">
                  <div class="fw-bold">{{ addresses.find(a => a.id === selectedAddressId).recipientName }}</div>
                  <div class="small">{{ addresses.find(a => a.id === selectedAddressId).phone }}</div>
                  <div class="small text-muted">{{ formatAddress(addresses.find(a => a.id === selectedAddressId)) }}</div>
               </div>
            </div>

            <h6 class="fw-bold mb-2">Thông tin thanh toán:</h6>
             <div class="d-flex justify-content-between mb-1">
              <span class="text-muted">Phương thức:</span>
              <span class="fw-bold">{{ paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng' }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted">Tổng tiền:</span>
              <span class="fw-bold text-gold fs-5">{{ formatPrice(totalAmount) }}</span>
            </div>
          </div>

          <div class="d-flex gap-2">
            <button @click="showConfirmModal = false" class="btn btn-outline-secondary flex-grow-1 rounded-pill fw-bold">
              QUAY LẠI
            </button>
            <button @click="processPlaceOrder" class="btn btn-luxury-black flex-grow-1 rounded-pill fw-bold">
              XÁC NHẬN ĐẶT HÀNG
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import { addressService } from '../../services/addressService';
import { orderService } from '../../services/orderService';
import voucherService from '../../services/voucherService';
import useStore from '../store/index';

const route = useRoute();
const router = useRouter();
const { cart, loadCart, systemConfig } = useStore();

// State
const loading = ref(true);
const checkoutItems = ref([]);
const addresses = ref([]);
const selectedAddressId = ref(null);
const voucherCode = ref('');
const appliedVoucher = ref(null);
const discountAmount = ref(0);
const paymentMethod = ref('COD');
const placingOrder = ref(false);
const orderCreated = ref(false);
const createdOrderId = ref(null);
const showBankingModal = ref(false);
const showConfirmModal = ref(false);
const showPaymentModal = ref(false); // Deprecated but kept for compatibility if needed
const vnpayInfo = ref(null);

// Reuse add-address form fields/logic from MyAddresses.vue
const showFormModal = ref(false);
const isSubmitting = ref(false);
const provinces = ref([]);
const districts = ref([]);
const wards = ref([]);
const formData = reactive({
  label: '',
  recipientName: '',
  phone: '',
  country: 'Vietnam',
  provinceId: '',
  provinceName: '',
  districtId: '',
  districtName: '',
  wardId: '',
  wardName: '',
  city: '',
  state: '',
  addressLine1: '',
  addressLine2: '',
  postalCode: '',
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
  const { freeShippingEnabled, freeThreshold, defaultFee } = systemConfig.value.shipping;
  if (!freeShippingEnabled) return defaultFee;
  return subtotal.value >= freeThreshold ? 0 : defaultFee;
});

const totalAmount = computed(() => {
  return subtotal.value + shippingFee.value - discountAmount.value;
});

// Whether methods are allowed by system config
const codEnabled = computed(() => systemConfig.value?.shipping?.codEnabled !== false);
const bankingEnabled = computed(() => systemConfig.value?.shipping?.bankingEnabled !== false);

const canPlaceOrder = computed(() => {
  if (checkoutItems.value.length === 0) return false;
  if (!selectedAddressId.value) return false;
  // Prevent submitting if method is disabled
  if (paymentMethod.value === 'COD' && !codEnabled.value) return false;
  if (paymentMethod.value === 'INTERNET_BANKING' && !bankingEnabled.value) return false;
  return true;
});

// Generate random content for VNPAY (will be updated after order creation)
// QR Code generation
const vnpayAmount = computed(() => {
  return vnpayInfo.value?.amount || totalAmount.value;
});

const vnpayContent = computed(() => {
  return vnpayInfo.value?.content || `SUNNY ${vnpayInfo.value?.orderNumber || ''}`;
});

const qrCodeUrl = computed(() => {
  if (!vnpayInfo.value) return '';
  
  const bankId = systemConfig.value.shipping.bankId || 'MB';
  const accountNo = systemConfig.value.shipping.bankAccountNo || '0368913982';
  const template = 'compact2'; 
  const amount = Math.trunc(vnpayAmount.value);
  const content = encodeURIComponent(vnpayContent.value);
  const accountName = encodeURIComponent(systemConfig.value.shipping.bankAccountName || 'NGUYEN HUNG NGUYEN');
  
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?amount=${amount}&addInfo=${content}&accountName=${accountName}`;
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
      }
    }
  } catch (error) {
    console.error('Error loading addresses:', error);
  }
};

const loadProvinces = async () => {
  try {
    const response = await fetch('https://provinces.open-api.vn/api/p/');
    provinces.value = await response.json();
  } catch (error) {
    console.error('Load provinces error:', error);
  }
};

const onProvinceChange = async () => {
  formData.districtId = '';
  formData.wardId = '';
  districts.value = [];
  wards.value = [];

  if (formData.provinceId) {
    const province = provinces.value.find(p => p.code === parseInt(formData.provinceId));
    formData.provinceName = province?.name || '';
    try {
      const response = await fetch(`https://provinces.open-api.vn/api/p/${formData.provinceId}?depth=2`);
      const data = await response.json();
      districts.value = data.districts || [];
    } catch (error) {
      console.error('Load districts error:', error);
    }
  }
};

const onDistrictChange = async () => {
  formData.wardId = '';
  wards.value = [];

  if (formData.districtId) {
    const district = districts.value.find(d => d.code === parseInt(formData.districtId));
    formData.districtName = district?.name || '';
    try {
      const response = await fetch(`https://provinces.open-api.vn/api/d/${formData.districtId}?depth=2`);
      const data = await response.json();
      wards.value = data.wards || [];
    } catch (error) {
      console.error('Load wards error:', error);
    }
  }
};

const resetForm = () => {
  Object.assign(formData, {
    label: '',
    recipientName: '',
    phone: '',
    country: 'Vietnam',
    provinceId: '',
    provinceName: '',
    districtId: '',
    districtName: '',
    wardId: '',
    wardName: '',
    city: '',
    state: '',
    addressLine1: '',
    addressLine2: '',
    postalCode: '',
    isDefault: false
  });
  districts.value = [];
  wards.value = [];
};

const showAddForm = () => {
  resetForm();
  showFormModal.value = true;
};

const closeModal = () => {
  showFormModal.value = false;
  resetForm();
};

const handleSubmit = async () => {
  // Resolve ward name for Vietnam
  if (formData.country === 'Vietnam' && formData.wardId) {
    const ward = wards.value.find(w => w.code === parseInt(formData.wardId));
    formData.wardName = ward?.name || '';
  }

  // Map province/district names to state/city
  const resolvedCity = formData.country === 'Vietnam'
    ? (formData.districtName || formData.city)
    : formData.city;
  const resolvedState = formData.country === 'Vietnam'
    ? (formData.provinceName || formData.state)
    : formData.state;

  // Put ward into addressLine2 for display (backend doesn't store wardName field)
  const resolvedAddressLine2 = [formData.wardName, formData.addressLine2].filter(Boolean).join(', ') || null;

  // IMPORTANT: send only fields that backend AddressDTO supports
  const payload = {
    label: formData.label,
    recipientName: formData.recipientName,
    phone: formData.phone,
    addressLine1: formData.addressLine1,
    addressLine2: resolvedAddressLine2,
    city: resolvedCity,
    state: resolvedState,
    country: formData.country || 'Vietnam',
    postalCode: formData.postalCode,
    isDefault: formData.isDefault
  };

  isSubmitting.value = true;
  try {
    const response = await addressService.createAddress(payload);
    if (response.success) {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: 'Đã thêm địa chỉ mới!',
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
      closeModal();
      await loadAddresses();
      if (response.address?.id) {
        selectedAddressId.value = response.address.id;
      }
    }
  } catch (error) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'error',
      title: error.message || 'Không thể thêm địa chỉ!',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
  } finally {
    isSubmitting.value = false;
  }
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
  
  try {
    const response = await voucherService.applyVoucher(voucherCode.value, subtotal.value);
    if (response.success) {
      appliedVoucher.value = response.code;
      discountAmount.value = response.discountAmount;
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: `Đã áp dụng mã giảm giá! Giảm ${formatPrice(discountAmount.value)}`,
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
    } else {
      Swal.fire({
        toast: true, position: 'top-end', icon: 'error',
        title: response.message || 'Mã giảm giá không hợp lệ!',
        showConfirmButton: false, timer: 3000, timerProgressBar: true
      });
    }
  } catch (error) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'error',
      title: error.response?.data?.message || 'Không thể áp dụng mã giảm giá!',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    appliedVoucher.value = null;
    discountAmount.value = 0;
  }
};

const removeVoucher = () => {
  appliedVoucher.value = null;
  voucherCode.value = '';
  discountAmount.value = 0;
};

const copyContent = (text) => {
  navigator.clipboard.writeText(text);
  Swal.fire({
    toast: true, position: 'top-end', icon: 'success',
    title: 'Đã sao chép nội dung chuyển khoản',
    showConfirmButton: false, timer: 2000, timerProgressBar: true
  });
};

const handlePlaceOrder = () => {
  if (!canPlaceOrder.value) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'warning',
      title: 'Vui lòng điền đầy đủ thông tin!',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    return;
  }
  showConfirmModal.value = true;
};

const processPlaceOrder = async () => {
  showConfirmModal.value = false;
  placingOrder.value = true;
  try {
    // Prepare order request
    // Smart logic: Check if items are actually in the current global cart (backend state)
    // If we're retrying a cancelled order, the items might still be in checkoutItems but GONE from backend cart.
    // In that case, we must send them as 'buyNowItems' (raw product data) instead of 'cartItemIds'.
    const currentCartIds = cart.value.map(c => c.id);
    const allItemsInCart = checkoutItems.value.every(item => item.id && currentCartIds.includes(item.id));

    // Priority: 
    // 1. If explicit 'product' flow -> BuyNow
    // 2. If explicit 'cart' flow AND items exist in DB -> CartIds
    // 3. Fallback: If not in DB (retry) -> BuyNow (construct scratch items)
    
    const isFromProduct = route.query.from === 'product';
    const isFromCart = (route.query.from === 'cart' || !route.query.from) && allItemsInCart && !isFromProduct;
    
    // If not from product and NOT in cart => Must be retry flow
    const isRetry = !isFromProduct && !isFromCart;

    const orderRequest = {
      cartItemIds: isFromCart ? checkoutItems.value.map(i => i.id) : null,
      buyNowItems: (isFromProduct || isRetry) ? checkoutItems.value.map(item => ({
        productId: item.productId || item.product?.id, // Handle potential structure diff
        productVariantId: item.productVariantId || item.productVariant?.id,
        quantity: item.quantity
      })) : null,
      addressId: selectedAddressId.value,
      shippingName: null,
      shippingPhone: null,
      shippingAddressText: null,
      paymentMethod: paymentMethod.value,
      voucherCode: appliedVoucher.value || null,
      note: ''
    };

    const response = await orderService.createOrder(orderRequest);
    
    if (response.success) {
      orderCreated.value = true;
      createdOrderId.value = response.order.id;
      
      // If COD, redirect to orders page immediately
      if (paymentMethod.value === 'COD') {
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đặt hàng thành công!',
          showConfirmButton: false, timer: 3000, timerProgressBar: true
        });
        await loadCart();
        const boughtProductId = checkoutItems.value[0]?.productId || checkoutItems.value[0]?.product?.id || checkoutItems.value[0]?.id;
        router.push({ path: '/checkout/success', query: { productId: boughtProductId } });
        return;
      }

      // If INTERNET_BANKING, redirect to success page with order info
      // If INTERNET_BANKING, show QR code modal and save state
      if (paymentMethod.value === 'INTERNET_BANKING') {
        vnpayInfo.value = {
          amount: response.vnpayAmount || response.order.totalAmount,
          content: response.vnpayTransferContent || `SUNNY ${response.order.orderNumber}`,
          orderNumber: response.order.orderNumber
        };
        createdOrderId.value = response.order.id;
        showBankingModal.value = true;
        
        // SAVE PERSISTENCE
        localStorage.setItem('pendingBankingOrder', JSON.stringify({
           orderNumber: response.order.orderNumber
        }));
      }
    }
  } catch (error) {
    Swal.fire({
      toast: true, position: 'top-end', icon: 'error',
      title: error.message || 'Không thể đặt hàng!',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
  } finally {
    placingOrder.value = false;
  }
};

const finishBankingOrder = async () => {
    // Clear persistence
    localStorage.removeItem('pendingBankingOrder');
    showBankingModal.value = false;
    Swal.fire({
      toast: true, position: 'top-end', icon: 'success',
      title: 'Đã xác nhận thanh toán! Đang chuyển hướng...',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    await loadCart();
    const boughtProductId = checkoutItems.value[0]?.productId || checkoutItems.value[0]?.product?.id || checkoutItems.value[0]?.id;
    router.push({
      path: '/checkout/success',
      query: { orderNumber: vnpayInfo.value?.orderNumber, productId: boughtProductId }
    });
};

const redirectFromBankingModal = async () => {
    localStorage.removeItem('pendingBankingOrder');
    showBankingModal.value = false;
    Swal.fire({
      toast: true, position: 'top-end', icon: 'success',
      title: 'Đặt hàng thành công!',
      showConfirmButton: false, timer: 3000, timerProgressBar: true
    });
    await loadCart();
    router.push('/account/orders');
};

const confirmOrder = async () => {
  // Deprecated wrapper for handlePlaceOrder if needed
  await handlePlaceOrder();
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
    checkoutItems.value = [...cart.value];
  } else {
    router.push('/products');
  }
};

onMounted(async () => {
  // Set default payment method based on config
  if (!codEnabled.value && bankingEnabled.value) {
    paymentMethod.value = 'INTERNET_BANKING';
  } else if (codEnabled.value && !bankingEnabled.value) {
    paymentMethod.value = 'COD';
  } else if (!codEnabled.value && !bankingEnabled.value) {
    paymentMethod.value = ''; // No options available
  }
  
  loading.value = true;
  await Promise.all([
    loadProvinces(),
    loadAddresses()
  ]);
  initializeCheckoutItems();
  
  // Auto-apply voucher if passed from Cart
  if (route.query.voucherCode) {
    voucherCode.value = route.query.voucherCode;
    // We need to wait for items to load before applying if validation depends on subtotal
    await applyVoucher();
  }

  // CHECK PERSISTENCE
  const savedOrder = localStorage.getItem('pendingBankingOrder');
  if (savedOrder) {
    try {
      const orderData = JSON.parse(savedOrder);
      const response = await orderService.getOrderByNumber(orderData.orderNumber);
      if (response.success && response.order.status === 'PENDING') {
        redirectFromBankingModal();
      } else {
        localStorage.removeItem('pendingBankingOrder');
      }
    } catch (e) {
      console.error('Persistence error:', e);
      localStorage.removeItem('pendingBankingOrder');
    }
  }
  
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

.btn-luxury-black {
  background: #111;
  color: white !important;
  border: none;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.15em;
  border-radius: 100px;
  transition: var(--transition);
}

.btn-luxury-black:hover:not(:disabled) {
  background: #333;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

.btn-luxury-black:disabled {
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
