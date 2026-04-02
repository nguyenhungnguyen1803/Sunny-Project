<template>
  <div class="auth-lux-wrapper overflow-hidden">
    <!-- Sophisticated Background Layers -->
    <div class="lux-bg-pattern"></div>
    <div class="lux-bg-gradient"></div>

    <div class="container-fluid p-0 h-100">
      <div class="row g-0 h-100 min-vh-100">
        <!-- Branding Side: Premium Visuals -->
        <div class="col-lg-6 d-none d-lg-flex flex-column justify-content-center p-5 position-relative">
          <div class="branding-content animate-slide-right">
            <div class="logo-cluster mb-5">
              <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="lux-logo-main">
              <div class="logo-glow"></div>
            </div>
            <h1 class="display-3 fw-900 text-white mb-3 ls-tight">Nơi Hội Tụ <br><span class="text-accent-gold">Đẳng Cấp & Sang Trọng</span></h1>
            <p class="lux-lead mb-5">Trải nghiệm mua sắm thượng lưu với những bộ sưu tập độc bản, <br>nơi chất lượng và phong cách là ưu tiên hàng đầu.</p>
            
            <div class="lux-feature-list">
              <div class="lux-feature-item">
                <div class="icon-wrap"><i class="bi bi-diamond-fill"></i></div>
                <div>
                  <h6 class="mb-0 fw-800">Sản Phẩm Độc Bản</h6>
                  <p class="x-small mb-0 opacity-75">Tuyển chọn từ những thương hiệu xa xỉ nhất.</p>
                </div>
              </div>
              <div class="lux-feature-item">
                <div class="icon-wrap"><i class="bi bi-shield-lock-fill"></i></div>
                <div>
                  <h6 class="mb-0 fw-800">Bảo Mật Tuyệt Đối</h6>
                  <p class="x-small mb-0 opacity-75">An toàn mọi giao dịch của chủ sở hữu.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Form Side: Elegant Interaction -->
        <div class="col-lg-6 d-flex flex-column align-items-center justify-content-center p-4">
          <div class="auth-card-lux glass-morph animate-fade-in-up">
            <!-- Mobile Logo -->
            <div class="text-center d-lg-none mb-4">
              <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="mobile-logo-lux">
            </div>

            <!-- Tab Switcher Lux -->
            <div class="lux-tab-nav mb-5">
              <button 
                class="tab-btn" 
                :class="{ active: isLogin }" 
                @click="isLogin = true"
              >
                ĐĂNG NHẬP
              </button>
              <button 
                class="tab-btn" 
                :class="{ active: !isLogin }" 
                @click="isLogin = false"
              >
                ĐĂNG KÝ
              </button>
              <div class="tab-slider" :style="{ left: isLogin ? '4px' : 'calc(50% + 0px)' }"></div>
            </div>

            <!-- Tab Content Wrapper with Fixed Min-Height -->
            <div class="lux-form-content-wrapper">
              <!-- Login Section -->
              <Transition name="lux-fade" mode="out-in">
                <div v-if="isLogin" key="login" class="form-container">
                  <div class="text-center mb-4">
                    <h4 class="fw-800 text-main mb-1">Mừng Bạn Trở Lại</h4>
                    <p class="text-muted smaller ls-wide">Tiến vào không gian mua sắm đặc quyền</p>
                  </div>

                  <form @submit.prevent="handleLogin" class="lux-form">
                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Tên Đăng Nhập / Email</label>
                      <div class="input-wrapper">
                        <i class="bi bi-person icon"></i>
                        <input 
                          type="text" 
                          v-model="loginData.username" 
                          placeholder="john.doe@example.com"
                          required
                        >
                      </div>
                    </div>

                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Mật Khẩu</label>
                      <div class="input-wrapper">
                        <i class="bi bi-lock icon"></i>
                        <input 
                          :type="showPassword ? 'text' : 'password'" 
                          v-model="loginData.password" 
                          placeholder="••••••••"
                          required
                        >
                        <button type="button" class="toggle-pass" @click="showPassword = !showPassword">
                          <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                      <div class="d-flex justify-content-end mt-2">
                        <router-link to="/forgot-password" class="forgot-link">Quên mật khẩu?</router-link>
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      class="lux-btn-primary w-100 mb-4"
                      :disabled="isLoading"
                    >
                      <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ isLoading ? 'ĐANG XÁC THỰC...' : 'TIẾN VÀO HỆ THỐNG' }}
                    </button>

                    <div class="lux-divider mb-4">
                      <span>HOẶC TIẾP TỤC VỚI</span>
                    </div>

                    <button 
                      type="button" 
                      class="lux-btn-google w-100"
                      @click="handleGoogleLogin"
                    >
                      <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="google" class="me-2">
                      GOOGLE ACCOUNT
                    </button>
                  </form>
                </div>

                <!-- Register Section -->
                <div v-else key="register" class="form-container">
                  <div class="text-center mb-4">
                    <h4 class="fw-800 text-main mb-1">Gia Nhập Đặc Quyền</h4>
                    <p class="text-muted smaller ls-wide">Khám phá vũ trụ thời trang thượng lưu</p>
                  </div>

                  <form @submit.prevent="isOtpSent ? handleRegister() : handleSendOtp()" class="lux-form">
                    <div v-if="!isOtpSent">
                      <div class="row g-3 mb-3">
                        <div class="col-6">
                        <div class="lux-input-group">
                          <label class="lux-label">Họ</label>
                          <input type="text" v-model="registerData.firstName" placeholder="Nguyễn" required>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="lux-input-group">
                          <label class="lux-label">Tên</label>
                          <input type="text" v-model="registerData.lastName" placeholder="An" required>
                        </div>
                      </div>
                    </div>

                    <div class="lux-input-group mb-3">
                      <label class="lux-label">Tên Đăng Nhập</label>
                      <input type="text" v-model="registerData.username" placeholder="nguyenan99" required>
                    </div>

                    <div class="lux-input-group mb-3">
                      <label class="lux-label">Địa Chỉ Email</label>
                      <input type="email" v-model="registerData.email" placeholder="an.nguyenvn@gmail.com" required>
                    </div>

                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Mật Khẩu</label>
                      <input type="password" v-model="registerData.password" placeholder="Tối thiểu 6 ký tự" minlength="6" required>
                    </div>

                    
                      <button 
                        type="submit" 
                        class="lux-btn-primary w-100 mb-4"
                        :disabled="isLoading"
                      >
                        {{ isLoading ? 'ĐANG XỬ LÝ...' : 'GỬI MÃ XÁC NHẬN OTP' }}
                      </button>

                      <div class="lux-divider mb-4">
                        <span>HOẶC ĐĂNG KÝ QUA</span>
                      </div>

                      <button 
                        type="button" 
                        class="lux-btn-google w-100"
                        @click="handleGoogleLogin"
                      >
                        <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="google" class="me-2">
                        GOOGLE ACCOUNT
                      </button>
                    </div>

                    <!-- OTP verification div -->
                    <div v-else class="animate-fade-in-up">
                      <div class="alert alert-info border-0 bg-light text-center mb-4">
                        <i class="bi bi-envelope-check fs-4 d-block mb-2 text-primary"></i>
                        <span class="x-small fw-800 ls-wide text-uppercase d-block mb-1">KIỂM TRA EMAIL</span>
                        <p class="smaller text-muted mb-0">Mã kích hoạt đã được gửi tới<br><strong class="text-main">{{ registerData.email }}</strong></p>
                      </div>

                      <div class="lux-input-group mb-4">
                        <label class="lux-label text-center d-block">Mã Xác Nhận OTP</label>
                        <input type="text" v-model="otpCode" placeholder="Nhập mã 6 chữ số" required class="text-center fw-800 fs-5 ls-widest" maxlength="6">
                      </div>

                      <div class="d-flex gap-3 mb-4">
                        <button 
                          type="button" 
                          class="lux-btn-google flex-grow-0"
                          @click="isOtpSent = false"
                          :disabled="isLoading"
                        >
                          <i class="bi bi-arrow-left"></i>
                        </button>
                        <button 
                          type="submit" 
                          class="lux-btn-primary flex-grow-1 m-0"
                          :disabled="isLoading"
                        >
                          {{ isLoading ? 'ĐANG XỬ LÝ...' : 'TẠO TÀI KHOẢN' }}
                        </button>
                      </div>

                      <div class="text-center mt-3">
                         <button type="button" class="btn btn-link text-muted x-small text-decoration-none fw-800 ls-wide py-0" @click="handleSendOtp" :disabled="isLoading">GỬI LẠI MÃ</button>
                      </div>
                    </div>
                  </form>
                </div>
              </Transition>
            </div>
          </div>
          
          <p class="mt-5 text-muted x-small ls-widest text-uppercase fw-600 opacity-50">© 2026 SUNNY LUXURY CONCEPT STORE</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../../services/authService';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const { setUser } = useStore();
const router = useRouter();

const isLogin = ref(true);
const isLoading = ref(false);
const showPassword = ref(false);
const isOtpSent = ref(false);
const otpCode = ref('');

const loginData = reactive({
  username: '',
  password: ''
});

const registerData = reactive({
  username: '',
  email: '',
  password: '',
  firstName: '',
  lastName: ''
});

const handleLogin = async () => {
  isLoading.value = true;
  try {
    const response = await authService.login(loginData);
    
    if (response.user) {
      setUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });

    Toast.fire({
      icon: 'success',
      title: 'Xác thực thành công!'
    });

    if (response.user?.role === 'ADMIN') {
        await router.push('/admin/dashboard');
    } else if (response.user?.role === 'STAFF') {
        await router.push('/staff/orders');
    } else {
        // Navigate to the return url or home and force a page reload to ensure all components sync with new user state
        const redirectPath = localStorage.getItem('redirectAfterLogin') || '/';
        localStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectPath;
    }
  } catch (error) {
    Swal.fire({
      title: 'LỖI TRUY CẬP',
      text: error.message || 'Thông tin đăng nhập không chính xác hoặc tài khoản đã bị khoá.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a',
      background: '#fff',
      customClass: {
        popup: 'lux-swal-popup',
        confirmButton: 'lux-swal-btn'
      }
    });
  } finally {
    isLoading.value = false;
  }
};

const handleSendOtp = async () => {
  isLoading.value = true;
  try {
    await authService.sendRegisterOtp(registerData);
    isOtpSent.value = true;
    Swal.fire({
      title: 'ĐÃ GỬI MÃ',
      text: 'Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.',
      icon: 'info',
      confirmButtonColor: '#1a1a1a'
    });
  } catch (error) {
    Swal.fire({
      title: 'LỖI',
      text: error.message || 'Không thể gửi mã xác nhận. Vui lòng kiểm tra lại email.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleRegister = async () => {
  if (!otpCode.value || otpCode.value.trim().length === 0) {
     Swal.fire({ icon: 'warning', title: 'Thiếu thông tin', text: 'Vui lòng nhập mã OTP', confirmButtonColor: '#1a1a1a' });
     return;
  }

  isLoading.value = true;
  try {
    await authService.register({ ...registerData, otp: otpCode.value.trim() });
    
    Swal.fire({
      title: 'THÀNH CÔNG',
      text: 'Tài khoản của bạn đã được tạo. Hãy gia nhập thế giới Sunny.',
      icon: 'success',
      confirmButtonColor: '#1a1a1a'
    });

    isLogin.value = true;
    isOtpSent.value = false;
    otpCode.value = '';
    // reset form
    registerData.username = '';
    registerData.email = '';
    registerData.password = '';
    registerData.firstName = '';
    registerData.lastName = '';
  } catch (error) {
    Swal.fire({
      title: 'LỖI ĐĂNG KÝ',
      text: error.message || 'Hệ thống đang bận, vui lòng thử lại sau.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleGoogleLogin = () => {
  window.location.href = 'http://localhost:8080/oauth2/authorization/google';
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;700;800&display=swap');

.auth-lux-wrapper {
  font-family: 'Plus Jakarta Sans', sans-serif;
  min-height: 100vh;
  position: relative;
  background: #0f0f0f;
}

.lux-bg-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(#ffffff10 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.3;
}

.lux-bg-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 20% 30%, #1a1a1a 0%, #000 100%);
}

/* Branding Side */
.lux-logo-main {
  height: 120px;
  filter: brightness(0) invert(1);
  position: relative;
  z-index: 2;
}

.logo-glow {
  position: absolute;
  top: 50%;
  left: 0;
  transform: translate(-30%, -50%);
  width: 200px;
  height: 200px;
  background: rgba(255, 215, 0, 0.1);
  filter: blur(80px);
  z-index: 1;
}

.text-accent-gold {
  color: #d4af37;
  background: linear-gradient(135deg, #d4af37 0%, #f9f295 50%, #b8860b 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.lux-lead {
  font-size: 1.15rem;
  font-weight: 300;
  line-height: 1.8;
  color: rgba(255,255,255,0.7);
  letter-spacing: 0.02em;
}

.lux-feature-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.lux-feature-item {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  color: white;
}

.lux-feature-item .icon-wrap {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: #d4af37;
}

/* Auth Card Lux */
.auth-card-lux {
  width: 100%;
  max-width: 480px;
  padding: 3.5rem;
  border-radius: 40px;
  position: relative;
  z-index: 5;
}

.glass-morph {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  box-shadow: 0 40px 100px rgba(0,0,0,0.5);
  border: 1px solid rgba(255,255,255,1);
}

.lux-form-content-wrapper {
  min-height: 520px;
  display: flex;
  flex-direction: column;
}

.mobile-logo-lux { height: 70px; margin-bottom: 2rem; }

.lux-tab-nav {
  display: flex;
  background: #f0f0f0;
  padding: 4px;
  border-radius: 20px;
  position: relative;
}

.tab-btn {
  flex: 1;
  border: none;
  background: transparent;
  padding: 12px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #888;
  transition: all 0.4s;
  z-index: 2;
  position: relative;
}

.tab-btn.active { color: #000; }

.tab-slider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  width: calc(50% - 4px);
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  z-index: 1;
}

/* Form Styling */
.lux-label {
  display: block;
  font-size: 0.65rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.8rem;
  color: #1a1a1a;
  opacity: 0.6;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper .icon {
  position: absolute;
  left: 1.25rem;
  font-size: 1.1rem;
  color: #adb5bd;
}

.input-wrapper input, .lux-input-group input {
  width: 100%;
  padding: 1rem 1.25rem;
  border: 1.5px solid #eee;
  border-radius: 14px;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.3s;
  background: #fafafa;
}

.input-wrapper input { padding-left: 3.2rem; }

.input-wrapper input:focus, .lux-input-group input:focus {
  outline: none;
  border-color: #000;
  background: white;
  box-shadow: 0 0 0 4px rgba(0,0,0,0.02);
}

.toggle-pass {
  position: absolute;
  right: 1.25rem;
  border: none;
  background: transparent;
  color: #adb5bd;
}

.forgot-link {
  font-size: 0.7rem;
  font-weight: 700;
  color: #888;
  text-decoration: none;
  transition: color 0.3s;
}

.forgot-link:hover { color: #000; }

.lux-btn-primary {
  background: #000;
  color: white;
  border: none;
  padding: 1.1rem;
  border-radius: 16px;
  font-weight: 800;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  transition: all 0.3s;
}

.lux-btn-primary:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 15px 30px rgba(0,0,0,0.2);
  background: #222;
}

.lux-divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #adb5bd;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.15em;
}

.lux-divider::before, .lux-divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #eee;
}

.lux-divider span { padding: 0 15px; }

.lux-btn-google {
  background: white;
  border: 1.5px solid #eee;
  padding: 0.9rem;
  border-radius: 16px;
  font-weight: 800;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.lux-btn-google img { height: 18px; }

.lux-btn-google:hover {
  background: #f8f9fa;
  border-color: #ddd;
  transform: translateY(-2px);
}

/* Animations */
.animate-slide-right {
  animation: slideRight 1s cubic-bezier(0.165, 0.84, 0.44, 1);
}

@keyframes slideRight {
  from { opacity: 0; transform: translateX(-50px); }
  to { opacity: 1; transform: translateX(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 1s cubic-bezier(0.165, 0.84, 0.44, 1);
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(50px); }
  to { opacity: 1; transform: translateY(0); }
}

.lux-fade-enter-active, .lux-fade-leave-active {
  transition: all 0.4s ease;
}

.lux-fade-enter-from { opacity: 0; transform: translateX(20px); }
.lux-fade-leave-to { opacity: 0; transform: translateX(-20px); }

.fw-900 { font-weight: 900; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.04em; }
.ls-wide { letter-spacing: 0.05em; }
.ls-widest { letter-spacing: 0.2em; }
.smaller { font-size: 0.8rem; }
.x-small { font-size: 0.7rem; }
.text-main { color: #1a1a1a; }
</style>

