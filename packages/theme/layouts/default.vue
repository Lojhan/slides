<script setup lang="ts">
import AppFooter from '../components/AppFooter.vue'
</script>

<template>
  <div class="slidev-layout default">
    <slot />
    <AppFooter variant="light" />
  </div>
</template>
