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
            <h1 class="display-3 fw-900 text-white mb-3 ls-tight">Khôi Phục <br><span class="text-accent-gold">Quyền Truy Cập</span></h1>
            <p class="lux-lead mb-5">Hệ thống bảo mật đa lớp với xác thực OTP qua email <br>giúp bạn lấy lại quyền truy cập một cách an toàn.</p>
            
            <div class="lux-feature-list">
              <div class="lux-feature-item">
                <div class="icon-wrap"><i class="bi bi-shield-check-fill"></i></div>
                <div>
                  <h6 class="mb-0 fw-800">Xác Thực OTP</h6>
                  <p class="x-small mb-0 opacity-75">Mã bảo mật 6 chữ số được gửi qua email.</p>
                </div>
              </div>
              <div class="lux-feature-item">
                <div class="icon-wrap"><i class="bi bi-key-fill"></i></div>
                <div>
                  <h6 class="mb-0 fw-800">Mật Khẩu Mới</h6>
                  <p class="x-small mb-0 opacity-75">Đặt lại mật khẩu mạnh mẽ cho tài khoản.</p>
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

            <!-- Progress Indicator -->
            <div class="progress-indicator mb-5">
              <div class="step" :class="{ active: step >= 1, completed: step > 1 }">
                <div class="step-circle">1</div>
                <span class="step-label">Email</span>
              </div>
              <div class="step-line" :class="{ active: step > 1 }"></div>
              <div class="step" :class="{ active: step >= 2, completed: step > 2 }">
                <div class="step-circle">2</div>
                <span class="step-label">OTP</span>
              </div>
              <div class="step-line" :class="{ active: step > 2 }"></div>
              <div class="step" :class="{ active: step >= 3 }">
                <div class="step-circle">3</div>
                <span class="step-label">Mật khẩu</span>
              </div>
            </div>

            <div class="lux-form-content-wrapper">
              <!-- Step 1: Email Input -->
              <Transition name="lux-fade" mode="out-in">
                <div v-if="step === 1" key="email" class="form-container">
                  <div class="text-center mb-4">
                    <h4 class="fw-800 text-main mb-1">Quên Mật Khẩu?</h4>
                    <p class="text-muted smaller ls-wide">Nhập email để nhận mã xác thực OTP</p>
                  </div>

                  <form @submit.prevent="sendOtp" class="lux-form">
                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Địa Chỉ Email</label>
                      <div class="input-wrapper">
                        <i class="bi bi-envelope icon"></i>
                        <input 
                          type="email" 
                          v-model="email" 
                          placeholder="nguyenan@example.com"
                          required
                        >
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      class="lux-btn-primary w-100 mb-3"
                      :disabled="isLoading"
                    >
                      <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ isLoading ? 'ĐANG GỬI...' : 'GỬI MÃ OTP' }}
                    </button>

                    <router-link to="/login" class="lux-link-back">
                      <i class="bi bi-arrow-left me-2"></i>Quay lại đăng nhập
                    </router-link>
                  </form>
                </div>

                <!-- Step 2: OTP Verification -->
                <div v-else-if="step === 2" key="otp" class="form-container">
                  <div class="text-center mb-4">
                    <h4 class="fw-800 text-main mb-1">Xác Thực OTP</h4>
                    <p class="text-muted smaller ls-wide">Mã đã được gửi đến <strong>{{ email }}</strong></p>
                  </div>

                  <form @submit.prevent="verifyOtp" class="lux-form">
                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Mã OTP (6 chữ số)</label>
                      <div class="input-wrapper">
                        <i class="bi bi-shield-lock icon"></i>
                        <input 
                          type="text" 
                          v-model="otp" 
                          placeholder="123456"
                          maxlength="6"
                          pattern="[0-9]{6}"
                          required
                        >
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      class="lux-btn-primary w-100 mb-3"
                      :disabled="isLoading"
                    >
                      <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ isLoading ? 'ĐANG XÁC THỰC...' : 'XÁC NHẬN OTP' }}
                    </button>

                    <div class="text-center">
                      <button 
                        type="button" 
                        class="lux-link-resend"
                        @click="resendOtp"
                        :disabled="isLoading"
                      >
                        <i class="bi bi-arrow-clockwise me-1"></i>Gửi lại mã OTP
                      </button>
                    </div>
                  </form>
                </div>

                <!-- Step 3: New Password -->
                <div v-else key="password" class="form-container">
                  <div class="text-center mb-4">
                    <h4 class="fw-800 text-main mb-1">Đặt Mật Khẩu Mới</h4>
                    <p class="text-muted smaller ls-wide">Tạo mật khẩu mạnh để bảo vệ tài khoản</p>
                  </div>

                  <form @submit.prevent="resetPassword" class="lux-form">
                    <div class="lux-input-group mb-3">
                      <label class="lux-label">Mật Khẩu Mới</label>
                      <div class="input-wrapper">
                        <i class="bi bi-key icon"></i>
                        <input 
                          :type="showPassword ? 'text' : 'password'" 
                          v-model="newPassword" 
                          placeholder="Tối thiểu 6 ký tự"
                          minlength="6"
                          required
                        >
                        <button type="button" class="toggle-pass" @click="showPassword = !showPassword">
                          <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                    </div>

                    <div class="lux-input-group mb-4">
                      <label class="lux-label">Xác Nhận Mật Khẩu</label>
                      <div class="input-wrapper">
                        <i class="bi bi-key icon"></i>
                        <input 
                          :type="showPassword ? 'text' : 'password'" 
                          v-model="confirmPassword" 
                          placeholder="Nhập lại mật khẩu"
                          minlength="6"
                          required
                        >
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      class="lux-btn-primary w-100"
                      :disabled="isLoading || newPassword !== confirmPassword"
                    >
                      <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ isLoading ? 'ĐANG CẬP NHẬT...' : 'ĐẶT LẠI MẬT KHẨU' }}
                    </button>

                    <div v-if="newPassword && confirmPassword && newPassword !== confirmPassword" class="text-danger text-center mt-2 x-small">
                      Mật khẩu xác nhận không khớp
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
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../../services/authService';
import Swal from 'sweetalert2';

const router = useRouter();

const step = ref(1);
const email = ref('');
const otp = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const isLoading = ref(false);
const showPassword = ref(false);

const sendOtp = async () => {
  isLoading.value = true;
  try {
    await authService.forgotPassword(email.value);
    
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });

    Toast.fire({
      icon: 'success',
      title: 'Mã OTP đã được gửi đến email của bạn!'
    });

    step.value = 2;
  } catch (error) {
    Swal.fire({
      title: 'LỖI',
      text: error.message || 'Không thể gửi mã OTP. Vui lòng kiểm tra email.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const verifyOtp = async () => {
  isLoading.value = true;
  try {
    await authService.verifyOtp(email.value, otp.value);
    
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true
    });

    Toast.fire({
      icon: 'success',
      title: 'Mã OTP hợp lệ!'
    });

    step.value = 3;
  } catch (error) {
    Swal.fire({
      title: 'LỖI XÁC THỰC',
      text: error.message || 'Mã OTP không đúng. Vui lòng thử lại.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const resetPassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    Swal.fire({
      title: 'LỖI',
      text: 'Mật khẩu xác nhận không khớp!',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
    return;
  }

  isLoading.value = true;
  try {
    await authService.resetPassword(email.value, otp.value, newPassword.value);
    
    Swal.fire({
      title: 'THÀNH CÔNG',
      text: 'Mật khẩu đã được đặt lại thành công! Hãy đăng nhập với mật khẩu mới.',
      icon: 'success',
      confirmButtonColor: '#1a1a1a'
    });

    router.push('/login');
  } catch (error) {
    Swal.fire({
      title: 'LỖI',
      text: error.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const resendOtp = async () => {
  otp.value = ''; // Clear current OTP
  await sendOtp();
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

/* Auth Card */
.auth-card-lux {
  width: 100%;
  max-width: 520px;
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

.mobile-logo-lux { 
  height: 70px; 
  margin-bottom: 2rem; 
}

/* Progress Indicator */
.progress-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.step-circle {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #f0f0f0;
  border: 2px solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.9rem;
  color: #aaa;
  transition: all 0.4s;
}

.step.active .step-circle {
  background: #000;
  border-color: #000;
  color: white;
  transform: scale(1.1);
}

.step.completed .step-circle {
  background: #28a745;
  border-color: #28a745;
  color: white;
}

.step-label {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #aaa;
}

.step.active .step-label {
  color: #000;
}

.step-line {
  width: 60px;
  height: 2px;
  background: #ddd;
  transition: all 0.4s;
  margin: 0 -10px;
  margin-bottom: 1.5rem;
}

.step-line.active {
  background: #000;
}

/* Form */
.lux-form-content-wrapper {
  min-height: 420px;
  display: flex;
  flex-direction: column;
}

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

.input-wrapper input { 
  padding-left: 3.2rem; 
}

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
  cursor: pointer;
}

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

.lux-btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.lux-link-back, .lux-link-resend {
  display: inline-block;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: #888;
  text-decoration: none;
  transition: color 0.3s;
  background: none;
  border: none;
  cursor: pointer;
}

.lux-link-back:hover, .lux-link-resend:hover {
  color: #000;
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

.lux-fade-enter-from { 
  opacity: 0; 
  transform: translateX(20px); 
}

.lux-fade-leave-to { 
  opacity: 0; 
  transform: translateX(-20px); 
}

.fw-900 { font-weight: 900; }
.fw-800 { font-weight: 800; }
.fw-600 { font-weight: 600; }
.ls-tight { letter-spacing: -0.04em; }
.ls-wide { letter-spacing: 0.05em; }
.ls-widest { letter-spacing: 0.2em; }
.smaller { font-size: 0.8rem; }
.x-small { font-size: 0.7rem; }
.text-main { color: #1a1a1a; }
</style>
