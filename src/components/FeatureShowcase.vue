<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Maximize2, Check, ChevronLeft, ChevronRight, Minus, Plus, Monitor, Camera, House, Images, ScanSearch, Shirt, Sparkles, X } from 'lucide-vue-next'
import ImageLoading from './ImageLoading.vue'
import { useImageZoom, MIN_ZOOM, ZOOM_STEP } from '../composables/useImageZoom'
import { imageSource, imageSrcset, hasImage } from '../imageAssets'
import { createImageQueue } from '../imageQueue'
import { screenshotSources } from '../screenshotPreload'
import { motion, useMotionValue, useSpring, useTransform } from 'motion-v'
import { showcaseCategories as configuredCategories, showcaseUi, type CategoryId, type Language } from '../data/showcase'

const props = defineProps<{ language: Language; reducedMotion: boolean; preloadReady: boolean }>()
// 缺少源图时沿用已有功能示意图，不请求不存在的文件。
const showcaseCategories = configuredCategories.map(c => ({ ...c, views: c.views.map(v => v.image && !hasImage(v.image) ? { ...v, image: null } : v) }))
const categoryIcons = { desktop: Monitor, album: Images, outfit: Shirt, home: House, camera: Camera, resonance: Sparkles, tools: ScanSearch }
const activeCategoryId = ref<CategoryId>(showcaseCategories[0]!.id)
const rememberedViews = ref<Record<string, string>>({})
const category = computed(() => showcaseCategories.find(item => item.id === activeCategoryId.value)!)
const view = computed(() => category.value.views.find(item => item.id === rememberedViews.value[category.value.id]) ?? category.value.views[0]!)
const viewNumber = computed(() => category.value.views.indexOf(view.value) + 1)
const imageState = ref<'loading' | 'ready' | 'failed'>('loading')
const imageReady = computed(() => !!view.value.image && imageState.value === 'ready')
const dialog = ref<HTMLDialogElement | null>(null)
const previewImage = ref<HTMLImageElement | null>(null)
// 弹窗不参与静态正文；接管完成后再挂载到 body，避免 Teleport 水合错位。
const mounted = ref(false)
const preview = ref<HTMLElement>()
const nearby = ref(false)
const mobile = ref(false)
let mobileQuery: MediaQueryList | undefined
function updateLayout() { mobile.value = mobileQuery?.matches ?? false }
const mobileOrder: CategoryId[] = ['outfit', 'resonance', 'camera', 'home', 'desktop', 'tools', 'album']
const categories = computed(() => mobile.value
  ? [...showcaseCategories].sort((a, b) => mobileOrder.indexOf(a.id) - mobileOrder.indexOf(b.id))
  : showcaseCategories)
let observer: IntersectionObserver | undefined
function selectCategory(id: CategoryId) {
  if (activeCategoryId.value === id) centerCategory()
  else activeCategoryId.value = id
}
defineExpose({ openImage })
onMounted(() => {
  mobileQuery = window.matchMedia?.('(max-width: 900px)')
  mobileQuery?.addEventListener('change', updateLayout)
  updateLayout()
  if (mobile.value) selectCategory('outfit')
  if (preview.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      nearby.value = Boolean(entry?.isIntersecting)
      scheduleScreenshots()
    }, { rootMargin: '240px 0px' })
    observer.observe(preview.value)
  } else nearby.value = true
  // 确定首选分类后才加载截图，避免手机额外下载电脑主页。
  mounted.value = true
  connection = (navigator as Navigator & { connection?: ConnectionInfo }).connection
  connection?.addEventListener('change', scheduleScreenshots)
  scheduleScreenshots()
  centerCategory()
  centerView()
})

// 后台仅预热响应式图片；显示成败由实际预览图事件决定。
const screenshots = createImageQueue(2, '(max-width: 900px) 100vw, 65vw')
type ConnectionInfo = EventTarget & { saveData?: boolean; effectiveType?: string }
let connection: ConnectionInfo | undefined
function scheduleScreenshots(): void {
  if (!mounted.value || !props.preloadReady) return
  const limited = !!connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
  const sources = nearby.value && !limited ? screenshotSources([category.value], view.value.image).slice(0, 2) : []
  screenshots.retainPending(new Set(sources))
  for (const src of sources) {
    void screenshots.request(src)
  }
}
watch(() => props.preloadReady, scheduleScreenshots)
// 只平移当前分类栏，首尾由浏览器限制在可滚动范围内。
function centerSelection(selector: string) {
  const strip = preview.value?.querySelector<HTMLElement>(selector)
  if (!strip || strip.scrollWidth <= strip.clientWidth) return
  const button = strip.querySelector('button.active')?.getBoundingClientRect()
  if (!button) return
  const bounds = strip.getBoundingClientRect()
  strip.scrollLeft += button.left - bounds.left - (bounds.width - button.width) / 2
}
const centerCategory = () => centerSelection('.showcase-categories')
const centerView = () => centerSelection('.showcase-views')
watch([category, mobile, () => props.language], centerCategory, { flush: 'post' })
watch([view, mobile, () => props.language], centerView, { flush: 'post' })
watch(view, scheduleScreenshots)

const closeButton = ref<HTMLButtonElement | null>(null)
let trigger: HTMLElement | null = null
let previousOverflow: string | null = null
const pointerX = useMotionValue(0)
const pointerY = useMotionValue(0)
const smoothPointerX = useSpring(pointerX, { stiffness: 180, damping: 24, mass: 0.55 })
const smoothPointerY = useSpring(pointerY, { stiffness: 180, damping: 24, mass: 0.55 })
const rotateX = useTransform(smoothPointerY, [-1, 1], [2.2, -2.2])
const rotateY = useTransform(smoothPointerX, [-1, 1], [-2.2, 2.2])

function resetTilt(): void { pointerX.set(0); pointerY.set(0) }
function movePointer(event: PointerEvent): void {
  if (event.pointerType !== 'mouse' || props.reducedMotion) return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2)
  pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2)
}
function chooseView(id: string): void {
  if (view.value.id === id) centerView()
  else rememberedViews.value[category.value.id] = id
}
function moveSelection(event: KeyboardEvent, kind: 'category' | 'view'): void {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const group = event.currentTarget as HTMLElement
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('button'))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  event.preventDefault()
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
  const button = buttons[next]!
  if (kind === 'category') selectCategory(button.dataset.category as CategoryId)
  else chooseView(button.dataset.view!)
  button.focus({ preventScroll: true })
}
// 原图失败仅影响本次弹窗导航，不影响缩略图，也不跨次打开永久禁用。
const failedOriginals = reactive(new Set<string>())
const slides = computed(() => category.value.views.filter(item => item.image && !failedOriginals.has(item.image)))
type SingleImage = { src: string; thumbnail?: string; alt: string; caption: string }
const singleImage = ref<SingleImage>()
const dialogActive = ref(false)
const displayedSrc = ref<string>()
let originals: ReturnType<typeof createImageQueue> | undefined
const displayed = ref(view.value)
const requested = ref(view.value.id)
const slideIndex = computed(() => slides.value.findIndex(item => item.id === requested.value))
let requestVersion = 0
const { zoom, imageTransform, resetTransform, setZoom, handleWheel, startDrag, moveDrag, endDrag } =
  useImageZoom(() => Boolean(dialog.value?.open), direction => navigate(direction === 'next' ? 1 : -1), 400)

async function navigate(step: number) {
  if (singleImage.value) return
  const target = slides.value[slideIndex.value + step]
  if (!target?.image) return
  const version = ++requestVersion
  requested.value = target.id
  const ok = await originals?.request(target.image, 'high')
  if (version !== requestVersion || !dialog.value?.open) return
  if (!ok) {
    failedOriginals.add(target.image)
    requested.value = displayed.value.id
    return
  }
  displayed.value = target
  displayedSrc.value = imageSource(target.image)
  resetTransform()
}
const chromeActive = ref(false)
let chromeTimer: ReturnType<typeof setTimeout> | undefined
function wakeToolbar() {
  clearTimeout(chromeTimer)
  chromeActive.value = true
  chromeTimer = setTimeout(() => { chromeActive.value = false }, 1000)
}

async function openImage(event: MouseEvent, single?: SingleImage): Promise<void> {
  if (!dialog.value || dialog.value.open || (!single && !imageReady.value)) return
  singleImage.value = single
  const src = single?.src ?? view.value.image!
  trigger = event.currentTarget as HTMLElement
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  failedOriginals.clear()
  originals = createImageQueue(1)
  displayed.value = view.value
  // 先用已加载缩略图展示；原图成功后替换，失败时仍可查看和关闭。
  displayedSrc.value = (single ? single.thumbnail : previewImage.value?.currentSrc) || imageSource(src)
  requested.value = view.value.id
  dialogActive.value = true
  resetTransform()
  wakeToolbar()
  dialog.value.showModal()
  const version = ++requestVersion
  const loader = originals
  await nextTick()
  if (version !== requestVersion || !dialog.value?.open) return
  closeButton.value?.focus()
  const ok = await loader.request(src, 'high')
  if (ok && version === requestVersion && dialog.value?.open) displayedSrc.value = imageSource(src)
}
function restoreDialog(): void {
  ++requestVersion
  originals?.stop()
  originals = undefined
  dialogActive.value = false
  displayedSrc.value = undefined
  clearTimeout(chromeTimer)
  if (previousOverflow === null) return
  if (!singleImage.value) chooseView(displayed.value.id)
  singleImage.value = undefined
  document.body.style.overflow = previousOverflow
  previousOverflow = null
  trigger?.focus({ preventScroll: true })
  trigger = null
}
function closeImage(): void { dialog.value?.close() }
// 缓存命中时图片可能先于过渡挂载完成，补读状态，避免占位一直保留。
function syncPreviewImage(): void {
  const image = previewImage.value
  if (image?.dataset.viewId === view.value.id && image.complete)
    imageState.value = image.naturalWidth > 0 ? 'ready' : 'failed'
}
function imageLoaded(event: Event): void {
  if ((event.target as HTMLImageElement).dataset.viewId === view.value.id) imageState.value = 'ready'
}
function failImage(event: Event): void {
  if ((event.target as HTMLImageElement).dataset.viewId !== view.value.id) return
  imageState.value = 'failed'
  if (!singleImage.value && dialog.value?.open) closeImage()
}
watch(() => view.value.id, () => {
  imageState.value = 'loading'
  resetTilt()
})
watch(() => props.reducedMotion, reduced => { if (reduced) resetTilt() })
onBeforeUnmount(() => {
  mobileQuery?.removeEventListener('change', updateLayout)
  observer?.disconnect()
  screenshots.stop()
  connection?.removeEventListener('change', scheduleScreenshots)
  dialog.value?.close()
  restoreDialog()
})
</script>

<template>
  <div ref="preview" class="feature-showcase">
    <div class="showcase-category-row">
      <div class="showcase-categories" role="group" :aria-label="showcaseUi.categoriesLabel[language]" @keydown="moveSelection($event, 'category')">
        <button v-for="item in categories" :key="item.id" type="button" :data-category="item.id" :aria-pressed="activeCategoryId === item.id" :class="{ active: activeCategoryId === item.id }" @click="selectCategory(item.id)">
          <component :is="categoryIcons[item.id]" :size="18" aria-hidden="true" />
          <span>{{ item.label[language] }}</span>
        </button>
      </div>
      <span v-if="mobile" aria-live="polite">{{ categories.indexOf(category) + 1 }} / {{ categories.length }}</span>
    </div>
    <div class="showcase-layout">
      <div class="showcase-preview-column">
        <div v-if="view.image && view.id === 'image-parameters' && imageState !== 'failed'" class="parameter-panel">
          <div class="parameter-scroll" tabindex="0" :aria-label="view.alt[language]">
            <img ref="previewImage" :src="imageSource(view.image)" :srcset="imageSrcset(view.image)" sizes="(max-width: 900px) 100vw, 65vw" :data-view-id="view.id" :alt="view.alt[language]" @load="imageLoaded" @error="failImage" />
          </div>
          <button v-if="imageReady" class="image-open-hint" @click="openImage"><Maximize2 :size="16" /> {{ showcaseUi.openImage[language] }}</button>
          <ImageLoading v-else :language="language" />
        </div>
        <motion.button v-else-if="view.image && imageState !== 'failed'" type="button" class="showcase-image-button" :class="{ 'is-loading': !imageReady }" :aria-busy="!imageReady" :aria-label="`${showcaseUi.openImage[language]}: ${(view.caption ?? view.label)[language]}`" :aria-disabled="!imageReady" :style="{ rotateX, rotateY, transformPerspective: 1200 }" :while-hover="reducedMotion ? undefined : { scale: 1.008 }" @pointermove="movePointer" @pointerleave="resetTilt" @click="openImage">
          <Transition name="screenshot-switch" type="transition" mode="out-in" @after-enter="syncPreviewImage">
            <img v-if="mounted" ref="previewImage" :key="view.id" :data-view-id="view.id" :class="{ 'is-profile-image': ['character-profile', 'mobile-home', 'mobile-profile', 'redeem-codes'].includes(view.id) }" :src="imageSource(view.image)" :srcset="imageSrcset(view.image)" sizes="(max-width: 900px) 100vw, 65vw" :alt="view.alt[language]" decoding="async" loading="lazy" @load="imageLoaded" @error="failImage" />
          </Transition>
          <ImageLoading v-if="!imageReady" :language="language" />
          <span v-if="imageReady" class="image-open-hint"><Maximize2 :size="17" /> {{ showcaseUi.openImage[language] }}</span>
        </motion.button>
        <div v-else-if="imageState === 'failed'" class="showcase-schematic failed-image" role="status">
          <img :src="imageSource('/images/brand-mark.png?v=20261217')" width="52" height="52" alt="" />
          <strong>{{ language === 'zh' ? '暖立方' : 'NikkiCube' }}</strong>
          <span>{{ language === 'zh' ? '图片暂时无法显示' : 'Image temporarily unavailable' }}</span>
        </div>
        <div v-else class="showcase-schematic" role="img" :aria-label="view.alt[language]">
          <div class="schematic-window">
            <div class="schematic-chrome"><span><component :is="categoryIcons[category.id]" :size="15" /> Nikki³</span><span aria-hidden="true">● ● ●</span></div>
            <div class="schematic-content">
              <component :is="categoryIcons[category.id]" :size="32" stroke-width="1.6" aria-hidden="true" />
              <strong>{{ (view.schematicTitle ?? view.title)[language] }}</strong>
              <div class="schematic-items"><span v-for="item in (view.schematicItems ?? view.points)[language]" :key="item">{{ item }}</span></div>
            </div>
          </div>
        </div>
        <div class="showcase-caption">
          <div class="showcase-views" role="group" :aria-label="showcaseUi.viewsLabel[language]" @keydown="moveSelection($event, 'view')">
            <button v-for="item in category.views" :key="item.id" type="button" :data-view="item.id" :aria-pressed="view.id === item.id" :class="{ active: view.id === item.id }" @click="chooseView(item.id)">{{ item.label[language] }}</button>
          </div>
          <span aria-live="polite">{{ viewNumber }} / {{ category.views.length }}</span>
        </div>
      </div>
      <div class="showcase-side showcase-description">
        <strong class="category-label">{{ category.label[language] }}<span v-if="category.id === 'album'">　·　{{ language === 'zh' ? '仅电脑端' : 'Desktop only' }}</span></strong>
        <h3>{{ view.title[language] }}</h3>
        <p>{{ view.body[language] }}</p>
        <ul class="showcase-points"><li v-for="point in view.points[language]" :key="point"><Check :size="16" aria-hidden="true" /><span>{{ point }}</span></li></ul>
        <p v-if="view.note[language]" class="showcase-note">{{ view.note[language] }}</p>
      </div>
    </div>
    <Teleport v-if="mounted" to="body">
      <dialog ref="dialog" class="showcase-dialog" :aria-label="singleImage?.caption ?? showcaseUi.dialogLabel[language]" @click.self="closeImage" @close="restoreDialog" @keydown.left.prevent="navigate(-1)" @keydown.right.prevent="navigate(1)">
        <figure class="preview-stage" @wheel="handleWheel" @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag">
          <img v-if="dialogActive && displayedSrc" :src="displayedSrc" :alt="singleImage?.alt ?? displayed.alt[language]" :style="imageTransform" draggable="false" />
        </figure>
        <span v-if="!singleImage" class="preview-index">{{ slides.findIndex(item => item.id === displayed.id) + 1 }} / {{ slides.length }}</span>
        <button ref="closeButton" class="preview-close" :aria-label="showcaseUi.closeImage[language]" @click="closeImage"><X /></button>
        <button v-if="!singleImage" class="preview-prev" :disabled="slideIndex <= 0" :aria-label="language === 'zh' ? '上一张' : 'Previous image'" @click="navigate(-1)"><ChevronLeft /></button>
        <button v-if="!singleImage" class="preview-next" :disabled="slideIndex >= slides.length - 1" :aria-label="language === 'zh' ? '下一张' : 'Next image'" @click="navigate(1)"><ChevronRight /></button>
        <div class="preview-toolbar" :class="{ awake: chromeActive }" @pointerleave="wakeToolbar" @focusout="wakeToolbar">
          <span aria-live="polite">{{ singleImage?.caption ?? (displayed.caption ?? displayed.label)[language] }}</span>
          <button :disabled="zoom <= MIN_ZOOM" :aria-label="language === 'zh' ? '缩小' : 'Zoom out'" @click="setZoom(zoom - ZOOM_STEP)"><Minus /></button>
          <button :aria-label="language === 'zh' ? '重置缩放' : 'Reset zoom'" @click="resetTransform">{{ zoom }}%</button>
          <button :disabled="zoom >= 400" :aria-label="language === 'zh' ? '放大' : 'Zoom in'" @click="setZoom(zoom + ZOOM_STEP)"><Plus /></button>
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<style scoped>
.showcase-image-button img.is-profile-image { object-fit: contain; object-position: center; }
.showcase-categories, .showcase-views {
  display: flex; gap: clamp(16px, 2vw, 32px); overflow-x: auto; scrollbar-width: none; scroll-behavior: smooth;
}
.showcase-category-row { margin-bottom: 30px; border-bottom: 1px solid var(--line); }
.showcase-categories button, .showcase-views button {
  display: flex; flex: none; align-items: center; gap: 8px; min-height: 52px; padding: 0;
  border: 0; border-bottom: 3px solid transparent; background: transparent; color: var(--ink-soft);
  font-size: 17px; cursor: pointer; transition: color .2s, border-color .2s;
}
.showcase-views button { min-height: 46px; font-size: 15px; }
.showcase-categories button:hover, .showcase-views button:hover { color: var(--accent-deep); }
.showcase-categories button.active, .showcase-views button.active { border-color: var(--accent); color: var(--accent-deep); font-weight: 700; }
.feature-showcase button:focus-visible { outline-offset: -3px; }
.category-label { color: var(--accent-deep); font-size: 15px; margin-bottom: 14px; }
.failed-image { align-content: center; gap: 12px; color: var(--muted); }
.parameter-panel { position: relative; aspect-ratio: 1.6; overflow: hidden; border: 1px solid var(--line); border-radius: 18px; }
.parameter-scroll { position: absolute; inset: 0; overflow-y: auto; }
.parameter-scroll img { display: block; width: 100%; }
.parameter-panel button { cursor: zoom-in; }
.showcase-layout { align-items: start; }
.showcase-preview-column { min-width: 0; }
.showcase-image-button { width: 100%; aspect-ratio: 16 / 10; }
.showcase-image-button.is-loading { cursor: progress; }
.showcase-image-button.is-loading img { opacity: 0; }
.showcase-image-button img { object-position: center; }
.showcase-caption { display: flex; align-items: center; gap: 18px; margin-top: 12px; }
.showcase-category-row > span, .showcase-caption > span { flex: none; margin-left: auto; color: var(--muted); font-size: 14px; white-space: nowrap; }
.preview-index { position: absolute; top: max(24px, env(safe-area-inset-top)); left: 20px; }
.showcase-description > p { font-size: 14px; line-height: 1.85; }
.showcase-points { display: grid; gap: 12px; margin: 22px 0; padding: 0; list-style: none; }
.showcase-points li { display: flex; align-items: flex-start; gap: 9px; color: var(--ink-soft); font-size: 14px; line-height: 1.65; }
.showcase-points svg { flex-shrink: 0; margin-top: 4px; color: var(--accent-deep); }
.showcase-description > .showcase-note { padding: 12px 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); font-size: 13px; }
.showcase-schematic { display: grid; width: 100%; aspect-ratio: 16 / 10; place-items: center; padding: clamp(14px, 3vw, 36px); border: 1px solid var(--line); border-radius: 24px; background: var(--surface-soft); }
.schematic-window { width: 100%; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); }
.schematic-chrome { display: flex; justify-content: space-between; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 12px; }
.schematic-chrome > span:first-child { display: inline-flex; align-items: center; gap: 7px; }
.schematic-content { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: clamp(18px, 3vw, 36px) 16px; text-align: center; color: var(--accent-deep); }
.schematic-content strong { font-size: clamp(17px, 1.6vw, 23px); color: var(--ink); line-height: 1.5; }
.schematic-items { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.schematic-items span { padding: 6px 10px; border-radius: 6px; background: var(--surface-soft); color: var(--ink-soft); font-size: 12px; line-height: 1.5; }
/* Native dialog focus handling; retain the original full-size image presentation. */
.showcase-dialog { position: fixed; inset: 0; width: 100%; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 8px; box-sizing: border-box; border: 0; background: rgba(12,10,16,.88); color: white; overflow: hidden; }
.showcase-dialog[open] { display: grid; place-items: center; }
.preview-stage { margin: 0; overflow: visible; touch-action: none; user-select: none; }
.preview-stage img { display: block; max-width: calc(100vw - 16px); max-height: calc(100dvh - 16px); width: auto; height: auto; }
.showcase-dialog button { display: grid; place-items: center; min-width: 44px; min-height: 44px; border: 0; border-radius: 50%; background: #28252de8; color: white; cursor: pointer; }
.showcase-dialog button:disabled { opacity: .4; cursor: default; }
.preview-close,.preview-prev,.preview-next,.preview-toolbar { position: absolute; }
.preview-close { right: 12px; top: max(12px,env(safe-area-inset-top)); }
.preview-prev,.preview-next { top: 50%; transform: translateY(-50%); }
.preview-prev { left: 12px; }
.preview-next { right: 12px; }
.preview-toolbar { bottom: max(8px,env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%); display: flex; align-items: center; border-radius: 24px; padding: 2px 6px 2px 14px; background: #28252de8; max-width: 96%; }
.preview-toolbar span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.preview-toolbar button { background: transparent; }
@media (hover:hover) and (pointer:fine) {
  .preview-toolbar:not(.awake):not(:hover):not(:focus-within) { opacity: .55; transform: translate(-50%,45%); }
}

@media (max-width: 900px) {
  .showcase-category-row { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
  .showcase-categories { flex: 1; min-width: 0; gap: 24px; }
  .showcase-categories svg { display: none; }
  .showcase-categories button { font-size: 15px; }
  .showcase-views button { font-size: 14px; }
  .showcase-caption { margin-top: 5px; gap: 12px; }
  .showcase-dialog[open] { padding: max(64px, env(safe-area-inset-top)) 8px calc(124px + env(safe-area-inset-bottom)); }
  .preview-stage { overflow: hidden; display: grid; place-items: center; width: 100%; height: 100%; min-height: 0; }
  .preview-stage img { max-height: calc(100dvh - 188px - env(safe-area-inset-bottom)); max-width: 100%; }
  .showcase-dialog .preview-prev, .showcase-dialog .preview-next {
    top: auto; bottom: calc(68px + env(safe-area-inset-bottom)); transform: none;
  }
  .preview-toolbar, .preview-toolbar:not(.awake):not(:hover):not(:focus-within) {
    opacity: 1; transform: translateX(-50%); padding-inline: 6px;
  }
  .preview-toolbar span { position: absolute; left: 50%; transform: translateX(-50%); bottom: 69px; max-width: calc(100vw - 130px); font-size: 14px; }
}
@media (max-width: 640px) {
  .showcase-layout { gap: 24px; }
  .showcase-description { padding: 0; }
  .showcase-schematic { aspect-ratio: auto; min-height: 240px; }
}
@media (prefers-reduced-motion: reduce) { .showcase-categories button, .showcase-views button { transition: none; } }
</style>
