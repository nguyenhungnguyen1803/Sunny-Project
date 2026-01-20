<template>
  <header class="sticky-top bg-white border-bottom shadow-sm">
    <nav class="navbar navbar-expand-lg navbar-light">
      <div class="container">
        <router-link to="/" class="navbar-brand d-flex align-items-center">
          <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" height="60" class="logo-img">
        </router-link>

        <!-- Mobile Toggle -->
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent" aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Navbar Content -->
        <div class="collapse navbar-collapse" id="navbarContent">
          <!-- Navigation Links -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link to="/" class="nav-link" active-class="active text-warning fw-bold">Home</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/products" class="nav-link" active-class="active text-warning fw-bold">Products</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/about" class="nav-link" active-class="active text-warning fw-bold">About</router-link>
            </li>
            <li class="nav-item" v-if="user?.role === 'ADMIN'">
              <router-link to="/admin" class="nav-link text-danger" active-class="active fw-bold">Admin</router-link>
            </li>
            <li class="nav-item" v-if="user?.role === 'STAFF'">
              <router-link to="/admin" class="nav-link text-primary" active-class="active fw-bold">Staff Panel</router-link>
            </li>
          </ul>

          <!-- Search Bar -->
          <form class="d-flex me-3 position-relative" role="search" @submit.prevent="handleSearch">
            <input 
              class="form-control rounded-pill pe-5" 
              type="search" 
              placeholder="Tìm kiếm sản phẩm..." 
              aria-label="Search"
              v-model="searchQuery"
            >
            <button class="btn position-absolute top-50 end-0 translate-middle-y border-0 pe-3" type="submit">
               <i class="bi bi-search text-muted"></i>
            </button>
          </form>

          <!-- Icons -->
          <div class="d-flex align-items-center gap-3">
            <!-- Wishlist -->
            <router-link to="/wishlist" class="position-relative text-dark text-decoration-none">
              <i class="bi bi-heart fs-5"></i>
              <span v-if="wishlistCount > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning">
                {{ wishlistCount }}
                <span class="visually-hidden">unread messages</span>
              </span>
            </router-link>

            <!-- Cart -->
            <router-link to="/cart" class="position-relative text-dark text-decoration-none">
              <i class="bi bi-cart fs-5"></i>
              <span v-if="cartCount > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning">
                {{ cartCount }}
                <span class="visually-hidden">items in cart</span>
              </span>
            </router-link>

            <!-- User Auth -->
            <div v-if="user" class="dropdown">
              <button class="btn btn-link text-dark text-decoration-none dropdown-toggle p-0" type="button" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-person-circle fs-4"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                <li><router-link to="/profile" class="dropdown-item">Profile</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><button @click="handleLogout" class="dropdown-item text-danger">Logout</button></li>
              </ul>
            </div>
            
            <router-link v-else to="/login" class="btn btn-outline-warning rounded-pill px-4">
              Login
            </router-link>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const router = useRouter();
const { cart, wishlist, user, logout } = useStore();

const searchQuery = ref('');

const cartCount = computed(() => cart.value.reduce((sum, item) => sum + item.quantity, 0));
const wishlistCount = computed(() => wishlist.value.length);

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
/* Bootstrap Icons fallback in case CDN is missing, though usually it's handled via package or CDN in index.html */
/* Add custom overrides if needed */
.nav-link {
    font-weight: 500;
}
</style>
