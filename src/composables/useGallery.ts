import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { hasImage, imageSource } from '../imageAssets'
import { createImageQueue } from '../imageQueue'

export const GALLERY_SLIDE_INTERVAL = 2000

/** 固定十卡位；预加载当前及后四张，播放由视口和用户意愿控制。 */
export function useGallery(canPlay: Ref<boolean>) {
  const slideCount = 10
  const photoSlots = Array.from({ length: slideCount }, (_, i) => imageSource(`/images/gallerys/gallery-${i + 1}.webp`))
  const available = ref<Record<number, boolean>>({})
  const index = ref(0)
  const started = ref(false)
  const queue = createImageQueue(2, '(max-width: 900px) 90vw, 50vw')
  const autoplay = computed(() => started.value && canPlay.value)
  let timer: ReturnType<typeof setInterval> | undefined
  let stopped = false
  function preload() {
    if (!started.value) return
    for (let offset = 0; offset < 5; offset++) {
      const slot = (index.value + offset) % slideCount + 1
      const src = photoSlots[slot - 1]!
      if (available.value[slot]) continue
      if (!hasImage(src)) {
        available.value[slot] = false
        continue
      }
      void queue.request(src).then(ok => { if (!stopped) available.value[slot] = ok })
    }
  }
  function setSlide(next: number) { index.value = (next % slideCount + slideCount) % slideCount }
  function restart() {
    clearInterval(timer)
    if (autoplay.value) timer = setInterval(() => setSlide(index.value + 1), GALLERY_SLIDE_INTERVAL)
  }
  function setByUser(next: number) { setSlide(next); restart() }
  function startLoading() { started.value = true; void preload() }
  watch(index, preload)
  watch(autoplay, restart)
  onBeforeUnmount(() => { stopped = true; clearInterval(timer); queue.stop() })
  return { slideCount, photoSlots, available, index, autoplay, startLoading, setByUser }
}
