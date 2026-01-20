<script setup>
import { onMounted, computed } from 'vue';
import { useRoute } from 'vue-router'
import Header from './app/components/Header.vue'
import Footer from './app/components/Footer.vue'
import { authService } from './services/authService';
import useStore from './app/store/index';

const { setUser } = useStore();
const route = useRoute();
const hideHeaderFooter = computed(() => route.path.startsWith('/admin') || route.path.startsWith('/staff'));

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
  </div>
</template>

<style scoped>
/* Add any global app styles here */
</style>
