import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch, type Ref } from 'vue'
import { hasImage, imageSource } from '../imageAssets'
import { createImageQueue } from '../imageQueue'

export type Theme = 'light' | 'dark'
export const HERO_SLIDE_INTERVAL = 2000

/** 首屏主题加载、失败放行及实际显示后的轮播计时。SSR 保持占位，挂载后才请求图片。 */
export function useHeroCarousel(theme: Ref<Theme>, canPlay: Ref<boolean>) {
  const groups = {
    light: Array.from({ length: 10 }, (_, i) => `/images/hero/${i + 1}.webp`).filter(hasImage).map(imageSource),
    dark: Array.from({ length: 10 }, (_, i) => `/images/hero/${i + 11}.webp`).filter(hasImage).map(imageSource)
  }
  const results = reactive(new Map<string, boolean>())
  const started = reactive(new Set<Theme>())
  const queue = createImageQueue(2, '(max-width: 900px) 100vw, 75vw')
  const current = ref<string>()
  const displayed = ref<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  let due = false
  let stopped = false
  const candidates = computed(() => groups[theme.value])
  // 只等待最靠前的未失败候选，首图失败后不必等待整组。
  const ready = computed(() => {
    const first = candidates.value.find(src => results.get(src) !== false)
    return started.has(theme.value) && (!first || results.get(first) === true)
  })
  const slides = computed(() => ready.value ? candidates.value.filter(src => results.get(src) === true) : [])
  const hasPhoto = computed(() => slides.value.length > 0)
  const currentIndex = computed(() => Math.max(0, slides.value.indexOf(current.value ?? '')))
  const indexCurrent = computed(() => String(currentIndex.value + 1).padStart(2, '0'))
  const indexTotal = computed(() => String(slides.value.length).padStart(2, '0'))

  function load(group: Theme) {
    if (started.has(group) || stopped) return
    started.add(group)
    for (const [index, src] of groups[group].entries()) {
      void queue.request(src, index < 2 ? 'high' : 'low').then(ok => {
        if (!stopped) results.set(src, ok)
      })
    }
  }
  function fail(event: Event) {
    const src = (event.target as HTMLImageElement).getAttribute('src')
    if (src && src === current.value) results.set(src, false)
  }
  function advance() {
    if (!due || !canPlay.value || slides.value.length < 2 || displayed.value !== current.value) return
    due = false
    current.value = slides.value[(currentIndex.value + 1) % slides.value.length]
  }
  function restart() {
    clearTimeout(timer)
    due = false
    if (!canPlay.value || !current.value || displayed.value !== current.value) return
    timer = setTimeout(() => { due = true; advance() }, HERO_SLIDE_INTERVAL)
  }
  function imageLoaded(event: Event) {
    const src = (event.target as HTMLImageElement).getAttribute('src')
    if (src === current.value) displayed.value = src
  }
  watch([theme, slides], ([group, value], [previousGroup]) => {
    if (group !== previousGroup || !current.value || !value.includes(current.value)) current.value = value[0]
    advance()
  })
  watch([canPlay, current, displayed], restart)
  // 挂载时读取父组件恢复后的主题；后续切换复用同一入口，正在加载也不会重复启动。
  onMounted(() => { watch(theme, load); void nextTick(() => load(theme.value)) })
  onBeforeUnmount(() => { stopped = true; clearTimeout(timer); queue.stop() })
  return { current, ready, hasPhoto, indexCurrent, indexTotal, imageLoaded, fail }
}
