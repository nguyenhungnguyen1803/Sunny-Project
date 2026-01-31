<template>
  <el-container class="staff-lux-layout">
    <!-- Sidebar -->
    <el-aside width="260px" class="lux-sidebar shadow-lg">
      <div class="sidebar-header d-flex align-items-center px-4">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" class="staff-logo-lux" />
        <div class="logo-text ms-3 d-flex flex-column">
          <span class="text-white fw-800 ls-wide small">SUNNY</span>
          <span class="text-accent smaller fw-bold ls-widest mt-n1 text-uppercase">Staff</span>
        </div>
      </div>

      <div class="sidebar-content mt-4">
        <div class="sidebar-section-label px-4 text-muted ls-widest x-small mb-3 text-uppercase">CÔNG VIỆC</div>
        
        <el-menu
          :default-active="activeMenu"
          class="staff-menu-lux border-0"
          router
        >
          <el-menu-item index="/staff/orders" class="lux-nav-item">
            <el-icon><List /></el-icon>
            <span class="ls-wide">Đơn Hàng</span>
          </el-menu-item>
          <el-menu-item index="/staff/products" class="lux-nav-item">
            <el-icon><Box /></el-icon>
            <span class="ls-wide">Kho Hàng</span>
          </el-menu-item>
          <el-menu-item index="/staff/profile" class="lux-nav-item">
            <el-icon><Avatar /></el-icon>
            <span class="ls-wide">Hồ Sơ</span>
          </el-menu-item>
          
          <div class="sidebar-divider my-4 mx-4"></div>
          
          <el-menu-item @click="handleLogout" class="lux-nav-item logout-btn">
            <el-icon><SwitchButton /></el-icon>
            <span class="ls-wide uppercase">Thoát Hệ Thống</span>
          </el-menu-item>
        </el-menu>
      </div>

      <div class="sidebar-footer p-4">
        <div class="staff-badge d-flex align-items-center gap-2">
          <div class="badge-dot"></div>
          <span class="smaller fw-bold ls-wide">STAFF PORTAL v1.5</span>
        </div>
      </div>
    </el-aside>
    
    <el-container>
      <!-- Top Header -->
      <el-header class="lux-header d-flex align-items-center justify-content-between px-5">
        <div class="header-left">
          <h4 class="mb-0 fw-800 text-main ls-tight">{{ currentPageTitle }}</h4>
          <span class="text-muted smaller ls-wide">{{ currentSubtitle }}</span>
        </div>
        
        <div class="header-right d-flex align-items-center gap-4">
          <div class="notification-trigger">
            <span class="badge-count">5</span>
            <i class="bi bi-bell text-muted"></i>
          </div>
          
          <div class="user-block-lux d-flex align-items-center gap-3 ps-4 border-start">
            <div class="user-info-text text-end">
              <span class="d-block fw-800 text-main smaller ls-wide">{{ userName }}</span>
              <span class="text-accent x-small fw-bold ls-widest text-uppercase">Staff Member</span>
            </div>
            <div class="avatar-wrap-lux">
              <el-avatar :size="40" class="staff-avatar" icon="UserFilled" />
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
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { List, Box, Avatar, SwitchButton } from '@element-plus/icons-vue';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const route = useRoute();
const router = useRouter();
const { logout, user } = useStore();

const activeMenu = computed(() => route.path);
const currentPageTitle = computed(() => {
  if (route.path.includes('orders')) return 'Quản Lý Đơn Hàng';
  if (route.path.includes('products')) return 'Kiểm Kê Sản Phẩm';
  if (route.path.includes('profile')) return 'Hồ Sơ Cá Nhân';
  return 'Trang Nhân Viên';
});

const currentSubtitle = computed(() => {
  if (route.path.includes('orders')) return 'Xử lý và cập nhật trạng thái đơn hàng';
  if (route.path.includes('products')) return 'Theo dõi tồn kho và biến thể sản phẩm';
  if (route.path.includes('profile')) return 'Cài đặt tài khoản nhân viên';
  return 'Chào mừng buổi làm việc mới';
});

const userName = computed(() => {
  return user.value ? `${user.value.firstName} ${user.value.lastName}` : 'Staff Member';
});

const handleLogout = () => {
    Swal.fire({
        title: '<h4 class="fw-800">Xác nhận đăng xuất?</h4>',
        html: '<p class="text-muted smaller ls-wide">Bạn muốn kết thúc ca làm việc?</p>',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#111',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Đăng xuất',
        cancelButtonText: 'Hủy'
    }).then((result) => {
        if (result.isConfirmed) {
            logout();
            router.push('/login');
            Swal.fire({
              title: 'Đã hoàn thành ca!',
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

.staff-lux-layout {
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
}

.sidebar-header {
  height: 90px;
  background: rgba(255,255,255,0.02);
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.staff-logo-lux {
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

.staff-menu-lux {
  background: transparent;
  padding: 0 15px;
}

.lux-nav-item {
  height: 50px !important;
  line-height: 50px !important;
  border-radius: 12px;
  margin-bottom: 5px;
  color: #888 !important;
  transition: all 0.3s ease;
  font-weight: 600;
  font-size: 0.85rem;
}

.staff-menu-lux :deep(.el-menu-item.is-active) {
  background: rgba(255,255,255,0.08) !important;
  color: white !important;
  box-shadow: inset 4px 0 0 -1px #28a745;
}

.lux-nav-item:hover {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
}

.logout-btn { color: #ff4d4f !important; }
.logout-btn:hover { background: rgba(255, 77, 79, 0.1) !important; }

.sidebar-divider { height: 1px; background: rgba(255,255,255,0.05); }

.badge-dot {
  width: 8px; height: 8px;
  background: #28a745;
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(40, 167, 69, 0.5);
}

/* Header */
.lux-header {
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(0,0,0,0.04);
  height: 80px !important;
}

.notification-trigger {
  width: 40px; height: 40px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%; background: #f5f5f5;
  cursor: pointer; position: relative;
  transition: all 0.3s ease;
}

.notification-trigger:hover { background: #eee; transform: translateY(-2px); }

.badge-count {
  position: absolute; top: -2px; right: -2px;
  background: #ff4d4f; color: white;
  font-size: 0.6rem; font-weight: 800;
  padding: 2px 5px; border-radius: 10px;
  border: 2px solid white;
}

.status-indicator {
  position: absolute; bottom: 2px; right: 2px;
  width: 10px; height: 10px;
  background: #28a745; border: 2px solid white; border-radius: 50%;
}

.staff-avatar { background: #111; border: 2px solid #eee; }

/* Main Content */
.lux-main { background-color: #fcfcfc; }

.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.3s ease; }
.fade-slide-enter-from { opacity: 0; transform: translateY(10px); }
.fade-slide-leave-to { opacity: 0; transform: translateY(-10px); }

@media (max-width: 991px) {
  .lux-sidebar { width: 80px !important; }
  .logo-text, .ls-wide, .sidebar-section-label, .sidebar-footer, .user-info-text { display: none !important; }
}
</style>
