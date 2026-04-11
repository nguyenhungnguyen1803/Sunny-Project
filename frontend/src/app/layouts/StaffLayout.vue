<template>
  <el-container class="staff-lux-layout">
    <!-- Sidebar -->
    <el-aside :width="isCollapsed ? '84px' : '260px'" class="lux-sidebar shadow-lg" :class="{ 'is-collapsed': isCollapsed }">
      <div class="sidebar-header d-flex align-items-center px-4" :class="{ 'justify-content-center': isCollapsed }">
        <img src="@/app/assets/image/sunny_logo.png" alt="Sunny Logo" class="staff-logo-lux" />
        <div class="logo-text ms-3 d-flex flex-column" v-if="!isCollapsed">
          <span class="text-white fw-800 ls-wide small">SUNNY</span>
          <span class="text-accent smaller fw-bold ls-widest mt-n1 text-uppercase">Staff</span>
        </div>
      </div>

      <div class="sidebar-content mt-4 flex-grow-1 overflow-y-auto">
        <div class="sidebar-section-label px-4 text-muted ls-widest x-small mb-3 text-uppercase" v-if="!isCollapsed">CÔNG VIỆC</div>
        
        <el-menu
          :default-active="activeMenu"
          class="staff-menu-lux border-0"
          router
          :collapse="isCollapsed"
          background-color="#111"
          text-color="#888"
          active-text-color="#fff"
        >
          <el-menu-item index="/staff/orders" class="lux-nav-item">
            <el-icon><List /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Đơn Hàng</span>
          </el-menu-item>

          <el-sub-menu index="inventory-management" class="lux-submenu">
            <template #title>
              <el-icon><Box /></el-icon>
              <span class="ls-wide" v-if="!isCollapsed">Quản Lý Kho</span>
            </template>
            <el-menu-item index="/staff/products" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Tồn Kho / Kiểm kê</span>
            </el-menu-item>
            <el-menu-item index="/staff/purchase-orders" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Nhập Hàng</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/staff/profile" class="lux-nav-item">
            <el-icon><Avatar /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Hồ Sơ</span>
          </el-menu-item>
          
          <div class="sidebar-divider my-4 mx-4" v-if="!isCollapsed"></div>
          
          <div @click="handleLogout" class="lux-nav-item logout-btn d-flex align-items-center px-4 clickable" :class="isCollapsed ? 'justify-content-center' : 'mx-1'">
            <el-icon><SwitchButton /></el-icon>
            <span class="ls-wide uppercase" v-if="!isCollapsed">Thoát Hệ Thống</span>
          </div>
        </el-menu>
      </div>

      <div class="sidebar-footer p-4" v-if="!isCollapsed">
        <div class="staff-badge d-flex align-items-center gap-2">
          <div class="badge-dot"></div>
          <span class="smaller fw-bold ls-wide">STAFF PORTAL v1.5</span>
        </div>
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
            <h4 class="mb-0 fw-800 text-main ls-tight">{{ currentPageTitle }}</h4>
            <span class="text-muted smaller ls-wide">{{ currentSubtitle }}</span>
          </div>
        </div>
        
        <div class="header-right d-flex align-items-center gap-4">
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
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { List, Box, Avatar, SwitchButton, ShoppingCart } from '@element-plus/icons-vue';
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
      let url = notif.targetUrl;
      if (url.includes('/orders')) {
        const match = (notif.title + ' ' + notif.message).match(/#([a-zA-Z0-9_-]+)/);
        if (match) {
          url += (url.includes('?') ? '&' : '?') + 'search=' + match[1];
        }
      } else if (url.includes('purchase-order')) {
        url = '/staff/purchase-orders';
        const match = (notif.title + ' ' + notif.message).match(/(PO-[a-zA-Z0-9_-]+)/i);
        if (match) {
          url += '?search=' + match[1];
        }
      }
      router.push(url);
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

const currentPageTitle = computed(() => {
  if (route.path.includes('orders')) return 'Quản Lý Đơn Hàng';
  if (route.path.includes('products')) return 'Kiểm Kê Sản Phẩm';
  if (route.path.includes('purchase-orders')) return 'Quản Lý Nhập Hàng';
  if (route.path.includes('profile')) return 'Hồ Sơ Cá Nhân';
  return 'Trang Nhân Viên';
});

const currentSubtitle = computed(() => {
  if (route.path.includes('orders')) return 'Xử lý và cập nhật trạng thái đơn hàng';
  if (route.path.includes('products')) return 'Theo dõi tồn kho và biến thể sản phẩm';
  if (route.path.includes('purchase-orders')) return 'Theo dõi & Quản lý nhập kho';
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
  transition: padding 0.3s ease;
}

.is-collapsed .staff-menu-lux {
  padding: 0 !important;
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
}

.lux-nav-item i, .lux-nav-item .el-icon {
  margin-right: 12px;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Perfect alignment when collapsed */
.is-collapsed .lux-nav-item,
.is-collapsed :deep(.el-sub-menu__title) {
  padding: 0 !important;
  justify-content: center !important;
  margin: 0 auto !important;
  width: 64px !important;
  display: flex !important;
  align-items: center !important;
}

.is-collapsed .lux-nav-item i, 
.is-collapsed .lux-nav-item .el-icon,
.is-collapsed :deep(.el-sub-menu__title) i,
.is-collapsed :deep(.el-sub-menu__title) .el-icon {
  margin-right: 0 !important;
}

.staff-menu-lux :deep(.el-menu-item.is-active) {
  background: rgba(255,255,255,0.08) !important;
  color: white !important;
  box-shadow: inset 4px 0 0 -1px #28a745;
}

.lux-nav-item:hover {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
  transform: translateX(5px);
}

.logout-btn { color: #ff4d4f !important; }
.logout-btn:hover { background: rgba(255, 77, 79, 0.1) !important; }

.sidebar-divider { height: 1px; background: rgba(255,255,255,0.05); }

.lux-submenu :deep(.el-sub-menu__title) {
  color: #888 !important;
  font-weight: 600;
  border-radius: 12px;
  background-color: transparent !important;
  height: 50px !important;
  line-height: 50px !important;
}

.lux-submenu :deep(.el-sub-menu__title:hover) {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
}

.staff-menu-lux :deep(.el-menu) {
  background-color: #111 !important;
}

.sub-item {
  padding-left: 54px !important;
  height: 45px !important;
  line-height: 45px !important;
  margin-top: 2px;
  background-color: #111 !important;
}

.sub-item .ls-wide {
  opacity: 0.7;
  font-size: 0.8rem !important;
}

.sub-item:hover .ls-wide, .sub-item.is-active .ls-wide {
  opacity: 1;
}

.sub-item .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #4b5563;
  margin-right: 12px;
  transition: all 0.3s ease;
}

.sub-item:hover .dot, .sub-item.is-active .dot {
  background: #28a745;
  box-shadow: 0 0 8px rgba(40, 167, 69, 0.6);
  transform: scale(1.2);
}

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

.staff-avatar { background: #111; border: 2px solid #eee; }

/* Main Content */
.lux-main { background-color: #fcfcfc; padding: 2rem !important; }

.content-wrapper-lux {
  max-width: 1400px;
  margin: 0 auto;
}

.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.3s ease; }
.fade-slide-enter-from { opacity: 0; transform: translateY(10px); }
.fade-slide-leave-to { opacity: 0; transform: translateY(-10px); }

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
  .lux-sidebar { width: 84px !important; }
  .logo-text, .ls-wide, .sidebar-section-label, .sidebar-footer, .user-info-text { display: none !important; }
  .lux-nav-item { padding: 0 !important; justify-content: center !important; margin: 0 15px 5px 15px !important; width: 54px !important; }
  .lux-nav-item .el-icon { margin: 0 !important; }
}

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

.clickable {
  cursor: pointer;
}
</style>
