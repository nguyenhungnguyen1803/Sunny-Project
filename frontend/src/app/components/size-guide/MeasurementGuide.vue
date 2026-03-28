<template>
  <div class="measurement-guide">
    <h3 class="guide-title h6 fw-semibold mb-3">{{ title }}</h3>
    <ol class="guide-steps mb-4">
      <li v-for="(step, i) in steps" :key="i" class="mb-2">{{ step }}</li>
    </ol>
    <div class="guide-illustration rounded-3 border bg-light p-3 p-md-4" role="img" :aria-label="title">
      <slot name="illustration">
        <div class="placeholder text-muted small">Minh họa</div>
      </slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  steps: { type: Array, required: true },
});
</script>

<style scoped>
.guide-title {
  color: #18181b;
}

.guide-steps {
  padding-left: 1.25rem;
  color: #52525b;
  font-size: 0.95rem;
  line-height: 1.6;
}

.guide-illustration {
  border-color: #e8e8e8 !important;
  min-height: 160px;
}

.guide-illustration :deep(svg) {
  width: 100%;
  max-width: 420px;
  height: auto;
  display: block;
  margin: 0 auto;
}

.placeholder {
  text-align: center;
  padding: 2rem;
}
</style>
