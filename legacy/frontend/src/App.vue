<script setup>
import { onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router'
import Header from './app/components/Header.vue'
import Footer from './app/components/Footer.vue'
import ChatbotWidget from './app/components/ChatbotWidget.vue'
import { authService } from './services/authService';
import useStore from './app/store/index';

const { setUser, systemConfig, user } = useStore();
const route = useRoute();
const router = useRouter();

const hideHeaderFooter = computed(() => 
  route.path.startsWith('/admin') || 
  route.path.startsWith('/staff')
);

// Maintenance Mode Guard
watch(() => systemConfig.value.maintenance.enabled, (enabled) => {
  if (enabled && user.value?.role !== 'ADMIN' && !route.path.startsWith('/admin') && route.path !== '/maintenance' && route.path !== '/login') {
    router.push('/maintenance');
  }
}, { immediate: true });

// Also watch route changes to enforce maintenance mode
watch(() => route.path, (path) => {
  if (systemConfig.value.maintenance.enabled && user.value?.role !== 'ADMIN' && !path.startsWith('/admin') && path !== '/maintenance' && path !== '/login') {
    router.push('/maintenance');
  }
});

// SEO Metadata Updates
watch(() => systemConfig.value.seo, (seo) => {
  if (seo) {
    document.title = seo.metaTitle || 'Sunny Store';
    
    // Meta Description
    let descMeta = document.querySelector('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.name = 'description';
      document.head.appendChild(descMeta);
    }
    descMeta.content = seo.metaDescription || '';

    // Keywords
    let keywordsMeta = document.querySelector('meta[name="keywords"]');
    if (!keywordsMeta) {
      keywordsMeta = document.createElement('meta');
      keywordsMeta.name = 'keywords';
      document.head.appendChild(keywordsMeta);
    }
    keywordsMeta.content = Array.isArray(seo.keywords) ? seo.keywords.join(', ') : (seo.keywords || '');
  }
}, { immediate: true, deep: true });

onMounted(async () => {
  try {
    const response = await authService.getCurrentUser();
    if (response.success && response.user) {
      setUser(response.user);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
  } catch (error) {
    console.log('User not logged in');
  }
});
</script>

<template>
  <div class="min-vh-100 bg-gray-50 d-flex flex-column">
    <Header v-if="!hideHeaderFooter" />
    <main class="flex-grow-1">
      <router-view />
    </main>
    <Footer v-if="!hideHeaderFooter" />
    <!-- Chatbot AI Widget - hiển thị trên tất cả các trang -->
    <ChatbotWidget />
  </div>
</template>

<style scoped>
/* Add any global app styles here */
</style>
