<script setup lang="ts">
import AppFooter from '../components/AppFooter.vue'
</script>

<template>
  <div class="slidev-layout two-cols-header">
    <div class="header">
      <slot name="header" />
    </div>
    <div class="col-left">
      <slot name="left" />
    </div>
    <div class="col-right">
      <slot name="right" />
    </div>
    <AppFooter variant="light" />
  </div>
</template>

<style scoped>
.two-cols-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto 1fr auto;
  gap: 0.75rem 1rem;
  padding: 1.75rem 3rem 1.5rem;
  height: 100%;
  box-sizing: border-box;
  background-color: var(--slides-bg);
  color: var(--slides-text);
}

.header {
  grid-column: 1 / -1;
}

.header :deep(h1) {
  font-family: var(--slides-font-heading);
  font-size: 2rem;
  font-weight: 700;
  color: var(--lojhan-safira);
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--slides-border);
  margin-bottom: 0.25rem;
}
</style>
