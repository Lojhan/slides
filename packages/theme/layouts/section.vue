<script setup lang="ts">
import AppFooter from '../components/AppFooter.vue'
</script>

<template>
  <div class="slidev-layout section">
    <slot />
    <AppFooter variant="dark" />
  </div>
</template>
