<template>
    <div class="account-page-lux">
        <!-- Sidebar -->
        <aside class="sidebar-lux">
            <div class="sidebar-header">
                <div class="user-avatar-wrap">
                    <div v-if="user?.avatarUrl" 
                         class="user-avatar"
                         :style="{ backgroundImage: `url(${user.avatarUrl})` }">
                    </div>
                    <div v-else class="user-avatar-placeholder">
                        {{ userInitials }}
                    </div>
                    <div class="avatar-glow"></div>
                </div>
                <div class="user-info">
                    <h4 class="user-name">{{ userFullName }}</h4>
                    <span class="user-role">{{ getRoleLabel(user?.role) }}</span>
                </div>
            </div>

            <nav class="sidebar-nav">
                <router-link 
                    to="/account/profile" 
                    class="nav-item"
                    :class="{ active: $route.path === '/account/profile' }">
                    <i class="bi bi-person-fill"></i>
                    <span>Hồ Sơ Cá Nhân</span>
                </router-link>
                <router-link 
                    to="/account/orders" 
                    class="nav-item"
                    :class="{ active: $route.path === '/account/orders' }">
                    <i class="bi bi-bag-fill"></i>
                    <span>Đơn Hàng Của Tôi</span>
                </router-link>
                <router-link 
                    to="/account/addresses" 
                    class="nav-item"
                    :class="{ active: $route.path === '/account/addresses' }">
                    <i class="bi bi-geo-alt-fill"></i>
                    <span>Địa Chỉ Của Tôi</span>
                </router-link>
                <router-link 
                    to="/account/change-password" 
                    class="nav-item"
                    :class="{ active: $route.path === '/account/change-password' }">
                    <i class="bi bi-shield-lock-fill"></i>
                    <span>Đổi Mật Khẩu</span>
                </router-link>
            </nav>

            <div class="sidebar-footer">
                <button class="logout-btn" @click="handleLogout">
                    <i class="bi bi-box-arrow-right"></i>
                    <span>Đăng Xuất</span>
                </button>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="main-content-lux">
            <router-view></router-view>
        </main>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import useStore from '../store/index';

const router = useRouter();
const { user, logout } = useStore();

const userInitials = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const first = user.value.firstName?.[0] || '';
        const last = user.value.lastName?.[0] || '';
        return (first + last).toUpperCase();
    }
    return 'U';
});

const userFullName = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const firstName = user.value.firstName || '';
        const lastName = user.value.lastName || '';
        return (firstName + ' ' + lastName).trim() || 'Khách hàng';
    }
    return 'Khách hàng';
});

const getRoleLabel = (role) => {
    const labels = { ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng' };
    return labels[role] || 'Khách hàng';
};

const handleLogout = () => {
    logout();
    router.push('/login');
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.account-page-lux {
    display: flex;
    min-height: 80vh; /* Reduced from 100vh to fit better with header/footer */
    background: #f8f9fa;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

/* Sidebar */
.sidebar-lux {
    width: 280px;
    background: #ffffff;
    border-right: 1px solid rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    padding: 2rem 0;
    position: sticky;
    top: 80px; /* Adjust based on header height */
    height: fit-content;
    max-height: calc(100vh - 100px);
    overflow-y: auto;
    flex-shrink: 0;
    z-index: 10;
}

.sidebar-header {
    padding: 1rem 1.5rem 2rem;
    text-align: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    margin-bottom: 1rem;
}

.user-avatar-wrap {
    position: relative;
    display: inline-block;
    margin-bottom: 1rem;
}

.user-avatar,
.user-avatar-placeholder {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    position: relative;
    z-index: 2;
}

.user-avatar {
    background-size: cover;
    background-position: center;
}

.user-avatar-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.75rem;
    font-weight: 700;
    color: #1a1a1a;
    background: #f0f0f0;
}

.avatar-glow {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90px;
    height: 90px;
    background: radial-gradient(circle, rgba(40, 167, 69, 0.2) 0%, transparent 70%);
    border-radius: 50%;
    z-index: 1;
}

.user-info {
    color: #1a1a1a;
}

.user-name {
    font-size: 1.1rem;
    font-weight: 800;
    color: #1a1a1a;
    margin: 0 0 0.25rem;
    letter-spacing: -0.01em;
}

.user-role {
    font-size: 0.7rem;
    color: var(--sunny-primary, #28a745);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-weight: 800;
}

/* Navigation */
.sidebar-nav {
    flex: 1;
    padding: 1rem 0;
}

.nav-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.875rem 1.5rem;
    color: #666;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9rem;
    transition: all 0.2s ease;
    position: relative;
    margin: 0.25rem 1rem;
    border-radius: 12px;
}

.nav-item:hover {
    color: #1a1a1a;
    background: #f8f9fa;
}

.nav-item.active {
    color: #fff;
    background: #1a1a1a;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.nav-item i {
    font-size: 1.1rem;
    width: 20px;
    text-align: center;
}

/* Footer (Logout) */
.sidebar-footer {
    padding: 1.5rem;
    border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.logout-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    width: 100%;
    padding: 0.75rem 1rem;
    background: #fff5f5;
    border: 1px solid #fee2e2;
    border-radius: 12px;
    color: #dc3545;
    font-weight: 700;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s ease;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.logout-btn:hover {
    background: #dc3545;
    color: #fff;
    border-color: #dc3545;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2);
}

/* Main Content */
.main-content-lux {
    flex: 1;
    padding: 3rem;
    background: #f8f9fa;
}

/* Responsive */
@media (max-width: 992px) {
    .sidebar-lux {
        width: 80px;
    }

    .sidebar-header {
        padding: 1rem 0.5rem;
    }

    .user-avatar,
    .user-avatar-placeholder {
        width: 45px;
        height: 45px;
        font-size: 1rem;
    }

    .user-info, .nav-item span, .logout-btn span {
        display: none;
    }

    .nav-item {
        margin: 0.25rem 0.5rem;
        padding: 0.75rem;
        justify-content: center;
    }

    .nav-item i {
        font-size: 1.25rem;
    }
}

@media (max-width: 576px) {
    .account-page-lux {
        flex-direction: column;
    }

    .sidebar-lux {
        width: 100%;
        height: auto;
        position: relative;
        top: 0;
        flex-direction: row;
        padding: 0;
        border-right: none;
        border-bottom: 1px solid rgba(0,0,0,0.05);
    }

    .sidebar-header, .sidebar-footer {
        display: none;
    }

    .sidebar-nav {
        display: flex;
        padding: 0;
        overflow-x: auto;
    }

    .nav-item {
        margin: 0;
        padding: 1rem;
        border-radius: 0;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.7rem;
        flex: 1;
    }

    .nav-item span {
        display: block;
    }

    .nav-item.active {
        background: transparent;
        color: var(--sunny-primary, #28a745);
        border-bottom: 2px solid var(--sunny-primary, #28a745);
        box-shadow: none;
    }
    
    .main-content-lux {
        padding: 1.5rem;
    }
}
</style>
