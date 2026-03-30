<template>
  <div class="size-guide-page">
    <section class="sg-hero border-bottom">
      <div class="container py-4 py-md-5">
        <nav aria-label="breadcrumb" class="mb-3">
          <ol class="breadcrumb mb-0 small">
            <li class="breadcrumb-item">
              <router-link to="/" class="text-decoration-none text-muted">Trang chủ</router-link>
            </li>
            <li class="breadcrumb-item active" aria-current="page">Hướng dẫn chọn size</li>
          </ol>
        </nav>
        <h1 class="sg-title display-6 fw-bold mb-2">Hướng dẫn chọn size</h1>
        <p class="sg-subtitle text-muted mb-0 lead fs-6">
          Chọn loại sản phẩm để xem hướng dẫn chi tiết
        </p>
      </div>
    </section>

    <div class="container py-4 py-lg-5">
      <div class="row g-4 g-lg-5 align-items-start">
        <!-- Cột trái: chọn loại -->
        <div class="col-lg-4">
          <ProductTypeSelector v-model="selectedProductType" />
        </div>

        <!-- Cột phải: công cụ + nội dung -->
        <div class="col-lg-8">
          <div
            class="toolbar d-flex flex-column flex-sm-row flex-wrap align-items-stretch align-items-sm-center justify-content-between gap-3 mb-4 p-3 rounded-3 border bg-white"
          >
            <div class="d-flex align-items-center gap-2">
              <span class="small text-muted text-nowrap">Đơn vị đo:</span>
              <div class="btn-group" role="group" aria-label="Đơn vị cm hoặc inch">
                <button
                  type="button"
                  class="btn btn-sm px-3"
                  :class="unit === 'cm' ? 'btn-sg-accent' : 'btn-outline-secondary'"
                  :aria-pressed="unit === 'cm'"
                  @click="unit = 'cm'"
                >
                  cm
                </button>
                <button
                  type="button"
                  class="btn btn-sm px-3"
                  :class="unit === 'inch' ? 'btn-sg-accent' : 'btn-outline-secondary'"
                  :aria-pressed="unit === 'inch'"
                  @click="unit = 'inch'"
                >
                  inch
                </button>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-outline-dark border-0 text-decoration-underline text-muted unsure-btn"
              @click="scrollToHelp"
            >
              Không chắc size?
            </button>
          </div>

          <SizeGuideContent :type="selectedProductType" :unit="unit" />

          <div
            id="size-help-cta"
            ref="helpRef"
            class="help-panel rounded-3 p-4 mt-5 border"
            tabindex="-1"
          >
            <div class="d-flex flex-column flex-md-row gap-3 align-items-start justify-content-between">
              <div>
                <h2 class="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <MessageCircle :size="20" :stroke-width="2" class="text-sg" />
                  Vẫn phân vân về size?
                </h2>
                <p class="small text-muted mb-0">
                  Đội ngũ Sunny có thể gợi ý size dựa trên số đo hoặc hình ảnh sản phẩm bạn quan tâm. Liên hệ qua hotline, email hoặc chat trên fanpage trong giờ làm việc.
                </p>
              </div>
              <div class="d-flex flex-column gap-2 flex-shrink-0">
                <a
                  v-if="systemConfig.store.phone"
                  :href="'tel:' + systemConfig.store.phone.replace(/\s/g, '')"
                  class="btn btn-sg-accent btn-sm px-4"
                >
                  Gọi {{ systemConfig.store.phone }}
                </a>
                <a
                  v-if="systemConfig.store.email"
                  :href="'mailto:' + systemConfig.store.email + '?subject=Hỗ trợ chọn size'"
                  class="btn btn-outline-secondary btn-sm"
                >
                  Gửi email
                </a>
                <router-link v-else to="/about" class="btn btn-outline-secondary btn-sm">
                  Về Sunny &amp; liên hệ
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { MessageCircle } from 'lucide-vue-next';
import ProductTypeSelector from '../components/size-guide/ProductTypeSelector.vue';
import SizeGuideContent from '../components/size-guide/SizeGuideContent.vue';
import useStore from '../store/index';

const { systemConfig } = useStore();

const selectedProductType = ref('clothing');
const unit = ref('cm');
const helpRef = ref(null);

function scrollToHelp() {
  helpRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  helpRef.value?.focus({ preventScroll: true });
}
</script>

<style scoped>
.size-guide-page {
  --sg-accent: #c9a227;
  background: #fafafa;
  min-height: 60vh;
}

.sg-hero {
  background: linear-gradient(180deg, #fff 0%, #fafafa 100%);
}

.sg-title {
  color: #18181b;
  letter-spacing: -0.02em;
}

.sg-subtitle {
  max-width: 36rem;
}

.toolbar {
  border-color: #e8e8e8 !important;
}

.btn-sg-accent {
  background: var(--sg-accent) !important;
  border-color: var(--sg-accent) !important;
  color: #fff !important;
}

.btn-sg-accent:hover {
  filter: brightness(0.95);
  color: #fff !important;
}

.unsure-btn:hover {
  color: #18181b !important;
}

.text-sg {
  color: var(--sg-accent);
}

.help-panel {
  background: #fffefb;
  border-color: #e8e4d8 !important;
  outline: none;
}

.help-panel:focus-visible {
  box-shadow: 0 0 0 3px rgba(201, 162, 39, 0.35);
}
</style>
