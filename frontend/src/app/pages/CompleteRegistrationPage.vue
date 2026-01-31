<template>
  <div class="complete-lux-wrapper overflow-hidden">
    <div class="lux-bg-pattern"></div>
    <div class="lux-bg-gradient"></div>

    <div class="container d-flex align-items-center justify-content-center min-vh-100 p-4">
      <div class="complete-card-lux glass-morph-dark animate-fade-in-up">
        <div class="text-center mb-5">
          <div class="logo-cluster mb-4">
            <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="lux-logo-complete">
          </div>
          <h2 class="fw-900 text-white mb-2 ls-tight">Hoàn Tất <span class="text-accent-gold">Đặc Quyền</span></h2>
          <p class="lux-description">Chào mừng <strong>{{ userData.firstName }}</strong>! Thiết lập mật khẩu bảo mật để hoàn thiện hồ sơ thành viên độc bản của bạn.</p>
        </div>

        <form @submit.prevent="handleSubmit" class="lux-form-complete">
          <div class="lux-input-group-dark mb-4">
            <label class="lux-label-light">Mật Khẩu Mới</label>
            <div class="input-wrapper-dark">
              <i class="bi bi-shield-lock-fill icon"></i>
              <input 
                :type="showPassword ? 'text' : 'password'" 
                v-model="password" 
                placeholder="••••••••"
                required
                minlength="6"
              >
              <button type="button" class="toggle-pass-light" @click="showPassword = !showPassword">
                <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
          </div>

          <div class="lux-input-group-dark mb-5">
            <label class="lux-label-light">Xác Nhận Mật Khẩu</label>
            <div class="input-wrapper-dark">
              <i class="bi bi-shield-check-fill icon"></i>
              <input 
                :type="showPassword ? 'text' : 'password'" 
                v-model="confirmPassword" 
                placeholder="••••••••"
                required
              >
            </div>
            <Transition name="lux-shake">
              <div v-if="passwordError" class="error-pill mt-3">
                <i class="bi bi-exclamation-circle-fill me-2"></i>{{ passwordError }}
              </div>
            </Transition>
          </div>

          <button 
            type="submit" 
            class="lux-btn-gold w-100 mb-3"
            :disabled="isLoading || !!passwordError || !password"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
            {{ isLoading ? 'ĐANG CẬP NHẬT...' : 'HOÀN TẤT THIẾT LẬP' }}
          </button>

          <div class="text-center mt-4">
            <button @click="handleSkip" type="button" class="lux-skip-btn">
              THIẾT LẬP SAU <i class="bi bi-chevron-right ms-1"></i>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../../services/authService';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const router = useRouter();
const { setUser } = useStore();

const isLoading = ref(false);
const showPassword = ref(false);
const password = ref('');
const confirmPassword = ref('');
const userData = reactive({
  firstName: '',
  lastName: '',
  email: ''
});

const passwordError = computed(() => {
  if (confirmPassword.value && password.value !== confirmPassword.value) {
    return 'Mật khẩu xác nhận không khớp!';
  }
  return '';
});

onMounted(async () => {
  try {
    const response = await authService.getCurrentUser();
    if (response.user) {
      Object.assign(userData, response.user);
      if (response.user.hasPassword) {
        router.push('/');
      }
    } else {
      router.push('/login');
    }
  } catch (error) {
    console.error('Error fetching user:', error);
    router.push('/login');
  }
});

const handleSubmit = async () => {
  if (password.value !== confirmPassword.value) return;

  isLoading.value = true;
  try {
    const response = await authService.setPassword(password.value);
    
    if (response.success) {
      const userResponse = await authService.getCurrentUser();
      setUser(userResponse.user);
      localStorage.setItem('user', JSON.stringify(userResponse.user));

      await Swal.fire({
        title: 'THÀNH CÔNG',
        text: 'Mật khẩu bảo mật đã được thiết lập thành công.',
        icon: 'success',
        confirmButtonColor: '#1a1a1a'
      });

      router.push('/');
    }
  } catch (error) {
    Swal.fire({
      title: 'LỖI HỆ THỐNG',
      text: error.message || 'Không thể thiết lập mật khẩu lúc này.',
      icon: 'error',
      confirmButtonColor: '#1a1a1a'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleSkip = async () => {
    try {
        const response = await authService.getCurrentUser();
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        router.push('/');
    } catch (error) {
        router.push('/login');
    }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;700;800&display=swap');

.complete-lux-wrapper {
  font-family: 'Plus Jakarta Sans', sans-serif;
  min-height: 100vh;
  position: relative;
  background: #000;
}

.lux-bg-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(#ffffff0a 1px, transparent 1px);
  background-size: 50px 50px;
}

.lux-bg-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, #1a1a1a 0%, #000 100%);
}

.complete-card-lux {
  width: 100%;
  max-width: 520px;
  padding: 4rem;
  border-radius: 40px;
  position: relative;
  z-index: 5;
}

.glass-morph-dark {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 50px 100px rgba(0,0,0,0.8);
}

.lux-logo-complete {
  height: 90px;
  filter: brightness(0) invert(1);
}

.text-accent-gold {
  color: #d4af37;
  background: linear-gradient(135deg, #d4af37 0%, #f9f295 50%, #b8860b 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.lux-description {
  color: rgba(255,255,255,0.6);
  font-size: 0.9rem;
  font-weight: 300;
  line-height: 1.6;
}

.lux-label-light {
  display: block;
  font-size: 0.65rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  margin-bottom: 0.8rem;
  color: rgba(255,255,255,0.5);
}

.input-wrapper-dark {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper-dark .icon {
  position: absolute;
  left: 1.25rem;
  font-size: 1.1rem;
  color: rgba(255,255,255,0.3);
}

.input-wrapper-dark input {
  width: 100%;
  padding: 1.1rem 1.25rem 1.1rem 3.5rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  color: white;
  font-weight: 600;
  transition: all 0.3s;
}

.input-wrapper-dark input:focus {
  outline: none;
  background: rgba(255,255,255,0.08);
  border-color: #d4af37;
  box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.1);
}

.toggle-pass-light {
  position: absolute;
  right: 1.25rem;
  border: none;
  background: transparent;
  color: rgba(255,255,255,0.3);
}

.error-pill {
  background: rgba(220, 53, 69, 0.1);
  color: #ff4d4f;
  padding: 0.8rem 1.2rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid rgba(220, 53, 69, 0.2);
}

.lux-btn-gold {
  background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%);
  color: #000;
  border: none;
  padding: 1.2rem;
  border-radius: 18px;
  font-weight: 950;
  font-size: 0.9rem;
  letter-spacing: 0.05em;
  transition: all 0.3s;
  box-shadow: 0 10px 20px rgba(184, 134, 11, 0.2);
}

.lux-btn-gold:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(184, 134, 11, 0.4);
  filter: brightness(1.1);
}

.lux-btn-gold:disabled {
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.3);
  box-shadow: none;
}

.lux-skip-btn {
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.4);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  transition: all 0.3s;
}

.lux-skip-btn:hover {
  color: white;
  letter-spacing: 0.15em;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 1.2s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.lux-shake-enter-active {
  animation: shake 0.5s;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

.fw-900 { font-weight: 900; }
.ls-tight { letter-spacing: -0.04em; }
</style>

