<script setup>
import ProfileSidebar from '../components/profile/ProfileSidebar.vue';
</script>

<template>
    <div class="account-page">
        <div class="container py-5">
            <div class="page-header mb-4">
                <h1 class="page-title">My Account</h1>
                <p class="page-description">Quản lý thông tin tài khoản và cài đặt của bạn</p>
            </div>

            <div class="row g-4">
                <!-- Sidebar -->
                <div class="col-lg-3 col-md-4">
                    <ProfileSidebar />
                </div>

                <!-- Main Content -->
                <div class="col-lg-9 col-md-8">
                    <router-view v-slot="{ Component }">
                        <transition name="fade" mode="out-in">
                            <component :is="Component" />
                        </transition>
                    </router-view>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.account-page {
    background: linear-gradient(135deg, #FFF8F0 0%, #FFE4CC 100%);
    min-height: 100vh;
}

.page-header {
    text-align: center;
}

.page-title {
    font-size: 2.5rem;
    font-weight: 800;
    background: linear-gradient(135deg, #FB8C00 0%, #F57C00 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 0.5rem;
}

.page-description {
    color: #4a5568;
    font-size: 1.1rem;
    margin: 0;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
    transition: all 0.3s ease;
}

.fade-enter-from {
    opacity: 0;
    transform: translateX(20px);
}

.fade-leave-to {
    opacity: 0;
    transform: translateX(-20px);
}

/* Responsive */
@media (max-width: 768px) {
    .account-page {
        padding: 1rem 0;
    }

    .page-title {
        font-size: 2rem;
    }

    .page-description {
        font-size: 0.95rem;
    }
}
</style>
