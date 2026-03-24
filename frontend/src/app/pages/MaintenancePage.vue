<template>
  <div class="maintenance-container d-flex flex-column align-items-center justify-content-center h-100 flex-grow-1 p-4 py-5">
    <div class="maintenance-card glass-card rounded-5 p-5 text-center shadow-lg">
      <div class="brand-section mb-5">
        <img src="../assets/image/sunny_logo.png" alt="Sunny Logo" class="brand-logo mb-3">
        <h2 class="fw-800 ls-widest text-uppercase luxury-text-gold">{{ systemConfig.store.name }}</h2>
      </div>

      <div class="maintenance-icon mb-4">
        <div class="pulse-ring"></div>
        <i class="bi bi-tools fs-1"></i>
      </div>

      <h1 class="display-5 fw-800 mb-3">BẢO TRÌ HỆ THỐNG</h1>
      <p class="lead-lux text-muted mb-4 mx-auto" style="max-width: 500px;">
        {{ systemConfig.maintenance.message || 'Chúng tôi đang nâng cấp hệ thống để mang lại trải nghiệm tốt nhất cho bạn. Vui lòng quay lại sau.' }}
      </p>

      <div v-if="systemConfig.maintenance.endTime" class="countdown-section mb-5">
        <div class="smaller ls-widest text-uppercase fw-bold opacity-50 mb-2">DỰ KIẾN HOÀN THÀNH</div>
        <div class="fw-800 fs-4 text-main">{{ formatDateTime(systemConfig.maintenance.endTime) }}</div>
      </div>

      <div class="contact-footer mt-5 pt-4 border-top">
        <div v-if="!systemConfig.store.onlineOnly && systemConfig.store.address" class="mb-3">
          <p class="text-muted smaller mb-1"><i class="bi bi-geo-alt me-2"></i>ĐỊA CHỈ CỬA HÀNG</p>
          <div class="fw-700 smaller">{{ systemConfig.store.address }}</div>
        </div>
        <p class="text-muted smaller mb-2">Cần hỗ trợ gấp? Liên hệ với chúng tôi:</p>
        <div class="d-flex justify-content-center gap-4">
          <a :href="'tel:' + systemConfig.store.phone" class="contact-link">
            <i class="bi bi-telephone me-2"></i>{{ systemConfig.store.phone }}
          </a>
          <a :href="'mailto:' + systemConfig.store.email" class="contact-link">
            <i class="bi bi-envelope me-2"></i>{{ systemConfig.store.email }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import useStore from '../store/index';
const { systemConfig } = useStore();

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.maintenance-container {
  background: radial-gradient(circle at center, #ffffff 0%, #f1f3f5 100%);
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.maintenance-card {
  max-width: 700px;
  width: 100%;
  border: 1px solid rgba(212, 175, 55, 0.2);
  transform: translateY(0);
  animation: float 6s ease-in-out infinite;
}

.brand-logo {
  height: 60px;
  width: auto;
}

.luxury-text-gold { color: #d4af37; }
.fw-800 { font-weight: 800; }
.ls-widest { letter-spacing: 0.25em; }

.maintenance-icon {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1a1a1a;
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid #d4af37;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.8); opacity: 0.5; }
  100% { transform: scale(1.5); opacity: 0; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.contact-link {
  color: #1a1a1a;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.9rem;
  transition: color 0.3s ease;
}

.contact-link:hover {
  color: #d4af37;
}

.glass-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}
</style>
