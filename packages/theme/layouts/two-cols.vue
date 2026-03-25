<script setup lang="ts">
import AppFooter from '../components/AppFooter.vue'
</script>

<template>
  <div class="slidev-layout two-cols">
    <div class="col-left">
      <slot />
    </div>
    <div class="col-right">
      <slot name="right" />
    </div>
    <AppFooter variant="light" />
  </div>
</template>

<style scoped>
.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr auto;
  gap: 1rem;
  padding: 1.75rem 3rem;
  height: 100%;
  box-sizing: border-box;
  background-color: var(--slides-bg);
  color: var(--slides-text);
}
</style>
