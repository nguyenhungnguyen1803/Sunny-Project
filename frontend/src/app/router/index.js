import { createRouter, createWebHistory } from 'vue-router';

const routes = [
    {
        path: '/',
        name: 'Home',
        component: () => import('../pages/HomePage.vue'),
    },
    {
        path: '/products',
        name: 'Products',
        component: () => import('../pages/ProductPage.vue'),
    },
    {
        path: '/products/:slug',
        name: 'ProductDetail',
        component: () => import('../pages/ProductDetailPage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/about',
        name: 'About',
        component: () => import('../pages/AboutPage.vue'),
    },
    {
        path: '/wishlist',
        name: 'Wishlist',
        component: () => import('../pages/WishlistPage.vue'),
    },
    {
        path: '/cart',
        name: 'Cart',
        component: () => import('../pages/CartPage.vue'),
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../pages/LoginPage.vue'),
    },
    {
        path: '/oauth/callback',
        name: 'OAuthCallback',
        component: () => import('../pages/OAuthCallback.vue'),
    },
    {
        path: '/complete-registration',
        name: 'CompleteRegistration',
        component: () => import('../pages/CompleteRegistrationPage.vue'),
    },
    {
        path: '/admin',
        component: () => import('../layouts/AdminLayout.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' },
        children: [
            {
                path: 'dashboard',
                name: 'AdminDashboard',
                component: () => import('../pages/admin/DashboardPage.vue'),
            },
            {
                path: 'products',
                name: 'AdminProducts',
                component: () => import('../pages/admin/DashboardPage.vue'), // Placeholder
            },
            {
                path: 'orders',
                name: 'AdminOrders',
                component: () => import('../pages/admin/DashboardPage.vue'), // Placeholder
            },
            {
                path: 'users',
                name: 'AdminUsers',
                component: () => import('../pages/admin/DashboardPage.vue'), // Placeholder
            }
        ]
    },
    {
        path: '/account',
        component: () => import('../pages/AccountPage.vue'),
        meta: { requiresAuth: true },
        children: [
            {
                path: '',
                redirect: '/account/profile'
            },
            {
                path: 'profile',
                name: 'MyProfile',
                component: () => import('../components/profile/MyProfile.vue'),
            },
            {
                path: 'orders',
                name: 'MyOrders',
                component: () => import('../components/profile/MyOrders.vue'),
            },
            {
                path: 'addresses',
                name: 'MyAddresses',
                component: () => import('../components/profile/MyAddresses.vue'),
            },
            {
                path: 'change-password',
                name: 'ChangePassword',
                component: () => import('../components/profile/ChangePassword.vue'),
            }
        ]
    },
    {
        path: '/profile',
        redirect: '/account',
        meta: { requiresAuth: true }
    },
    {
        path: '/staff',
        component: () => import('../layouts/StaffLayout.vue'),
        meta: { requiresAuth: true, role: 'STAFF' },
        children: [
            {
                path: 'orders',
                name: 'StaffOrders',
                component: () => import('../pages/staff/StaffOrderPage.vue'),
            },
            {
                path: 'products',
                name: 'StaffProducts',
                component: () => import('../pages/staff/StaffProductPage.vue'),
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('../pages/NotFound.vue'),
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition;
        } else {
            return { top: 0 };
        }
    },
});

router.beforeEach((to, from, next) => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (to.meta.requiresAuth && !user) {
        next('/login');
    } else if (to.meta.role && user?.role !== to.meta.role) {
        next('/');
    } else {
        next();
    }
});

export default router;
