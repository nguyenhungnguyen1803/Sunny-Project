<template>
  <header class="luxury-header sticky-top">
    <nav class="navbar navbar-expand-lg">
      <div class="container py-2">
        <!-- Logo Section -->
        <router-link to="/" class="navbar-brand me-5">
          <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="brand-logo">
        </router-link>

        <!-- Mobile Toggle (Redesigned) -->
        <button class="navbar-toggler border-0 shadow-none p-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
          <div class="toggler-icon">
            <span></span>
            <span></span>
          </div>
        </button>

        <!-- Navbar Content -->
        <div class="collapse navbar-collapse" id="navbarContent">
          <!-- Main Navigation Links -->
          <ul class="navbar-nav mx-auto mb-2 mb-lg-0 nav-links-luxury">
            <li class="nav-item px-lg-3">
              <router-link to="/" class="nav-link-lux" active-class="active">TRANG CHỦ</router-link>
            </li>
            <li 
              class="nav-item px-lg-3 mega-menu-trigger"
              @mouseenter="showMegaMenu"
              @mouseleave="hideMegaMenu"
            >
              <router-link to="/products" class="nav-link-lux" active-class="active">
                SẢN PHẨM <i class="bi bi-chevron-down ms-1 small opacity-50"></i>
              </router-link>
              
              <!-- Mega Menu Content -->
              <div class="mega-menu-wrapper" v-show="isMegaMenuOpen">
                <div class="container py-5">
                  <div class="row g-4">
                    <div 
                      v-for="category in categories" 
                      :key="category.id" 
                      class="col-lg-3"
                    >
                      <h6 class="mega-menu-title">{{ category.name }}</h6>
                      <ul class="mega-menu-list">
                        <li>
                          <router-link 
                            :to="{ path: '/products', query: { category: category.id } }"
                            class="mega-menu-link all-btn"
                            @click="closeMegaMenuNow"
                          >
                            Tất cả {{ category.name }}
                          </router-link>
                        </li>
                        <li v-for="child in category.children" :key="child.id">
                          <router-link 
                            :to="{ path: '/products', query: { category: child.id } }"
                            class="mega-menu-link"
                            @click="closeMegaMenuNow"
                          >
                            {{ child.name }}
                          </router-link>
                        </li>
                      </ul>
                    </div>
                    <!-- Right side promo visual (Optional) -->
                    <div class="col-lg-3 ms-auto d-none d-xl-block">
                      <div class="mega-promo-card">
                        <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="promo-img">
                        <div class="promo-content">
                          <span class="badge-new">NEW</span>
                          <h6>Sunny Collection 2026</h6>
                          <router-link to="/products" class="btn-shop-now" @click="closeMegaMenuNow">Khám phá ngay</router-link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item px-lg-3">
              <router-link to="/about" class="nav-link-lux" active-class="active">VỀ CHÚNG TÔI</router-link>
            </li>
            <!-- Role-based Links -->
            <li class="nav-item px-lg-3" v-if="user?.role === 'ADMIN'">
              <router-link to="/admin" class="nav-link-lux text-danger-highlight" active-class="active">ADMIN PANEL</router-link>
            </li>
            <li class="nav-item px-lg-3" v-if="user?.role === 'STAFF'">
              <router-link to="/admin" class="nav-link-lux text-primary-highlight" active-class="active">STAFF PANEL</router-link>
            </li>
          </ul>

          <!-- Action Side -->
          <div class="header-actions d-flex align-items-center gap-4">
            <!-- Minimalist Search -->
            <form class="search-wrap-lux d-none d-xl-flex" @submit.prevent="handleSearch">
              <input 
                type="text" 
                placeholder="Tìm kiếm..." 
                v-model="searchQuery"
                class="lux-search-input"
              >
              <button type="submit" class="search-btn-icon">
                <i class="bi bi-search"></i>
              </button>
            </form>

            <div class="action-icons d-flex align-items-center gap-3">
              <!-- Notifications -->
              <div v-if="user" class="dropdown">
                <button class="icon-btn-lux position-relative dropdown-toggle border-0 bg-transparent p-0" type="button" id="notifDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-bell"></i>
                  <span v-if="unreadCount > 0" class="badge-count">{{ unreadCount }}</span>
                </button>
                <div class="dropdown-menu dropdown-menu-end notif-dropdown-lux shadow-lg animate-on-show" aria-labelledby="notifDropdown">
                  <div class="dropdown-header-lux d-flex justify-content-between align-items-center p-3 border-bottom">
                    <span class="fw-800 ls-wide small">THÔNG BÁO</span>
                    <button class="btn btn-link btn-sm text-decoration-none smaller" @click="markAllAsRead">Đánh dấu tất cả đã đọc</button>
                  </div>
                  <div class="notif-list-lux">
                    <div 
                      v-for="n in notifications" 
                      :key="n.id" 
                      class="notif-item-lux p-3 border-bottom d-flex gap-3 clickable"
                      :class="{ unread: !n.read }"
                      @click="handleNotifClick(n)"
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
                    <router-link to="/profile" class="smaller w-100 text-decoration-none text-main fw-bold">Xem tất cả thông báo</router-link>
                  </div>
                </div>
              </div>

              <!-- Wishlist -->
              <router-link to="/wishlist" class="icon-btn-lux position-relative">
                <i class="bi bi-heart"></i>
                <span v-if="wishlistCount > 0" class="badge-dot"></span>
              </router-link>

              <!-- Cart -->
              <router-link to="/cart" class="icon-btn-lux position-relative">
                <i class="bi bi-cart3"></i>
                <span v-if="cartCount > 0" class="badge-count">{{ cartCount }}</span>
              </router-link>

              <!-- User Profile -->
              <div v-if="user" class="dropdown">
                <button class="user-avatar-btn dropdown-toggle" type="button" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                  <div class="avatar-circle" v-if="!user?.avatarUrl">
                    {{ user.username?.charAt(0).toUpperCase() || user.firstName?.charAt(0).toUpperCase() || 'U' }}
                  </div>
                  <img 
                    v-else 
                    :src="user.avatarUrl" 
                    :alt="user.username || 'Avatar'"
                    class="avatar-image"
                  />
                </button>
                <ul class="dropdown-menu dropdown-menu-end luxury-dropdown animate-on-show" aria-labelledby="userDropdown">
                  <li class="px-3 py-2 border-bottom mb-2">
                    <div class="fw-800 text-main small text-uppercase ls-widest">TÀI KHOẢN</div>
                    <div class="text-muted smaller mt-1">{{ user.email }}</div>
                  </li>
                  <li><router-link to="/profile" class="dropdown-item-lux">Hồ sơ của tôi</router-link></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button @click="handleLogout" class="dropdown-item-lux text-danger">Đăng xuất</button></li>
                </ul>
              </div>
              
              <router-link v-else to="/login" class="btn-login-lux">
                ĐĂNG NHẬP
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import useStore from '../store/index';
import api from '../../services/axios';
import Swal from 'sweetalert2';

const router = useRouter();
const { cartCount, wishlistCount, user, logout } = useStore();

const notifications = ref([]);
const unreadCount = ref(0);
const categories = ref([]);
const isMegaMenuOpen = ref(false);
let pollInterval = null;
let megaMenuTimeout = null;

const fetchCategories = async () => {
  try {
    const res = await api.get('/categories');
    categories.value = res.data;
  } catch (error) {
    console.error('Error fetching categories');
  }
};

const showMegaMenu = () => { 
  if (megaMenuTimeout) clearTimeout(megaMenuTimeout);
  isMegaMenuOpen.value = true; 
};

const hideMegaMenu = () => { 
  megaMenuTimeout = setTimeout(() => {
    isMegaMenuOpen.value = false; 
  }, 300); // 300ms delay for smoothness
};

const closeMegaMenuNow = () => {
  if (megaMenuTimeout) clearTimeout(megaMenuTimeout);
  isMegaMenuOpen.value = false;
};

const fetchNotifications = async () => {
  if (!user.value) return;
  try {
    const res = await api.get('/notifications');
    notifications.value = res.data;
    const countRes = await api.get('/notifications/unread-count');
    unreadCount.value = countRes.data;
  } catch (error) {
    console.error('Error fetching notifications');
  }
};

const handleNotifClick = async (notif) => {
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

const markAllAsRead = async (e) => {
  e.stopPropagation();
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
  if (type === 'CART_ABANDONED') return 'bi bi-cart-check text-warning';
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

onMounted(() => {
  fetchCategories();
  if (user.value) {
    fetchNotifications();
    pollInterval = setInterval(fetchNotifications, 60000);
  }
});

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval);
});

const searchQuery = ref('');

const handleSearch = () => {
  const query = searchQuery.value.trim();
  if (query) {
    router.push({
      path: '/products',
      query: { search: query }
    });
  } else {
    router.push('/products');
  }
};

const handleLogout = async () => {
  await logout();
  Swal.fire({
    title: 'Đã đăng xuất!',
    text: 'Hẹn gặp lại bạn lần sau.',
    icon: 'success',
    timer: 1500,
    showConfirmButton: false,
    timerProgressBar: true
  });
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.luxury-header {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  z-index: 1050;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.brand-logo {
  height: 50px;
  width: auto;
  transition: transform 0.3s ease;
}

.brand-logo:hover {
  transform: scale(1.05);
}

/* Nav Links */
.nav-link-lux {
  font-size: 0.75rem;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: 0.15em;
  text-decoration: none;
  position: relative;
  padding: 8px 0;
  transition: color 0.3s ease;
}

.nav-link-lux::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--sunny-primary, #28a745);
  transition: width 0.3s ease;
}

.nav-link-lux:hover, .nav-link-lux.active {
  color: var(--sunny-primary, #28a745);
}

.nav-link-lux.active::after {
  width: 100%;
}

.text-danger-highlight { color: #dc3545 !important; }
.text-primary-highlight { color: #0d6efd !important; }

/* Search Wrap */
.search-wrap-lux {
  background: #f5f5f5;
  border-radius: 100px;
  padding: 6px 16px;
  width: 220px;
  transition: all 0.3s ease;
}

.search-wrap-lux:focus-within {
  background: #fff;
  box-shadow: 0 0 0 1.5px #1a1a1a;
  width: 260px;
}

.lux-search-input {
  background: transparent;
  border: none;
  font-size: 0.8rem;
  font-weight: 500;
  outline: none;
  width: 100%;
}

.search-btn-icon {
  background: transparent;
  border: none;
  padding: 0;
  color: #888;
}

/* Icons */
.icon-btn-lux {
  color: #1a1a1a;
  font-size: 1.25rem;
  transition: transform 0.2s ease, color 0.2s ease;
}

.icon-btn-lux:hover {
  color: var(--sunny-primary, #28a745);
  transform: scale(1.15);
}

.badge-dot {
  position: absolute;
  top: 0;
  right: -2px;
  width: 8px;
  height: 8px;
  background: #ff5252;
  border-radius: 50%;
  border: 1.5px solid white;
}

.badge-count {
  position: absolute;
  top: -8px;
  right: -10px;
  background: var(--sunny-primary, #28a745);
  color: white;
  font-size: 0.65rem;
  font-weight: 800;
  min-width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid white;
}

/* User Avatar */
.user-avatar-btn {
  background: transparent;
  border: none;
  padding: 0;
}

.user-avatar-btn::after { display: none; }

.avatar-circle {
  width: 38px;
  height: 38px;
  background: #1a1a1a;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.9rem;
  transition: transform 0.3s ease;
}

.user-avatar-btn:hover .avatar-circle {
  transform: rotate(15deg);
}

.avatar-image {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #1a1a1a;
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.user-avatar-btn:hover .avatar-image {
  transform: scale(1.1);
  border-color: var(--sunny-primary, #28a745);
}

.btn-login-lux {
  font-size: 0.75rem;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: 0.1em;
  text-decoration: none;
  padding: 10px 24px;
  border: 1.5px solid #1a1a1a;
  border-radius: 100px;
  transition: all 0.3s ease;
}

.btn-login-lux:hover {
  background: #1a1a1a;
  color: white;
}

/* Dropdown */
.luxury-dropdown {
  border: none;
  border-radius: 14px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.12);
  padding: 12px;
  min-width: 220px;
  margin-top: 15px !important;
}

.dropdown-item-lux {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 8px;
  color: #1a1a1a;
  text-decoration: none;
  display: block;
  transition: all 0.2s ease;
}

.dropdown-item-lux:hover {
  background: #f8f9fa;
  color: var(--sunny-primary, #28a745);
  transform: translateX(5px);
}

.dropdown-item-lux.text-danger:hover {
  background: #fff5f5;
  color: #dc3545;
}

/* Mobile Toggler */
.toggler-icon {
  width: 24px;
  height: 14px;
  display: flex;
  flex-direction: column;
  justify-content: justify-content-between;
  gap: 6px;
}

.toggler-icon span {
  display: block;
  height: 2px;
  width: 100%;
  background: #1a1a1a;
  transition: all 0.3s ease;
}

.navbar-toggler:not(.collapsed) .toggler-icon span:nth-child(1) {
  transform: translateY(4px) rotate(45deg);
}

.navbar-toggler:not(.collapsed) .toggler-icon span:nth-child(2) {
  transform: translateY(-4px) rotate(-45deg);
}

.animate-on-show {
  animation: slideInUp 0.3s ease-out;
}

@keyframes slideInUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Mega Menu */
.mega-menu-trigger {
  position: static !important;
}

.mega-menu-wrapper {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: white;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  border-top: 1px solid rgba(0,0,0,0.05);
  animation: slideInDown 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 1000;
  padding-top: 10px; /* Bridge the technical gap between trigger and content */
  margin-top: -5px;   /* Pull it slightly up to overlap with trigger area */
}

@keyframes slideInDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.mega-menu-title {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1a1a1a;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 20px;
  position: relative;
  padding-bottom: 10px;
}

.mega-menu-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 2px;
  background: var(--sunny-primary, #28a745);
}

.mega-menu-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.mega-menu-list li {
  margin-bottom: 10px;
}

.mega-menu-link {
  font-size: 0.85rem;
  color: #666;
  text-decoration: none;
  transition: all 0.2s ease;
  display: inline-block;
}

.mega-menu-link:hover {
  color: var(--sunny-primary, #28a745);
  transform: translateX(5px);
}

.mega-menu-link.all-btn {
  font-weight: 700;
  color: #1a1a1a;
}

.mega-promo-card {
  background: #f8f9fa;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  height: 100%;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  text-align: center;
  transition: transform 0.3s ease;
}

.mega-promo-card:hover {
  transform: translateY(-5px);
}

.promo-img {
  width: 80px;
  margin-bottom: 20px;
  opacity: 0.8;
}

.badge-new {
  background: var(--sunny-primary, #28a745);
  color: white;
  font-size: 0.6rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 100px;
  margin-bottom: 10px;
  display: inline-block;
}

.btn-shop-now {
  font-size: 0.7rem;
  font-weight: 800;
  color: #1a1a1a;
  text-decoration: none;
  border-bottom: 2px solid #1a1a1a;
  margin-top: 15px;
  display: inline-block;
  transition: all 0.3s;
}

.btn-shop-now:hover {
  color: var(--sunny-primary, #28a745);
  border-color: var(--sunny-primary, #28a745);
}

/* Notifications */
.notif-dropdown-lux {
  width: 350px;
  background: white;
  border-radius: 16px;
  padding: 0;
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

.icon-btn-lux.dropdown-toggle::after {
  display: none;
}

@media (max-width: 991px) {
  .luxury-header { background: white; }
  .nav-links-luxury { padding-top: 20px; }
  .header-actions { padding: 20px 0; border-top: 1px solid #eee; margin-top: 20px; }
}
</style>
