<template>
  <el-container class="admin-layout">
    <el-aside width="240px" class="bg-dark text-white border-end shadow-sm">
      <div class="logo-container d-flex align-items-center justify-content-center border-bottom border-light border-opacity-10" style="height: 64px;">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" style="height: 36px;" />
        <span class="ms-2 fw-bold text-uppercase" style="letter-spacing: 1px;">Admin Portal</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="admin-menu border-0"
        background-color="#212529"
        text-color="#adb5bd"
        active-text-color="#fff"
        router
      >
        <div class="px-3 py-2 text-secondary small text-uppercase fw-bold">Hệ thống quản trị</div>
        <el-menu-item index="/admin/dashboard" class="rounded-pill mx-2 my-1">
          <el-icon><DataBoard /></el-icon>
          <span>Tổng quan</span>
        </el-menu-item>
        <el-menu-item index="/admin/products" class="rounded-pill mx-2 my-1">
          <el-icon><Goods /></el-icon>
          <span>Quản lý sản phẩm</span>
        </el-menu-item>
        <el-menu-item index="/admin/orders" class="rounded-pill mx-2 my-1">
          <el-icon><List /></el-icon>
          <span>Quản lý đơn hàng</span>
        </el-menu-item>
        <el-menu-item index="/admin/users" class="rounded-pill mx-2 my-1">
          <el-icon><User /></el-icon>
          <span>Quản lý người dùng</span>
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
            <h5 class="mb-0 fw-bold text-dark">{{ currentPageName }}</h5>
        </div>
        <div class="d-flex align-items-center gap-3">
          <el-tag type="danger" effect="plain" class="rounded-pill">Administrator</el-tag>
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
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DataBoard, Goods, List, User, SwitchButton, HomeFilled, ArrowDown } from '@element-plus/icons-vue';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const { logout, user } = useStore();

const activeMenu = computed(() => route.path);
const currentPageName = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Tổng quan';
  if (path.includes('products')) return 'Quản lý sản phẩm';
  if (path.includes('orders')) return 'Quản lý đơn hàng';
  if (path.includes('users')) return 'Quản lý người dùng';
  return 'Admin';
});

const userName = computed(() => {
  return user.value ? `${user.value.firstName} ${user.value.lastName}` : 'Admin';
});

const logoExists = ref(true);

const handleLogout = () => {
    Swal.fire({
        title: 'Đăng xuất?',
        text: "Bạn chắc chắn muốn đăng xuất khỏi quản trị?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Đăng xuất',
        cancelButtonText: 'Hủy'
    }).then((result) => {
        if (result.isConfirmed) {
            logout();
            router.push('/login');
            Swal.fire('Đã đăng xuất!', 'Hẹn gặp lại bạn.', 'success');
        }
    });
};
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}
.admin-menu :deep(.el-menu-item.is-active) {
    background-color: #409eff !important;
    color: white !important;
    box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}
.admin-menu :deep(.el-menu-item:hover) {
    background-color: rgba(255, 255, 255, 0.05) !important;
}
.user-profile {
    cursor: default;
}
</style>
