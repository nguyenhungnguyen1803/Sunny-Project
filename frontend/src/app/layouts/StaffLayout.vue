<template>
  <el-container class="staff-layout">
    <el-aside width="240px" class="bg-dark text-white border-end shadow-sm">
      <div class="logo-container d-flex align-items-center justify-content-center border-bottom border-light border-opacity-10" style="height: 64px;">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" style="height: 36px;" />
        <span class="ms-2 fw-bold text-uppercase" style="letter-spacing: 1px;">Staff Portal</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="staff-menu border-0"
        background-color="#212529"
        text-color="#adb5bd"
        active-text-color="#fff"
        router
      >
        <div class="px-3 py-2 text-secondary small text-uppercase fw-bold">Quản lý công việc</div>
        <el-menu-item index="/staff/orders" class="rounded-pill mx-2 my-1">
          <el-icon><List /></el-icon>
          <span>Đơn hàng cần xử lý</span>
        </el-menu-item>
        <el-menu-item index="/staff/products" class="rounded-pill mx-2 my-1">
          <el-icon><Box /></el-icon>
          <span>Sản phẩm & Tồn kho</span>
        </el-menu-item>
        <el-menu-item index="/staff/profile" class="rounded-pill mx-2 my-1">
          <el-icon><Avatar /></el-icon>
          <span>Hồ sơ cá nhân</span>
        </el-menu-item>
        
        <el-divider class="my-2 bg-secondary opacity-25" />
        <el-menu-item @click="handleLogout" class="rounded-pill mx-2 my-1 text-danger">
          <el-icon><SwitchButton /></el-icon>
          <span>Đăng xuất</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container>
      <el-header class="bg-white border-bottom shadow-sm d-flex align-items-center justify-content-between px-4" style="height: 64px;">
        <div class="d-flex align-items-center">
            <h5 class="mb-0 fw-bold text-dark">{{ currentPageTitle }}</h5>
        </div>
        <div class="d-flex align-items-center gap-3">
          <el-tag type="info" effect="plain" class="rounded-pill">Staff Account</el-tag>
          <div class="user-profile d-flex align-items-center border-start ps-3 py-1">
            <span class="fw-medium text-dark">{{ userName }}</span>
            <el-avatar :size="32" class="ms-2" icon="UserFilled" />
          </div>
        </div>
      </el-header>
      
      <el-main class="bg-light p-4">
        <router-view></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { List, Box, Avatar, SwitchButton, HomeFilled } from '@element-plus/icons-vue';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const { logout, user } = useStore();

const activeMenu = computed(() => route.path);
const currentPageTitle = computed(() => {
  if (route.path.includes('orders')) return 'Hệ thống Quản lý Đơn hàng';
  if (route.path.includes('products')) return 'Hệ thống Kiểm kê Sản phẩm';
  if (route.path.includes('profile')) return 'Hồ sơ cá nhân';
  return 'Trang Nhân viên';
});

const userName = computed(() => {
  return user.value ? `${user.value.firstName} ${user.value.lastName}` : 'Nhân viên';
});

const handleLogout = () => {
    Swal.fire({
        title: 'Đăng xuất?',
        text: "Bạn muốn đăng xuất khỏi hệ thống nhân viên?",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#8B4513',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Xác nhận',
        cancelButtonText: 'Hủy'
    }).then((result) => {
        if (result.isConfirmed) {
            logout();
            router.push('/login');
            Swal.fire('Đã đăng xuất!', '', 'success');
        }
    });
};
</script>

<style scoped>
.staff-layout {
  height: 100vh;
}
.staff-menu :deep(.el-menu-item.is-active) {
    background-color: #8B4513 !important;
    color: white !important;
    box-shadow: 0 4px 8px rgba(139, 69, 19, 0.3);
}
.staff-menu :deep(.el-menu-item:hover) {
    background-color: rgba(255, 255, 255, 0.05) !important;
}
.user-profile {
    cursor: default;
}
</style>
