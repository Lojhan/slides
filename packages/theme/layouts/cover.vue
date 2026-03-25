<script setup lang="ts">
import AppFooter from '../components/AppFooter.vue'
import logoUrl from '../public/logos/logo-light.svg?url'
</script>

<template>
  <div class="slidev-layout cover">
    <div class="cover-logo">
      <img :src="logoUrl" alt="Lojhan" />
    </div>
    <div class="cover-content">
      <slot />
    </div>
    <AppFooter variant="dark" />
  </div>
</template>

<style scoped>
.cover-logo {
  position: absolute;
  top: 1.5rem;
  right: 2rem;
  opacity: 0.9;
}
.cover-logo img {
  height: 2rem;
}
.cover-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
</style>
