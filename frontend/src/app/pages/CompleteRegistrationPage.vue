<template>
  <div class="complete-registration-page">
    <div class="glass-container">
      <div class="form-card animate-fade-in">
        <div class="text-center mb-4">
          <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" color="white" class="logo mb-3">
          <h2 class="fw-bold text-gradient">Hoàn tất đăng ký</h2>
          <p class="text-muted">Chào mừng <strong>{{ userData.firstName }}</strong>! Vui lòng thiết lập mật khẩu cho tài khoản của bạn để sử dụng cho các lần đăng nhập sau (nếu không dùng Google).</p>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="form-floating mb-3">
            <input 
              type="password" 
              class="form-control" 
              id="password" 
              v-model="password" 
              placeholder="Mật khẩu mới"
              required
              minlength="6"
            >
            <label for="password">
              <i class="bi bi-lock-fill me-2"></i>Mật khẩu mới
            </label>
          </div>

          <div class="form-floating mb-4">
            <input 
              type="password" 
              class="form-control" 
              id="confirmPassword" 
              v-model="confirmPassword" 
              placeholder="Xác nhận mật khẩu"
              required
            >
            <label for="confirmPassword">
              <i class="bi bi-shield-lock-fill me-2"></i>Xác nhận mật khẩu
            </label>
            <div v-if="passwordError" class="text-danger small mt-1">
              {{ passwordError }}
            </div>
          </div>

          <button 
            type="submit" 
            class="btn btn-primary btn-lg w-100"
            :disabled="isLoading || !!passwordError || !password"
          >
            <span v-if="isLoading">
              <span class="spinner-border spinner-border-sm me-2" role="status"></span>
              Đang lưu...
            </span>
            <span v-else>
              <i class="bi bi-check-circle-fill me-2"></i>Hoàn tất đăng ký
            </span>
          </button>
        </form>

        <div class="text-center mt-4">
          <button @click="handleSkip" class="btn btn-link text-decoration-none text-muted small">
            Để sau (Tôi sẽ dùng Google cho các lần sau)
          </button>
        </div>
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
      
      // Nếu user đã có mật khẩu rồi thì không cần ở trang này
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
      // Cập nhật lại user trong store
      const userResponse = await authService.getCurrentUser();
      setUser(userResponse.user);
      localStorage.setItem('user', JSON.stringify(userResponse.user));

      await Swal.fire({
        title: 'Thành công!',
        text: 'Mật khẩu của bạn đã được thiết lập thành công.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });

      router.push('/');
    }
  } catch (error) {
    Swal.fire({
      title: 'Lỗi',
      text: error.message || 'Không thể thiết lập mật khẩu!',
      icon: 'error',
      confirmButtonColor: '#8B4513'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleSkip = async () => {
    // Nếu skip thì vẫn lưu user vào store và về home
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
@import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css');

.complete-registration-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #CD853F 100%);
  padding: 20px;
}

.glass-container {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 40px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  width: 100%;
  max-width: 500px;
}

.form-card {
  background: white;
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

.logo {
  height: 100px;
  object-fit: contain;
  filter: drop-shadow(0 5px 10px rgba(0,0,0,0.1));
}

.text-gradient {
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 800;
}

.form-floating > .form-control {
  border-radius: 12px;
  border: 2px solid #e9ecef;
  transition: all 0.3s ease;
}

.form-floating > .form-control:focus {
  border-color: #8B4513;
  box-shadow: 0 0 0 0.25rem rgba(139, 69, 19, 0.15);
}

.btn-primary {
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
  border: none;
  border-radius: 12px;
  padding: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(139, 69, 19, 0.4);
}

.btn-link {
  color: #8B4513;
  font-weight: 500;
}

.animate-fade-in {
  animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
