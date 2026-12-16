<script setup lang="ts">
import type { Language } from '../data/showcase'

defineProps<{ language: Language }>()
</script>

<template>
  <span class="showcase-image-loading" role="status">
    <span class="showcase-loading-ring" aria-hidden="true"></span>
    <span>{{ language === 'zh' ? '图片正在加载…' : 'Loading image…' }}</span>
  </span>
</template>

<style scoped>
.showcase-image-loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; overflow: hidden; background: var(--surface-soft); color: var(--muted); font-size: 14px; pointer-events: none; }
.showcase-image-loading::before { content: ''; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 25%, color-mix(in srgb, var(--surface) 70%, transparent) 50%, transparent 75%); transform: translateX(-100%); animation: screenshot-loading-sweep 1.8s ease-in-out infinite; }
.showcase-image-loading > span { position: relative; }
.showcase-loading-ring { width: 28px; height: 28px; border: 2px solid var(--line); border-top-color: var(--accent-deep); border-radius: 50%; animation: screenshot-loading-spin .9s linear infinite; }
@keyframes screenshot-loading-sweep { to { transform: translateX(100%); } }
@keyframes screenshot-loading-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .showcase-image-loading::before, .showcase-loading-ring { animation: none; }
}
</style>
