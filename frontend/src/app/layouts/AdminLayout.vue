<template>
  <el-container class="admin-lux-layout">
    <!-- Sidebar -->
    <el-aside :width="isCollapsed ? '84px' : '280px'" class="lux-sidebar shadow-lg" :class="{ 'is-collapsed': isCollapsed }">
      <div class="sidebar-header d-flex align-items-center px-4">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" class="admin-logo-lux" />
        <div class="logo-text ms-3 d-flex flex-column" v-if="!isCollapsed">
          <span class="text-white fw-800 ls-wide small">SUNNY</span>
          <span class="text-accent smaller fw-bold ls-widest mt-n1 text-uppercase">Portal</span>
        </div>
      </div>

      <div class="sidebar-content mt-4 flex-grow-1 overflow-y-auto">
        <div class="sidebar-section-label px-4 text-muted ls-widest x-small mb-3 text-uppercase" v-if="!isCollapsed">MENU CHÍNH</div>
        
        <el-menu
          :default-active="activeMenu"
          class="admin-menu-lux border-0"
          router
          :collapse="isCollapsed"
        >
          <el-menu-item index="/admin/dashboard" class="lux-nav-item">
            <el-icon><DataBoard /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Tổng Quan</span>
          </el-menu-item>
          <el-popover
            placement="right"
            :width="220"
            trigger="hover"
            popper-class="lux-popper-dark"
            :show-arrow="true"
            :offset="10"
          >
            <template #reference>
              <div 
                class="custom-nav-trigger lux-nav-item d-flex align-items-center"
                :class="{ 
                  'is-active': activeMenu.includes('/admin/products') || activeMenu.includes('/admin/categories'),
                  'collapsed': isCollapsed
                }"
              >
                <el-icon><Goods /></el-icon>
                <span class="ls-wide" v-if="!isCollapsed">Quản Lý Sản Phẩm</span>
              </div>
            </template>
            <div class="pop-header px-3 py-2 border-bottom mb-2">
              <span class="x-small fw-bold ls-widest text-uppercase">SẢN PHẨM</span>
            </div>
            <div 
              class="pop-item d-flex align-items-center gap-3 px-3 py-2"
              @click="router.push('/admin/products')"
            >
              <div class="dot"></div>
              <span class="smaller fw-600 ls-wide">Sản Phẩm</span>
            </div>
            <div 
              class="pop-item d-flex align-items-center gap-3 px-3 py-2"
              @click="router.push('/admin/categories')"
            >
              <div class="dot"></div>
              <span class="smaller fw-600 ls-wide">Danh Mục</span>
            </div>
          </el-popover>
          <el-menu-item index="/admin/orders" class="lux-nav-item">
            <el-icon><List /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Quản Lý Đơn Hàng</span>
          </el-menu-item>
          <el-menu-item index="/admin/users" class="lux-nav-item">
            <el-icon><User /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Quản Lý Người Dùng</span>
          </el-menu-item>

          <el-menu-item index="/admin/vouchers" class="lux-nav-item">
            <el-icon><Ticket /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Quản Lý Khuyến Mãi</span>
          </el-menu-item>

          <el-popover
            placement="right"
            :width="220"
            trigger="hover"
            popper-class="lux-popper-dark"
            :show-arrow="true"
            :offset="10"
          >
            <template #reference>
              <div 
                class="custom-nav-trigger lux-nav-item d-flex align-items-center"
                :class="{ 
                  'is-active': activeMenu.includes('/admin/suppliers') || activeMenu.includes('/admin/purchase-orders'),
                  'collapsed': isCollapsed
                }"
              >
                <el-icon><Box /></el-icon>
                <span class="ls-wide" v-if="!isCollapsed">Quản Lý Kho</span>
              </div>
            </template>
            <div class="pop-header px-3 py-2 border-bottom mb-2">
              <span class="x-small fw-bold ls-widest text-uppercase">KHO HÀNG</span>
            </div>
            <div 
              class="pop-item d-flex align-items-center gap-3 px-3 py-2"
              @click="router.push('/admin/suppliers')"
            >
              <div class="dot"></div>
              <span class="smaller fw-600 ls-wide">Nhà Cung Cấp</span>
            </div>
            <div 
              class="pop-item d-flex align-items-center gap-3 px-3 py-2"
              @click="router.push('/admin/purchase-orders')"
            >
              <div class="dot"></div>
              <span class="smaller fw-600 ls-wide">Phiếu Nhập Hàng</span>
            </div>
          </el-popover>

          <div class="sidebar-divider my-4 mx-4" v-if="!isCollapsed"></div>
          
          <div @click="handleLogout" class="lux-nav-item logout-btn d-flex align-items-center px-4 clickable" :class="isCollapsed ? 'justify-content-center' : 'mx-3'">
            <el-icon><SwitchButton /></el-icon>
            <span class="ls-wide uppercase" v-if="!isCollapsed">Thoát Hệ Thống</span>
          </div>
          
          <div class="admin-badge d-flex align-items-center gap-2 mt-5 px-4 pb-5 opacity-50" v-if="!isCollapsed">
            <div class="badge-dot"></div>
            <span class="smaller fw-bold ls-wide text-white">ADMIN SYSTEM v2.0</span>
          </div>
        </el-menu>
      </div>
    </el-aside>
    
    <el-container>
      <!-- Top Header -->
      <el-header class="lux-header d-flex align-items-center justify-content-between px-5">
        <div class="header-left d-flex align-items-center">
          <div class="sidebar-toggle me-4 clickable" @click="isCollapsed = !isCollapsed">
            <i class="bi" :class="isCollapsed ? 'bi-list' : 'bi-text-indent-left'"></i>
          </div>
          <div>
            <h4 class="mb-0 fw-800 text-main ls-tight">{{ currentPageName }}</h4>
            <span class="text-muted smaller ls-wide">{{ currentSubtitle }}</span>
          </div>
        </div>
        
        <div class="header-right d-flex align-items-center gap-4">
          <div class="search-trigger">
            <i class="bi bi-search text-muted"></i>
          </div>
          <el-dropdown trigger="click" @command="handleNotifCommand">
            <div class="notification-trigger">
              <span v-if="unreadCount > 0" class="badge-count">{{ unreadCount }}</span>
              <i class="bi bi-bell text-muted"></i>
            </div>
            <template #dropdown>
              <div class="notif-dropdown-lux shadow-lg">
                <div class="dropdown-header-lux d-flex justify-content-between align-items-center p-3 border-bottom">
                  <span class="fw-800 ls-wide small">THÔNG BÁO</span>
                  <el-button link type="primary" size="small" @click="markAllAsRead" class="smaller">Đánh dấu tất cả đã đọc</el-button>
                </div>
                <div class="notif-list-lux">
                  <div 
                    v-for="n in notifications" 
                    :key="n.id" 
                    class="notif-item-lux p-3 border-bottom d-flex gap-3 clickable"
                    :class="{ unread: !n.read }"
                    @click="markAsRead(n)"
                  >
                    <div class="notif-icon-wrap">
                      <i :class="getNotifIcon(n.type)"></i>
                    </div>
                    <div class="notif-content-lux">
                      <div class="fw-800 smaller ls-tight mb-1">{{ n.title }}</div>
                      <p class="text-muted x-small mb-1">{{ n.message }}</p>
                      <span class="x-small opacity-50">{{ timeAgo(n.createdAt) }}</span>
                    </div>
                  </div>
                  <div v-if="notifications.length === 0" class="p-5 text-center opacity-50">
                    <i class="bi bi-bell-slash d-block fs-3 mb-2"></i>
                    <span class="smaller fw-bold">Không có thông báo mới</span>
                  </div>
                </div>
                <div class="dropdown-footer-lux p-2 text-center border-top">
                  <el-button link class="smaller w-100">Xem tất cả thông báo</el-button>
                </div>
              </div>
            </template>
          </el-dropdown>
          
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
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DataBoard, Goods, List, User, SwitchButton, Ticket, Expand, Fold, Box } from '@element-plus/icons-vue';
import useStore from '../store/index';
import api from '../../services/axios';
import Swal from 'sweetalert2';

const isCollapsed = ref(false);

const route = useRoute();
const router = useRouter();
const { logout, user } = useStore();

const activeMenu = computed(() => route.path);
const notifications = ref([]);
const unreadCount = ref(0);
const notificationVisible = ref(false);

const fetchNotifications = async () => {
  try {
    const res = await api.get('/notifications');
    notifications.value = res.data;
    const countRes = await api.get('/notifications/unread-count');
    unreadCount.value = countRes.data;
  } catch (error) {
    console.error('Error fetching notifications');
  }
};

const markAsRead = async (notif) => {
  try {
    await api.patch(`/notifications/${notif.id}/read`);
    fetchNotifications();
    if (notif.targetUrl) {
      router.push(notif.targetUrl);
    }
  } catch (error) {
    console.error('Error marking as read');
  }
};

const markAllAsRead = async () => {
  try {
    await api.patch('/notifications/read-all');
    fetchNotifications();
  } catch (error) {
    console.error('Error marking all as read');
  }
};

const getNotifIcon = (type) => {
  if (type === 'ORDER_NEW') return 'bi bi-bag-plus text-success';
  if (type === 'ORDER_STATUS') return 'bi bi-arrow-repeat text-primary';
  if (type === 'ORDER_ASSIGN') return 'bi bi-person-check text-warning';
  return 'bi bi-bell text-info';
};

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " năm trước";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " tháng trước";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " ngày trước";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " giờ trước";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " phút trước";
  return Math.floor(seconds) + " giây trước";
};

const handleNotifCommand = (command) => {
  console.log('Notification command:', command);
};

let pollInterval = null;

onMounted(() => {
  fetchNotifications();
  pollInterval = setInterval(fetchNotifications, 60000); // Poll every minute
});

const currentPageName = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Trung Tâm Điều Khiển';
  if (path.includes('products')) return 'Kho Lưu Trữ Sản Phẩm';
  if (path.includes('orders')) return 'Hệ Thống Đơn Hàng';
  if (path.includes('users')) return 'Danh Mục Nhân Sự';
  if (path.includes('vouchers')) return 'Chiến Dịch Khuyến Mãi';
  if (path.includes('suppliers')) return 'Quản Lý Nhà Cung Cấp';
  if (path.includes('purchase-orders')) return 'Quản Lý Phiếu Nhập Hàng';
  return 'Quản Trị Hệ Thống';
});

const currentSubtitle = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Phân tích dữ liệu & Báo cáo doanh thu';
  if (path.includes('products')) return 'Quản lý danh mục và tồn kho';
  if (path.includes('orders')) return 'Theo dõi & Xử lý yêu cầu khách hàng';
  if (path.includes('users')) return 'Quản lý tài khoản & Quyền truy cập';
  if (path.includes('vouchers')) return 'Quản lý mã giảm giá & Chương trình ưu đãi';
  if (path.includes('suppliers')) return 'Quản lý đối tác cung ứng hàng hóa';
  if (path.includes('purchase-orders')) return 'Theo dõi & Quản lý nhập kho';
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
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  background-color: #fcfcfc;
}

/* Sidebar */
.lux-sidebar {
  background: #111;
  color: white;
  display: flex;
  flex-direction: column;
  z-index: 100;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow-x: hidden;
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
  padding: 0 20px !important;
  color: #888 !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 600 !important;
  font-size: 0.85rem !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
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

.lux-submenu :deep(.el-sub-menu__title) {
  color: #888 !important;
  font-weight: 600;
  border-radius: 12px;
}

.lux-submenu :deep(.el-sub-menu__title:hover) {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
}

.sub-item {
  padding-left: 50px !important;
  height: 40px !important;
  line-height: 40px !important;
  margin-top: 2px;
}

.sub-item .ls-wide {
  opacity: 0.8;
}

.custom-nav-trigger {
  cursor: pointer;
  white-space: nowrap; 
  overflow: hidden;
}

.custom-nav-trigger:hover {
  background: rgba(255,255,255,0.05);
  color: white;
  transform: translateX(5px);
}

.custom-nav-trigger.is-active {
  background: rgba(255,255,255,0.08) !important;
  color: white !important;
  box-shadow: inset 4px 0 0 -1px #28a745;
}

.custom-nav-trigger.collapsed {
  margin: 0 15px 5px 15px;
  padding: 0 !important;
  justify-content: center;
  width: 54px;
}

.sidebar-toggle {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 12px;
  font-size: 1.25rem;
  color: #111;
  transition: all 0.3s ease;
}

.sidebar-toggle:hover {
  background: #111;
  color: white;
  transform: rotate(180deg);
}

/* Global styles for popper (important for teleported elements) */
</style>

<style>
.lux-popper-dark.el-popover.el-popper {
  background: rgba(17, 17, 17, 0.85) !important;
  backdrop-filter: blur(12px) saturate(180%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(180%) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  border-radius: 20px !important;
  padding: 14px 10px !important;
  box-shadow: 0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05) !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.lux-popper-dark .el-popper__arrow::before {
  background: rgba(17, 17, 17, 0.85) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  box-shadow: none !important;
}

.pop-item {
  color: #9ca3af;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  margin-bottom: 2px;
}

.pop-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #fff !important;
  transform: translateX(4px);
}

.pop-item .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4b5563;
  transition: all 0.3s ease;
}

.pop-item:hover .dot {
  background: #28a745;
  box-shadow: 0 0 12px rgba(40, 167, 69, 0.8);
  transform: scale(1.4);
}

.pop-header {
  color: rgba(255, 255, 255, 0.4) !important;
  border-bottom-color: rgba(255, 255, 255, 0.1) !important;
  padding-bottom: 8px !important;
}
</style>

<style scoped>
.overflow-y-auto {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,0.1) transparent;
}

.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.1);
  border-radius: 10px;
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

/* Notifications */
.notif-dropdown-lux {
  width: 350px;
  background: white;
  border-radius: 16px;
  overflow: hidden;
}

.notif-list-lux {
  max-height: 400px;
  overflow-y: auto;
}

.notif-item-lux {
  transition: all 0.2s;
}

.notif-item-lux.unread {
  background: rgba(40, 167, 69, 0.03);
}

.notif-item-lux:hover {
  background: #f8f9fa;
}

.notif-icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f1f3f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.clickable {
  cursor: pointer;
}

@media (max-width: 991px) {
  .lux-sidebar { width: 80px !important; }
  .logo-text, .ls-wide, .sidebar-section-label, .sidebar-footer, .user-info-text { display: none !important; }
  .lux-nav-item { padding: 0 !important; justify-content: center !important; }
  .lux-nav-item .el-icon { margin: 0 !important; }
}
</style>
