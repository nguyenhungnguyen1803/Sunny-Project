<template>
  <el-container class="admin-lux-layout">
    <!-- Sidebar -->
    <el-aside :width="isCollapsed ? '84px' : '280px'" class="lux-sidebar shadow-lg" :class="{ 'is-collapsed': isCollapsed }">
      <div class="sidebar-header d-flex align-items-center px-4" :class="{ 'justify-content-center': isCollapsed }">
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
          background-color="#111"
          text-color="#888"
          active-text-color="#fff"
        >
          <el-menu-item index="/admin/dashboard" class="lux-nav-item">
            <el-icon><DataBoard /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Tổng Quan</span>
          </el-menu-item>
          <el-sub-menu index="product-management" class="lux-submenu">
            <template #title>
              <el-icon><Goods /></el-icon>
              <span class="ls-wide" v-if="!isCollapsed">Quản Lý Sản Phẩm</span>
            </template>
            <el-menu-item index="/admin/products" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Sản Phẩm</span>
            </el-menu-item>
            <el-menu-item index="/admin/categories" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Danh Mục</span>
            </el-menu-item>
          </el-sub-menu>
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
          
          <el-menu-item index="/admin/revenue" class="lux-nav-item">
            <el-icon><TrendCharts /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Doanh Thu/ Lợi Nhuận</span>
          </el-menu-item>

          <el-menu-item index="/admin/reviews" class="lux-nav-item">
            <el-icon><ChatDotRound /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Quản Lý Đánh Giá</span>
          </el-menu-item>

          <el-sub-menu index="inventory-management" class="lux-submenu">
            <template #title>
              <el-icon><Box /></el-icon>
              <span class="ls-wide" v-if="!isCollapsed">Quản Lý Kho</span>
            </template>
            <el-menu-item index="/admin/suppliers" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Nhà Cung Cấp</span>
            </el-menu-item>
            <el-menu-item index="/admin/purchase-orders" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Phiếu Nhập Hàng</span>
            </el-menu-item>
            <el-menu-item index="/admin/inventory-audit" class="lux-nav-item sub-item">
              <div class="dot"></div>
              <span class="ls-wide">Duyệt Kiểm Kê</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/admin/system-config" class="lux-nav-item">
            <el-icon><Setting /></el-icon>
            <span class="ls-wide" v-if="!isCollapsed">Cấu Hình Hệ Thống</span>
          </el-menu-item>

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
          <div class="search-trigger" @click="openSearch">
            <i class="bi bi-search text-muted"></i>
            <span class="ms-2 smaller text-muted ls-wide d-none d-md-inline">Tìm kiếm... (Ctrl+K)</span>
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

    <!-- Global Search Modal -->
    <el-dialog
      v-model="searchVisible"
      :show-close="false"
      width="600px"
      class="lux-search-dialog"
      destroy-on-close
    >
      <template #header>
        <div class="search-input-wrap d-flex align-items-center">
          <i class="bi bi-search me-3 fs-5 text-accent"></i>
          <input 
            v-model="searchQuery" 
            placeholder="Tìm kiếm trang quản lý..." 
            class="search-input border-0 w-100"
            @keyup.enter="handleSearchEnter"
            ref="searchInputRef"
          />
          <div class="search-esc small text-muted px-2 py-1 rounded bg-light ms-2">ESC</div>
        </div>
      </template>

      <div class="search-results-lux px-2">
        <!-- Recent Results -->
        <div v-if="!searchQuery && recentVisits.length > 0" class="search-section mb-4">
          <div class="section-label x-small fw-800 ls-widest text-muted mb-3 text-uppercase">VỪA TRUY CẬP</div>
          <div class="recent-grid d-flex flex-wrap gap-2">
            <div 
              v-for="page in recentVisits" 
              :key="page.path" 
              class="recent-item p-2 rounded-3 border d-flex align-items-center gap-2 clickable"
              @click="navigateTo(page.path)"
            >
              <el-icon class="smaller text-accent"><component :is="page.icon" /></el-icon>
              <span class="smaller fw-bold ls-tight">{{ page.name }}</span>
            </div>
          </div>
        </div>

        <!-- Filtered Results -->
        <div v-if="searchQuery" class="search-section">
          <div class="section-label x-small fw-800 ls-widest text-muted mb-3 text-uppercase">KẾT QUẢ TÌM KIẾM</div>
          <div v-if="filteredPages.length > 0" class="results-list">
            <div 
              v-for="page in filteredPages" 
              :key="page.path" 
              class="result-item p-3 mb-2 rounded-4 d-flex align-items-center justify-content-between clickable"
              @click="navigateTo(page.path)"
            >
              <div class="d-flex align-items-center gap-3">
                <div class="result-icon bg-light p-2 rounded-3">
                  <el-icon class="fs-5"><component :is="page.icon" /></el-icon>
                </div>
                <div>
                  <div class="fw-800 small ls-tight">{{ page.name }}</div>
                  <div class="x-small text-muted">{{ page.subtitle }}</div>
                </div>
              </div>
              <i class="bi bi-chevron-right text-muted x-small"></i>
            </div>
          </div>
          <div v-else class="text-center py-5 opacity-50">
            <i class="bi bi-search fs-3 d-block mb-2"></i>
            <span class="smaller fw-bold">Không tìm thấy kết quả nào</span>
          </div>
        </div>

        <!-- Quick Suggestions -->
        <div v-if="!searchQuery" class="search-section">
          <div class="section-label x-small fw-800 ls-widest text-muted mb-3 text-uppercase">TRANG CHÍNH</div>
          <div class="results-list">
            <div 
              v-for="page in adminPages.slice(0, 5)" 
              :key="page.path" 
              class="result-item p-3 mb-2 rounded-4 d-flex align-items-center justify-content-between clickable"
              @click="navigateTo(page.path)"
            >
              <div class="d-flex align-items-center gap-3">
                <div class="result-icon bg-light p-2 rounded-3">
                  <el-icon class="fs-5"><component :is="page.icon" /></el-icon>
                </div>
                <div>
                  <div class="fw-800 small ls-tight">{{ page.name }}</div>
                  <div class="x-small text-muted">{{ page.subtitle }}</div>
                </div>
              </div>
              <i class="bi bi-chevron-right text-muted x-small"></i>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </el-container>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DataBoard, Goods, List, User, SwitchButton, Ticket, Expand, Fold, Box, TrendCharts, ChatDotRound, Setting } from '@element-plus/icons-vue';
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
const searchVisible = ref(false);
const searchQuery = ref('');
const searchInputRef = ref(null);
const recentVisits = ref(JSON.parse(localStorage.getItem('admin_recent_visits') || '[]'));

const adminPages = [
  { name: 'Tổng Quan', subtitle: 'Phân tích dữ liệu & Báo cáo', path: '/admin/dashboard', icon: DataBoard },
  { name: 'Sản Phẩm', subtitle: 'Quản lý kho lưu trữ', path: '/admin/products', icon: Goods },
  { name: 'Danh Mục', subtitle: 'Cấu trúc ngành hàng', path: '/admin/categories', icon: List },
  { name: 'Quản Lý Đơn Hàng', subtitle: 'Hệ thống xử lý đơn hàng', path: '/admin/orders', icon: List },
  { name: 'Quản Lý Người Dùng', subtitle: 'Danh mục nhân sự', path: '/admin/users', icon: User },
  { name: 'Quản Lý Khuyến Mãi', subtitle: 'Chiến dịch Voucher', path: '/admin/vouchers', icon: Ticket },
  { name: 'Doanh Thu/ Lợi Nhuận', subtitle: 'Thống kê tài chính', path: '/admin/revenue', icon: TrendCharts },
  { name: 'Quản Lý Đánh Giá', subtitle: 'Phản hồi khách hàng', path: '/admin/reviews', icon: ChatDotRound },
  { name: 'Nhà Cung Cấp', subtitle: 'Đối tác cung ứng', path: '/admin/suppliers', icon: Box },
  { name: 'Phiếu Nhập Hàng', subtitle: 'Quản lý nhập kho', path: '/admin/purchase-orders', icon: Box },
  { name: 'Duyệt Kiểm Kê', subtitle: 'Kiểm kê thực tế', path: '/admin/inventory-audit', icon: Box },
  { name: 'Cấu Hình Hệ Thống', subtitle: 'Thông số vận hành', path: '/admin/system-config', icon: Setting },
];

const filteredPages = computed(() => {
  if (!searchQuery.value) return [];
  const query = searchQuery.value.toLowerCase();
  return adminPages.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.subtitle.toLowerCase().includes(query)
  );
});

const openSearch = () => {
  searchVisible.value = true;
  searchQuery.value = '';
  setTimeout(() => {
    if (searchInputRef.value) searchInputRef.value.focus();
  }, 100);
};

const navigateTo = (path) => {
  searchVisible.value = false;
  router.push(path);
  trackVisit(path);
};

const handleSearchEnter = () => {
  if (filteredPages.value.length > 0) {
    navigateTo(filteredPages.value[0].path);
  }
};

const trackVisit = (path) => {
  const page = adminPages.find(p => p.path === path);
  if (!page) return;

  const history = [...recentVisits.value];
  const existingIdx = history.findIndex(p => p.path === path);
  
  if (existingIdx > -1) {
    history.splice(existingIdx, 1);
  }
  
  history.unshift({ name: page.name, path: page.path, icon: page.icon.__name ||'component' });
  const limited = history.slice(0, 6);
  
  recentVisits.value = limited;
  localStorage.setItem('admin_recent_visits', JSON.stringify(limited));
};

// Keyboard shortcut
onMounted(() => {
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });
  // Track initial page
  trackVisit(route.path);
});

import { watch } from 'vue';
watch(() => route.path, (newPath) => {
  trackVisit(newPath);
});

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
      // Trích xuất mã đơn hàng nếu link tới /admin/orders
      if (url.includes('/admin/orders')) {
        const match = (notif.title + ' ' + notif.message).match(/#([a-zA-Z0-9_-]+)/);
        if (match) {
          url += (url.includes('?') ? '&' : '?') + 'search=' + match[1];
        }
      } else if (url.includes('purchase-order')) {
        url = '/admin/purchase-orders';
        const match = (notif.title + ' ' + notif.message).match(/(PO-[a-zA-Z0-9_-]+)/i);
        if (match) {
          url += '?search=' + match[1];
        }
      } else if (url.includes('inventory/audit')) {
        url = '/admin/inventory-audit';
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

const currentPageName = computed(() => {
  const path = route.path;
  if (path.includes('dashboard')) return 'Trung Tâm Điều Khiển';
  if (path.includes('products')) return 'Kho Lưu Trữ Sản Phẩm';
  if (path.includes('orders')) return 'Hệ Thống Đơn Hàng';
  if (path.includes('users')) return 'Danh Mục Nhân Sự';
  if (path.includes('vouchers')) return 'Chiến Dịch Khuyến Mãi';
  if (path.includes('suppliers')) return 'Quản Lý Nhà Cung Cấp';
  if (path.includes('purchase-orders')) return 'Quản Lý Phiếu Nhập Hàng';
  if (path.includes('reviews')) return 'Quản Lý Đánh Giá';
  if (path.includes('system-config')) return 'Cấu Hình Hệ Thống';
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
  if (path.includes('reviews')) return 'Phản hồi & Kiểm duyệt đánh giá khách hàng';
  if (path.includes('system-config')) return 'Tùy chỉnh thông số vận hành hệ thống';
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
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Perfect alignment when collapsed */
.admin-menu-lux {
  background: transparent;
  padding: 0 15px;
  transition: padding 0.3s ease;
}

.is-collapsed .admin-menu-lux {
  padding: 0 !important;
}

.is-collapsed .lux-nav-item,
.is-collapsed :deep(.el-sub-menu__title) {
  padding: 0 !important;
  justify-content: center !important;
  margin: 0 auto !important;
  width: 64px !important;
  display: flex !important;
  align-items: center !important;
}
.admin-menu-lux :deep(.el-menu-item.is-active) {
  background: rgba(255,255,255,0.08) !important;
  color: white !important;
  box-shadow: inset 4px 0 0 -1px var(--sunny-primary, #28a745);
}

.is-collapsed .lux-nav-item i, 
.is-collapsed .lux-nav-item .el-icon,
.is-collapsed :deep(.el-sub-menu__title) i,
.is-collapsed :deep(.el-sub-menu__title) .el-icon {
  margin-right: 0 !important;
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
  font-size: 0.85rem !important;
  border-radius: 12px;
  background-color: transparent !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
}

.lux-submenu :deep(.el-sub-menu__title:hover) {
  background: rgba(255,255,255,0.05) !important;
  color: white !important;
}

/* Force dark background for expanded area */
.admin-menu-lux :deep(.el-menu) {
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

/* Cleaned up old custom triggers */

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
/* Cleaned up old popover styles */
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

.notification-trigger {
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

.search-trigger {
  height: 40px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-radius: 20px;
  background: #f5f5f5;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.search-trigger:hover {
  background: white;
  border-color: rgba(40, 167, 69, 0.2);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  transform: translateY(-2px);
}

.notification-trigger:hover {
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
  .lux-sidebar { width: 84px !important; }
  .logo-text, .ls-wide, .sidebar-section-label, .sidebar-footer, .user-info-text { display: none !important; }
  .lux-nav-item { padding: 0 !important; justify-content: center !important; margin: 0 15px 5px 15px !important; width: 54px !important; }
  .lux-nav-item .el-icon { margin: 0 !important; }
}

/* Search Modal Styles */
.lux-search-dialog :deep(.el-dialog) {
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(0,0,0,0.05);
  margin-top: 15vh !important;
}

.lux-search-dialog :deep(.el-dialog__header) {
  padding: 20px 25px;
  margin: 0;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.lux-search-dialog :deep(.el-dialog__body) {
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
}

.search-input {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  outline: none;
}

.search-input::placeholder {
  color: #adb5bd;
  font-weight: 500;
}

.search-esc {
  font-size: 0.65rem;
  font-weight: 800;
  border: 1px solid #dee2e6;
}

.recent-item {
  background: #f8f9fa;
  border: 1px solid #eee !important;
  transition: all 0.2s;
}

.recent-item:hover {
  background: white;
  border-color: #28a745 !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.result-item {
  transition: all 0.2s;
  border: 1px solid transparent;
}

.result-item:hover {
  background: rgba(40, 167, 69, 0.04);
  border-color: rgba(40, 167, 69, 0.1);
  transform: translateX(5px);
}

.result-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1a1a1a;
}

.result-item:hover .result-icon {
  background: #28a745 !important;
  color: white;
}
</style>
