<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import useStore from '../../store/index';

const route = useRoute();
const { user } = useStore();

const menuItems = [
    { path: '/account/profile', label: 'My Profile', icon: 'bi-person' },
    { path: '/account/orders', label: 'My Orders', icon: 'bi-bag-check' },
    { path: '/account/addresses', label: 'My Addresses', icon: 'bi-geo-alt' },
    { path: '/account/change-password', label: 'Change Password', icon: 'bi-lock' }
];

const isActive = (path) => {
    return route.path === path;
};

const userInitials = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const firstName = user.value.firstName || '';
        const lastName = user.value.lastName || '';
        if (firstName && lastName) {
            return firstName[0] + lastName[0];
        } else if (firstName) {
            return firstName[0];
        } else if (lastName) {
            return lastName[0];
        }
    }
    return 'U';
});

const userFullName = computed(() => {
    if (user.value?.firstName || user.value?.lastName) {
        const firstName = user.value.firstName || '';
        const lastName = user.value.lastName || '';
        return (firstName + ' ' + lastName).trim() || 'User';
    }
    return 'User';
});
</script>

<template>
    <div class="profile-sidebar">
        <!-- User Info Card -->
        <div class="user-info-card">
            <div class="avatar-wrapper">
                <div v-if="user?.avatarUrl" 
                     class="user-avatar user-avatar-image"
                     :style="{ backgroundImage: `url(${user.avatarUrl})` }">
                </div>
                <div v-else class="user-avatar">
                    {{ userInitials }}
                </div>
            </div>
            <h5 class="user-name">{{ userFullName }}</h5>
            <p class="user-email">{{ user?.email || '' }}</p>
        </div>

        <!-- Menu -->
        <nav class="sidebar-menu">
            <router-link 
                v-for="item in menuItems" 
                :key="item.path"
                :to="item.path"
                class="menu-item"
                :class="{ active: isActive(item.path) }"
            >
                <i :class="['bi', item.icon, 'menu-icon']"></i>
                <span class="menu-label">{{ item.label }}</span>
            </router-link>
        </nav>
    </div>
</template>

<style scoped>
.profile-sidebar {
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    overflow: hidden;
}

.user-info-card {
    padding: 2rem 1.5rem;
    text-align: center;
    background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
    color: white;
}

.avatar-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: 1rem;
}

.user-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    font-weight: 600;
    color: white;
    border: 3px solid rgba(255, 255, 255, 0.5);
    text-transform: uppercase;
}

.user-avatar-image {
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.user-name {
    margin: 0 0 0.5rem 0;
    font-size: 1.25rem;
    font-weight: 600;
}

.user-email {
    margin: 0;
    font-size: 0.875rem;
    opacity: 0.9;
}

.sidebar-menu {
    padding: 0.5rem 0;
}

.menu-item {
    display: flex;
    align-items: center;
    padding: 1rem 1.5rem;
    color: #4a5568;
    text-decoration: none;
    transition: all 0.3s ease;
    border-left: 3px solid transparent;
    position: relative;
}

.menu-item:hover {
    background: #FFF8F0;
    color: #FB8C00;
}

.menu-item.active {
    background: linear-gradient(90deg, rgba(251, 140, 0, 0.1) 0%, transparent 100%);
    color: #FB8C00;
    border-left-color: #FB8C00;
    font-weight: 600;
}

.menu-icon {
    font-size: 1.25rem;
    margin-right: 1rem;
    width: 24px;
    text-align: center;
}

.menu-label {
    font-size: 0.95rem;
}

/* Responsive */
@media (max-width: 768px) {
    .profile-sidebar {
        margin-bottom: 1.5rem;
    }

    .user-info-card {
        padding: 1.5rem 1rem;
    }

    .user-avatar {
        width: 60px;
        height: 60px;
        font-size: 1.5rem;
    }

    .menu-item {
        padding: 0.875rem 1rem;
    }
}
</style>
