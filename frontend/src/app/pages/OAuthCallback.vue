<template>
  <div class="oauth-callback">
    <div class="loading-container">
      <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
        <span class="visually-hidden">Loading...</span>
      </div>
      <h4 class="mt-3">Đang xác thực...</h4>
      <p class="text-muted">Vui lòng đợi trong giây lát</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../../services/authService';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const router = useRouter();
const { setUser } = useStore();

onMounted(async () => {
  try {
    // Gọi API để lấy thông tin user sau OAuth
    const response = await authService.getCurrentUser();
    
    if (response.user) {
      // Lưu thông tin user và đăng nhập
      setUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Kiểm tra xem đã có mật khẩu chưa
      if (!response.user.hasPassword) {
        router.push('/complete-registration');
        return;
      }

      // Hiển thị thông báo thành công (SweetAlert2)
      await Swal.fire({
        title: 'Đăng nhập thành công!',
        text: `Chào mừng ${response.user.firstName} ${response.user.lastName}!`,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
        timerProgressBar: true
      });
      
      // Redirect dựa trên role
      if (response.user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (response.user.role === 'STAFF') {
        router.push('/staff/orders');
      } else {
        const redirectPath = localStorage.getItem('redirectAfterLogin') || '/';
        localStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectPath;
      }
    } else {
      throw new Error('Không thể lấy thông tin người dùng');
    }
  } catch (error) {
    console.error('OAuth callback error:', error);
    
    await Swal.fire({
      title: 'Lỗi đăng nhập',
      text: error.message || 'Đã có lỗi xảy ra khi đăng nhập với Google!',
      icon: 'error',
      confirmButtonColor: '#8B4513'
    });
    
    router.push('/login');
  }
});
</script>

<style scoped>
.oauth-callback {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%);
}

.loading-container {
  text-align: center;
  padding: 2rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  min-width: 300px;
}

.text-primary {
  color: #8B4513 !important;
}
</style>
