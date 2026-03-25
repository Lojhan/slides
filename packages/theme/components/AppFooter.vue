<script setup lang="ts">
import { computed } from 'vue'
import { useNav } from '@slidev/client'
import logoLightUrl from '../public/logos/logo-light.svg?url'
import logoBluUrl from '../public/logos/logo-blue.svg?url'

const { currentPage, total } = useNav()

const props = withDefaults(
  defineProps<{ variant?: 'light' | 'dark' }>(),
  { variant: 'light' },
)

// light variant → logo-blue (for Lavanda bg)
// dark variant  → logo-light (for Tangaroa/Safira bg)
const logoSrc = computed(() =>
  props.variant === 'dark' ? logoLightUrl : logoBluUrl,
)
</script>

<template>
  <footer class="slides-footer">
    <slot name="left">
      <img :src="logoSrc" alt="Lojhan" class="slides-footer__logo" />
    </slot>
    <slot name="center">
      <span class="slides-footer__title">{{ $slidev?.configs?.title }}</span>
    </slot>
    <slot name="right">
      <span class="slides-footer__page">{{ currentPage }} / {{ total }}</span>
    </slot>
  </footer>
</template>

<style scoped>
.slides-footer__logo {
  height: 1rem;
  opacity: 0.8;
}
.slides-footer__title {
  font-size: 0.65rem;
  letter-spacing: 0.03em;
  opacity: 0.7;
}
.slides-footer__page {
  font-size: 0.65rem;
  letter-spacing: 0.05em;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}
</style>
