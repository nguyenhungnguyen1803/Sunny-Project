<template>
  <el-container class="admin-lux-layout">
    <!-- Sidebar -->
    <el-aside width="260px" class="lux-sidebar shadow-lg">
      <div class="sidebar-header d-flex align-items-center px-4">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" class="admin-logo-lux" />
        <div class="logo-text ms-3 d-flex flex-column">
          <span class="text-white fw-800 ls-wide small">SUNNY</span>
          <span class="text-accent smaller fw-bold ls-widest mt-n1 text-uppercase">Portal</span>
        </div>
      </div>

      <div class="sidebar-content mt-4">
        <div class="sidebar-section-label px-4 text-muted ls-widest x-small mb-3 text-uppercase">MENU CHÍNH</div>
        
        <el-menu
          :default-active="activeMenu"
          class="admin-menu-lux border-0"
          router
        >
          <el-menu-item index="/admin/dashboard" class="lux-nav-item">
            <el-icon><DataBoard /></el-icon>
            <span class="ls-wide">Tổng Quan</span>
          </el-menu-item>
          <el-menu-item index="/admin/products" class="lux-nav-item">
            <el-icon><Goods /></el-icon>
            <span class="ls-wide">Sản Phẩm</span>
          </el-menu-item>
          <el-menu-item index="/admin/orders" class="lux-nav-item">
            <el-icon><List /></el-icon>
            <span class="ls-wide">Đơn Hàng</span>
          </el-menu-item>
          <el-menu-item index="/admin/users" class="lux-nav-item">
            <el-icon><User /></el-icon>
            <span class="ls-wide">Người Dùng</span>
          </el-menu-item>
          
          <div class="sidebar-divider my-4 mx-4"></div>
          
          <el-menu-item @click="handleLogout" class="lux-nav-item logout-btn">
            <el-icon><SwitchButton /></el-icon>
            <span class="ls-wide uppercase">Thoát Hệ Thống</span>
          </el-menu-item>
        </el-menu>
      </div>

      <div class="sidebar-footer p-4">
        <div class="admin-badge d-flex align-items-center gap-2">
          <div class="badge-dot"></div>
          <span class="smaller fw-bold ls-wide">ADMIN SYSTEM v2.0</span>
        </div>
      </div>
    </el-aside>
    
    <el-container>
      <!-- Top Header -->
      <el-header class="lux-header d-flex align-items-center justify-content-between px-5">
        <div class="header-left">
          <h4 class="mb-0 fw-800 text-main ls-tight">{{ currentPageName }}</h4>
          <span class="text-muted smaller ls-wide">{{ currentSubtitle }}</span>
        </div>
        
        <div class="header-right d-flex align-items-center gap-4">
          <div class="search-trigger">
            <i class="bi bi-search text-muted"></i>
          </div>
          <div class="notification-trigger">
            <span class="badge-count">3</span>
            <i class="bi bi-bell text-muted"></i>
          </div>
          
          <div class="user-block-lux d-flex align-items-center gap-3 ps-4 border-start">
            <div class="user-info-text text-end">
              <span class="d-block fw-800 text-main smaller ls-wide">{{ userName }}</span>
              <span class="text-accent x-small fw-bold ls-widest text-uppercase">Administrator</span>
            </div>
            <div class="avatar-wrap-lux">
              <el-avatar :size="40" class="admin-avatar" icon="UserFilled" />
              <div class="status-indicator"></div>
            </div>
          </div>
        </div>
      </el-header>
      
      <!-- Main Content -->
      <el-main class="lux-main p-5">
        <div class="content-wrapper-lux animate-fade-in">
          <router-view v-slot="{ Component }">
            <transition name="fade-slide" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DataBoard, Goods, List, User, SwitchButton } from '@element-plus/icons-vue';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const { logout, user } = useStore();

const activeMenu = computed(() => route.path);
const currentPageName = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Trung Tâm Điều Khiển';
  if (path.includes('products')) return 'Kho Lưu Trữ Sản Phẩm';
  if (path.includes('orders')) return 'Hệ Thống Đơn Hàng';
  if (path.includes('users')) return 'Danh Mục Nhân Sự';
  return 'Quản Trị Hệ Thống';
});

const currentSubtitle = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Phân tích dữ liệu & Báo cáo doanh thu';
  if (path.includes('products')) return 'Quản lý danh mục và tồn kho';
  if (path.includes('orders')) return 'Theo dõi & Xử lý yêu cầu khách hàng';
  if (path.includes('users')) return 'Quản lý tài khoản & Quyền truy cập';
  return 'Chào mừng trở lại, Admin';
});

const userName = computed(() => {
  return user.value ? `${user.value.firstName} ${user.value.lastName}` : 'Admin User';
});

const handleLogout = () => {
    Swal.fire({
        title: '<h4 class="fw-800">Xác nhận đăng xuất?</h4>',
        html: '<p class="text-muted smaller ls-wide">Mọi phiên làm việc hiện tại sẽ kết thúc.</p>',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#1a1a1a',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Đăng xuất ngay',
        cancelButtonText: 'Quay lại',
        customClass: {
          popup: 'lux-swal-popup',
          confirmButton: 'lux-swal-confirm'
        }
    }).then((result) => {
        if (result.isConfirmed) {
            logout();
            router.push('/login');
            Swal.fire({
              title: 'Hẹn gặp lại!',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
        }
    });
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.admin-lux-layout {
  height: 100vh;
  font-family: 'Plus Jakarta Sans', sans-serif;
  background-color: #fcfcfc;
}

/* Sidebar */
.lux-sidebar {
  background: #111;
  color: white;
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: all 0.3s ease;
}

.sidebar-header {
  height: 90px;
  background: rgba(255,255,255,0.02);
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.admin-logo-lux {
  height: 40px;
  filter: brightness(0) invert(1);
}

.text-accent { color: #28a745; }
.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }
.ls-wide { letter-spacing: 0.1em; }
.ls-tight { letter-spacing: -0.02em; }
.smaller { font-size: 0.75rem; }
.x-small { font-size: 0.65rem; }

.admin-menu-lux {
  background: transparent;
  padding: 0 15px;
}

.lux-nav-item {
  height: 50px !important;
  line-height: 50px !important;
  border-radius: 12px;
  margin-bottom: 5px;
  color: #888 !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 600;
  font-size: 0.85rem;
}

.lux-nav-item i, .lux-nav-item .el-icon {
  margin-right: 12px;
  font-size: 1.1rem;
}

.admin-menu-lux :deep(.el-menu-item.is-active) {
  background: rgba(255,255,255,0.08) !important;
  color: white !important;
  box-shadow: inset 4px 0 0 -1px var(--sunny-primary, #28a745);
}

.lux-nav-item:hover {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
  transform: translateX(5px);
}

.logout-btn {
  color: #ff4d4f !important;
}

.logout-btn:hover {
  background: rgba(255, 77, 79, 0.1) !important;
}

.sidebar-divider {
  height: 1px;
  background: rgba(255,255,255,0.05);
}

.badge-dot {
  width: 8px;
  height: 8px;
  background: #28a745;
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(40, 167, 69, 0.5);
}

/* Header */
.lux-header {
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(0,0,0,0.04);
  z-index: 90;
  height: 80px !important;
}

.search-trigger, .notification-trigger {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.search-trigger:hover, .notification-trigger:hover {
  background: #eee;
  transform: translateY(-2px);
}

.badge-count {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ff4d4f;
  color: white;
  font-size: 0.6rem;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 10px;
  border: 2px solid white;
}

.avatar-wrap-lux {
  position: relative;
}

.status-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 10px;
  height: 10px;
  background: #28a745;
  border: 2px solid white;
  border-radius: 50%;
}

.admin-avatar {
  background: #111;
  border: 2px solid #eee;
}

/* Main Content */
.lux-main {
  background-color: #fcfcfc;
  overflow-y: auto;
}

.content-wrapper-lux {
  max-width: 1400px;
  margin: 0 auto;
}

/* Transitions */
.fade-slide-enter-active, .fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 991px) {
  .lux-sidebar { width: 80px !important; }
  .logo-text, .ls-wide, .sidebar-section-label, .sidebar-footer, .user-info-text { display: none !important; }
  .lux-nav-item { padding: 0 !important; justify-content: center !important; }
  .lux-nav-item .el-icon { margin: 0 !important; }
}
</style>
