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
.account-page-lux {
    display: flex;
    min-height: 100vh;
    background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%);
}

/* Sidebar */
.sidebar-lux {
    width: 300px;
    background: linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%);
    border-right: 1px solid rgba(212, 175, 55, 0.1);
    display: flex;
    flex-direction: column;
    padding: 2rem 0;
    position: sticky;
    top: 0;
    height: 100vh;
    flex-shrink: 0;
}

.sidebar-header {
    padding: 1rem 1.5rem 2rem;
    text-align: center;
    border-bottom: 1px solid rgba(212, 175, 55, 0.1);
    margin-bottom: 1rem;
}

.user-avatar-wrap {
    position: relative;
    display: inline-block;
    margin-bottom: 1rem;
}

.user-avatar,
.user-avatar-placeholder {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    border: 3px solid transparent;
    background: linear-gradient(#1a1a1a, #1a1a1a) padding-box,
                linear-gradient(135deg, #d4af37 0%, #c9a227 50%, #b8860b 100%) border-box;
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
    font-size: 2rem;
    font-weight: 700;
    color: #d4af37;
    background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
}

.avatar-glow {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100px;
    height: 100px;
    background: radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, transparent 70%);
    border-radius: 50%;
    z-index: 1;
    animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
    50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
}

.user-info {
    color: #fff;
}

.user-name {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    margin: 0 0 0.25rem;
    letter-spacing: 0.02em;
}

.user-role {
    font-size: 0.75rem;
    color: #d4af37;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    font-weight: 600;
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
    padding: 1rem 1.5rem;
    color: rgba(255, 255, 255, 0.6);
    text-decoration: none;
    font-weight: 500;
    font-size: 0.95rem;
    transition: all 0.3s ease;
    position: relative;
    border-left: 3px solid transparent;
}

.nav-item:hover {
    color: #fff;
    background: rgba(212, 175, 55, 0.05);
    border-left-color: rgba(212, 175, 55, 0.3);
}

.nav-item.active {
    color: #d4af37;
    background: linear-gradient(90deg, rgba(212, 175, 55, 0.15) 0%, transparent 100%);
    border-left-color: #d4af37;
}

.nav-item i {
    font-size: 1.25rem;
    width: 24px;
    text-align: center;
}

/* Footer */
.sidebar-footer {
    padding: 1rem 1.5rem;
    border-top: 1px solid rgba(212, 175, 55, 0.1);
}

.logout-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    width: 100%;
    padding: 0.875rem 1rem;
    background: transparent;
    border: 1px solid rgba(255, 100, 100, 0.3);
    border-radius: 12px;
    color: rgba(255, 100, 100, 0.8);
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.3s ease;
}

.logout-btn:hover {
    background: rgba(255, 100, 100, 0.1);
    border-color: rgba(255, 100, 100, 0.5);
    color: #ff6b6b;
}

/* Main Content */
.main-content-lux {
    flex: 1;
    padding: 2rem;
    min-height: 100vh;
    overflow-y: auto;
}

/* Responsive */
@media (max-width: 992px) {
    .sidebar-lux {
        width: 80px;
        padding: 1rem 0;
    }

    .sidebar-header {
        padding: 1rem 0.5rem;
    }

    .user-avatar,
    .user-avatar-placeholder {
        width: 50px;
        height: 50px;
        font-size: 1.25rem;
    }

    .avatar-glow {
        width: 60px;
        height: 60px;
    }

    .user-info {
        display: none;
    }

    .nav-item {
        padding: 1rem;
        justify-content: center;
    }

    .nav-item span {
        display: none;
    }

    .nav-item i {
        font-size: 1.5rem;
    }

    .logout-btn span {
        display: none;
    }

    .main-content-lux {
        /* Sticky sidebar eliminates need for margin */
        padding: 1.5rem;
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
        flex-direction: row;
        padding: 0;
        border-right: none;
        border-bottom: 1px solid rgba(212, 175, 55, 0.1);
    }

    .sidebar-header {
        display: none;
    }

    .sidebar-nav {
        display: flex;
        padding: 0;
        overflow-x: auto;
        flex: 1;
    }

    .nav-item {
        padding: 1rem;
        border-left: none;
        border-bottom: 3px solid transparent;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.7rem;
    }

    .nav-item span {
        display: block;
    }

    .nav-item i {
        font-size: 1.25rem;
    }

    .nav-item.active {
        border-bottom-color: #d4af37;
        border-left: none;
        background: transparent;
    }

    .sidebar-footer {
        display: none;
    }

    .main-content-lux {
        margin-left: 0;
        padding: 1rem;
    }
}
</style>
