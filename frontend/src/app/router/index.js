import { createRouter, createWebHistory } from 'vue-router';

const routes = [
    {
        path: '/',
        name: 'Home',
        component: () => import('../pages/HomePage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/products',
        name: 'Products',
        component: () => import('../pages/ProductPage.vue'),
        meta: { customerOnly: true },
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
        meta: { customerOnly: true },
    },
    {
        path: '/magazine',
        name: 'Magazine',
        component: () => import('../pages/MagazinePage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/size-guide',
        name: 'SizeGuide',
        component: () => import('../pages/SizeGuidePage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/wishlist',
        name: 'Wishlist',
        component: () => import('../pages/WishlistPage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/cart',
        name: 'Cart',
        component: () => import('../pages/CartPage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/checkout',
        name: 'Checkout',
        component: () => import('../pages/CheckoutPage.vue'),
        meta: { requiresAuth: true, customerOnly: true },
    },
    {
        path: '/checkout/success',
        name: 'OrderSuccess',
        component: () => import('../pages/OrderSuccessPage.vue'),
        meta: { requiresAuth: true, customerOnly: true },
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../pages/LoginPage.vue'),
    },
    {
        path: '/forgot-password',
        name: 'ForgotPassword',
        component: () => import('../pages/ForgotPasswordPage.vue'),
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
                component: () => import('../pages/admin/AdminProductPage.vue'),
            },
            {
                path: 'categories',
                name: 'AdminCategories',
                component: () => import('../pages/admin/AdminCategoryPage.vue'),
            },
            {
                path: 'orders',
                name: 'AdminOrders',
                component: () => import('../pages/admin/AdminOrderPage.vue'),
            },
            {
                path: 'users',
                name: 'AdminUsers',
                component: () => import('../pages/admin/AdminUserPage.vue'),
            },
            {
                path: 'vouchers',
                name: 'AdminVouchers',
                component: () => import('../pages/admin/AdminVoucherPage.vue'),
            },
            {
                path: 'vouchers/create',
                name: 'AdminVoucherCreate',
                component: () => import('../pages/admin/AdminVoucherPage.vue'),
            },
            {
                path: 'suppliers',
                name: 'AdminSuppliers',
                component: () => import('../pages/admin/AdminSupplierPage.vue'),
            },
            {
                path: 'purchase-orders',
                name: 'AdminPurchaseOrders',
                component: () => import('../pages/admin/AdminPurchaseOrderPage.vue'),
            },

            {
                path: 'inventory-audit',
                name: 'AdminInventoryAudit',
                component: () => import('../pages/admin/AdminInventoryAuditPage.vue'),
            },
            {
                path: 'revenue',
                name: 'AdminRevenue',
                component: () => import('../pages/admin/AdminRevenuePage.vue'),
            },
            {
                path: 'reviews',
                name: 'AdminReviews',
                component: () => import('../pages/admin/AdminReviewPage.vue'),
            },
            {
                path: 'system-config',
                name: 'AdminSystemConfig',
                component: () => import('../pages/admin/AdminSystemConfigPage.vue'),
            },
        ]
    },
    {
        path: '/account',
        component: () => import('../pages/AccountPage.vue'),
        meta: { requiresAuth: true, customerOnly: true },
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
        meta: { requiresAuth: true, customerOnly: true }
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
                component: () => import('../pages/staff/StaffInventoryPage.vue'),
            },
            {
                path: 'purchase-orders',
                name: 'StaffPurchaseOrders',
                component: () => import('../pages/staff/StaffPurchaseOrderPage.vue'),
            },
            {
                path: 'inventory',
                redirect: 'products'
            },
            {
                path: 'profile',
                name: 'StaffProfile',
                component: () => import('../pages/admin/ProfilePage.vue'),
            }
        ]
    },
    {
        path: '/order-tracking',
        name: 'OrderTracking',
        component: () => import('../pages/OrderTrackingPage.vue'),
        meta: { customerOnly: true },
    },
    {
        path: '/maintenance',
        name: 'Maintenance',
        component: () => import('../pages/MaintenancePage.vue'),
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
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    // Check if route requires authentication
    if (to.meta.requiresAuth && !user) {
        localStorage.setItem('redirectAfterLogin', to.fullPath);
        next('/login');
        return;
    }

    // Check for mandatory password creation (Google users)
    if (user && !user.hasPassword) {
        if (to.path !== '/complete-registration' && to.path !== '/oauth/callback' && to.path !== '/login') {
            next('/complete-registration');
            return;
        }
    }

    // Check if route requires specific role (admin/staff routes)
    if (to.meta.role && user?.role !== to.meta.role) {
        next('/');
        return;
    }

    // Check if route is customer-only and user is admin or staff
    if (to.meta.customerOnly && user) {
        if (user.role === 'ADMIN') {
            next('/admin/dashboard');
            return;
        } else if (user.role === 'STAFF') {
            next('/staff/orders');
            return;
        }
    }

    next();
});

export default router;
