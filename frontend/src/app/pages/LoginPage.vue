<template>
  <div class="auth-page">
    <div class="container-fluid min-vh-100">
      <div class="row min-vh-100">
        <!-- Left Side - Branding -->
        <div class="col-lg-6 d-none d-lg-flex bg-gradient-primary align-items-center justify-content-center p-5">
          <div class="text-center text-white">
            <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="brand-logo mb-4">
            <h1 class="display-4 fw-bold mb-3">Chào mừng đến với Sunny</h1>
            <p class="lead mb-4">Nền tảng thương mại điện tử hiện đại và đáng tin cậy</p>
            <div class="features mt-5">
              <div class="feature-item mb-3">
                <i class="bi bi-shield-check fs-1 mb-2"></i>
                <p>Bảo mật cao</p>
              </div>
              <div class="feature-item mb-3">
                <i class="bi bi-truck fs-1 mb-2"></i>
                <p>Giao hàng nhanh chóng</p>
              </div>
              <div class="feature-item">
                <i class="bi bi-star-fill fs-1 mb-2"></i>
                <p>Sản phẩm chất lượng</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side - Form -->
        <div class="col-lg-6 d-flex align-items-center justify-content-center p-4">
          <div class="auth-form-container w-100" style="max-width: 450px;">
            <!-- Logo for Mobile -->
            <div class="text-center d-lg-none mb-4">
              <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="mobile-logo">
            </div>

            <!-- Tab Navigation -->
            <ul class="nav nav-pills nav-fill mb-4" role="tablist">
              <li class="nav-item" role="presentation">
                <button 
                  class="nav-link active" 
                  id="login-tab" 
                  data-bs-toggle="pill" 
                  data-bs-target="#login-pane" 
                  type="button" 
                  role="tab"
                  @click="isLogin = true"
                >
                  <i class="bi bi-box-arrow-in-right me-2"></i>Đăng nhập
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button 
                  class="nav-link" 
                  id="register-tab" 
                  data-bs-toggle="pill" 
                  data-bs-target="#register-pane" 
                  type="button" 
                  role="tab"
                  @click="isLogin = false"
                >
                  <i class="bi bi-person-plus me-2"></i>Đăng ký
                </button>
              </li>
            </ul>

            <!-- Tab Content -->
            <div class="tab-content">
              <!-- Login Form -->
              <div class="tab-pane fade show active" id="login-pane" role="tabpanel">
                <div class="text-center mb-4">
                  <h3 class="fw-bold">Chào mừng bạn quay lại!</h3>
                  <p class="text-muted">Đăng nhập để tiếp tục mua sắm</p>
                </div>

                <form @submit.prevent="handleLogin">
                  <div class="form-floating mb-3">
                    <input 
                      type="text" 
                      class="form-control" 
                      id="login-username" 
                      v-model="loginData.username" 
                      placeholder="Username"
                      required
                    >
                    <label for="login-username">
                      <i class="bi bi-person me-2"></i>Tên đăng nhập hoặc Email
                    </label>
                  </div>

                  <div class="form-floating mb-3">
                    <input 
                      type="password" 
                      class="form-control" 
                      id="login-password" 
                      v-model="loginData.password" 
                      placeholder="Password"
                      required
                    >
                    <label for="login-password">
                      <i class="bi bi-lock me-2"></i>Mật khẩu
                    </label>
                  </div>

                  <div class="d-flex justify-content-end mb-3">
                    <a href="#" class="text-decoration-none text-muted small">
                      <i class="bi bi-question-circle me-1"></i>Quên mật khẩu?
                    </a>
                  </div>

                  <button 
                    type="submit" 
                    class="btn btn-primary btn-lg w-100 mb-3"
                    :disabled="isLoading"
                  >
                    <span v-if="isLoading">
                      <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                      Đang xử lý...
                    </span>
                    <span v-else>
                      <i class="bi bi-box-arrow-in-right me-2"></i>Đăng Nhập
                    </span>
                  </button>

                  <!-- Divider -->
                  <div class="divider my-4">
                    <span class="divider-text">hoặc</span>
                  </div>

                  <!-- Google Login -->
                  <button 
                    type="button" 
                    class="btn btn-outline-secondary btn-lg w-100 btn-google"
                    @click="handleGoogleLogin"
                  >
                    <svg class="google-icon me-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24" height="24">
                      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                    </svg>
                    Đăng nhập với Google
                  </button>
                </form>
              </div>

              <!-- Register Form -->
              <div class="tab-pane fade" id="register-pane" role="tabpanel">
                <div class="text-center mb-4">
                  <h3 class="fw-bold">Tạo tài khoản mới</h3>
                  <p class="text-muted">Trở thành thành viên của Sunny</p>
                </div>

                <form @submit.prevent="handleRegister">
                  <div class="row g-3 mb-3">
                    <div class="col-md-6">
                      <div class="form-floating">
                        <input 
                          type="text" 
                          class="form-control" 
                          id="register-firstname" 
                          v-model="registerData.firstName" 
                          placeholder="First name"
                          required
                        >
                        <label for="register-firstname">Họ</label>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="form-floating">
                        <input 
                          type="text" 
                          class="form-control" 
                          id="register-lastname" 
                          v-model="registerData.lastName" 
                          placeholder="Last name"
                          required
                        >
                        <label for="register-lastname">Tên</label>
                      </div>
                    </div>
                  </div>

                  <div class="form-floating mb-3">
                    <input 
                      type="text" 
                      class="form-control" 
                      id="register-username" 
                      v-model="registerData.username" 
                      placeholder="Username"
                      required
                    >
                    <label for="register-username">
                      <i class="bi bi-person me-2"></i>Tên đăng nhập
                    </label>
                  </div>

                  <div class="form-floating mb-3">
                    <input 
                      type="email" 
                      class="form-control" 
                      id="register-email" 
                      v-model="registerData.email" 
                      placeholder="Email"
                      required
                    >
                    <label for="register-email">
                      <i class="bi bi-envelope me-2"></i>Email
                    </label>
                  </div>

                  <div class="form-floating mb-3">
                    <input 
                      type="password" 
                      class="form-control" 
                      id="register-password" 
                      v-model="registerData.password" 
                      placeholder="Password"
                      minlength="6"
                      required
                    >
                    <label for="register-password">
                      <i class="bi bi-lock me-2"></i>Mật khẩu (tối thiểu 6 ký tự)
                    </label>
                  </div>

                  <button 
                    type="submit" 
                    class="btn btn-primary btn-lg w-100 mb-3"
                    :disabled="isLoading"
                  >
                    <span v-if="isLoading">
                      <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                      Đang xử lý...
                    </span>
                    <span v-else>
                      <i class="bi bi-person-plus me-2"></i>Đăng Ký Ngay
                    </span>
                  </button>

                  <!-- Divider -->
                  <div class="divider my-4">
                    <span class="divider-text">hoặc</span>
                  </div>

                  <!-- Google Register -->
                  <button 
                    type="button" 
                    class="btn btn-outline-secondary btn-lg w-100 btn-google"
                    @click="handleGoogleLogin"
                  >
                    <svg class="google-icon me-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24" height="24">
                      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                    </svg>
                    Đăng ký với Google
                  </button>
                </form>
              </div>
            </div>
          </div>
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
    
    // Save user to global store
    if (response.user) {
      setUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    await Swal.fire({
      title: 'Đăng nhập thành công!',
      text: response.message,
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
      timerProgressBar: true
    });

    if (response.user?.role === 'ADMIN') {
        router.push('/admin/dashboard');
    } else if (response.user?.role === 'STAFF') {
        router.push('/staff/orders');
    } else {
        router.push('/');
    }
  } catch (error) {
    Swal.fire({
      title: 'Lỗi đăng nhập',
      text: error.message || 'Sai tên đăng nhập hoặc mật khẩu!',
      icon: 'error',
      confirmButtonColor: '#8B4513'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleRegister = async () => {
  isLoading.value = true;
  try {
    const response = await authService.register(registerData);
    
    await Swal.fire({
      title: 'Đăng ký thành công!',
      text: 'Vui lòng đăng nhập với tài khoản mới.',
      icon: 'success',
      confirmButtonColor: '#8B4513'
    });

    // Switch to login tab
    isLogin.value = true;
    document.getElementById('login-tab').click();
  } catch (error) {
    Swal.fire({
      title: 'Lỗi đăng ký',
      text: error.message || 'Đã có lỗi xảy ra!',
      icon: 'error',
      confirmButtonColor: '#8B4513'
    });
  } finally {
    isLoading.value = false;
  }
};

const handleGoogleLogin = () => {
  // Redirect to Spring Boot OAuth2 endpoint
  window.location.href = 'http://localhost:8080/oauth2/authorization/google';
};
</script>

<style scoped>
/* Import Bootstrap Icons */
@import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css');

.auth-page {
  background: #f8f9fa;
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #CD853F 100%);
  position: relative;
  overflow: hidden;
}

.bg-gradient-primary::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: rotate 30s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.brand-logo {
  height: 180px;
  object-fit: contain;
  filter: drop-shadow(0 10px 20px rgba(0,0,0,0.2));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.mobile-logo {
  height: 100px;
  object-fit: contain;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
}

.feature-item {
  opacity: 0.9;
  transition: all 0.3s ease;
}

.feature-item:hover {
  opacity: 1;
  transform: translateY(-5px);
}

.nav-pills .nav-link {
  color: #6c757d;
  font-weight: 600;
  border-radius: 12px;
  padding: 12px 24px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.nav-pills .nav-link:hover {
  background-color: rgba(139, 69, 19, 0.1);
  color: #8B4513;
}

.nav-pills .nav-link.active {
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(139, 69, 19, 0.3);
}

.form-floating > .form-control {
  border-radius: 12px;
  border: 2px solid #e9ecef;
  padding: 1rem 0.75rem;
  height: calc(3.5rem + 2px);
  transition: all 0.3s ease;
}

.form-floating > .form-control:focus {
  border-color: #8B4513;
  box-shadow: 0 0 0 0.25rem rgba(139, 69, 19, 0.15);
}

.form-floating > label {
  padding: 1rem 0.75rem;
  color: #6c757d;
}

.btn-primary {
  background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
  border: none;
  border-radius: 12px;
  padding: 14px;
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(139, 69, 19, 0.4);
  background: linear-gradient(135deg, #A0522D 0%, #CD853F 100%);
}

.btn-primary:disabled {
  background: #6c757d;
  transform: none;
}

.btn-google {
  border-radius: 12px;
  border: 2px solid #e9ecef;
  padding: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-google:hover {
  border-color: #4285f4;
  background-color: #f8f9fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(66, 133, 244, 0.2);
}

.google-icon {
  vertical-align: middle;
}

.divider {
  position: relative;
  text-align: center;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: #dee2e6;
}

.divider-text {
  position: relative;
  display: inline-block;
  padding: 0 1rem;
  background: white;
  color: #6c757d;
  font-size: 0.875rem;
  font-weight: 500;
}

.text-muted {
  color: #6c757d !important;
}

/* Animations */
.tab-pane {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 991.98px) {
  .features {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .auth-form-container {
    padding: 2rem 0;
  }
}

/* Fix for form-floating in small screens */
@media (max-width: 767.98px) {
  .row.g-3 {
    margin: 0;
  }
  
  .row.g-3 > .col-md-6 {
    padding: 0;
    margin-bottom: 1rem;
  }
}
</style>
