<template>
  <div class="product-type-selector">
    <p class="selector-label text-muted small text-uppercase ls-wide mb-3">Loại sản phẩm</p>
    <div class="d-grid gap-3">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        class="type-card btn text-start d-flex align-items-center gap-3"
        :class="{ active: modelValue === opt.value }"
        :aria-pressed="modelValue === opt.value"
        @click="$emit('update:modelValue', opt.value)"
      >
        <span class="type-icon-wrap d-flex align-items-center justify-content-center flex-shrink-0">
          <component :is="opt.icon" :size="26" :stroke-width="1.75" />
        </span>
        <span class="type-text">
          <span class="type-title d-block fw-semibold">{{ opt.label }}</span>
          <span class="type-hint small text-muted">{{ opt.hint }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { Shirt, Footprints, Sparkles } from 'lucide-vue-next';

defineProps({
  modelValue: {
    type: String,
    required: true,
  },
});

defineEmits(['update:modelValue']);

const options = [
  { value: 'clothing', label: 'Quần áo', hint: 'Áo, quần, váy…', icon: Shirt },
  { value: 'shoes', label: 'Giày', hint: 'Giày sneaker, sandal…', icon: Footprints },
  { value: 'accessories', label: 'Phụ kiện', hint: 'Mũ, thắt lưng, nhẫn…', icon: Sparkles },
];
</script>

<style scoped>
.product-type-selector {
  position: sticky;
  top: 5.5rem;
}

.selector-label {
  letter-spacing: 0.12em;
}

.type-card {
  border: 1px solid #e8e8e8;
  border-radius: 14px;
  padding: 1rem 1.1rem;
  background: #fff;
  color: #1a1a1a;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.type-card:hover {
  transform: translateY(-3px) scale(1.01);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  border-color: #d4d4d4;
}

.type-card.active {
  border-color: var(--sg-accent, #c9a227);
  box-shadow: 0 8px 24px rgba(201, 162, 39, 0.18);
  background: linear-gradient(135deg, #fffefb 0%, #fff 100%);
}

.type-card.active .type-title {
  color: var(--sg-accent, #c9a227);
}

.type-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: #f4f4f5;
  color: #3f3f46;
}

.type-card.active .type-icon-wrap {
  background: rgba(201, 162, 39, 0.12);
  color: var(--sg-accent, #b8860b);
}

.type-hint {
  font-size: 0.8rem;
}
</style>
