<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  ShieldCheck,
  Menu,
  Moon,
  Pause,
  Play,
  MonitorSmartphone,
  DatabaseBackup,
  CircleUserRound,
  Clock,
  Eraser,
  Ticket,
  Sparkles,
  Sun,
  X
} from 'lucide-vue-next'
import { MotionConfig, motion, useScroll, useTransform } from 'motion-v'
import FeatureShowcase from './components/FeatureShowcase.vue'
import FaqItem from './components/FaqItem.vue'
import LikeCounter from './components/LikeCounter.vue'
import PageScrollbar from './components/PageScrollbar.vue'
import { imageSource, imageSrcset, hasImage } from './imageAssets'
import { getPageCopy } from './data/pageCopy'
import type { Language } from './data/showcase'
import { useHeroCarousel, type Theme } from './composables/useHeroCarousel'
import { useGallery } from './composables/useGallery'

const expandedFaq = ref<string | null>(null)
function toggleFaq(id: string): void {
  expandedFaq.value = expandedFaq.value === id ? null : id
}

const language = ref<Language>('zh')
const theme = ref<Theme>('light')
const themeToggle = ref<HTMLButtonElement | null>(null)
const themeHintVisible = ref(false)
const themeHintStorageKey = 'nikki-website-theme-hint-dismissed'
let themeHintTimer: number | undefined
const mobileMenuOpen = ref(false)
/**
 * 画廊自动播放意愿：由播放/暂停按钮切换。
 * 实际播放还取决于画廊可见、页面可见及系统动态效果设置。
 */
const galleryAutoplayRequested = ref(true)
const pageVisible = ref(true)
const pageReady = ref(false)
const galleryInView = ref(false)
let galleryVisibilityObserver: IntersectionObserver | undefined
let galleryLoadObserver: IntersectionObserver | undefined
const prefersReducedMotion = ref(false)
const navigationSections = ['top', 'meaning', 'screenshots', 'outfit-code-guide', 'gallery', 'faq'] as const
const activeSection = ref<string>('top')
const heroInView = ref(true)
const heroSection = ref<HTMLElement | null>(null)
const heroRegion = ref<HTMLElement | null>(null)
let sectionUpdateFrame: number | undefined
let heroObserver: IntersectionObserver | undefined
let motionPreferenceQuery: MediaQueryList | undefined

const { scrollYProgress: pageScrollProgress } = useScroll()
const heroScroll = useScroll({ target: heroSection, offset: ['start start', 'end start'] })
const heroParallax = useTransform(heroScroll.scrollYProgress, [0, 1], [0, 22])
const heroArtMotionStyle = computed(() => ({ y: prefersReducedMotion.value ? 0 : heroParallax }))
const heroCanPlay = computed(() => pageReady.value && !prefersReducedMotion.value && heroInView.value && pageVisible.value)
const {
  current: heroCurrentSlide, ready: heroReady, hasPhoto: heroHasPhoto,
  indexCurrent: heroIndexCurrent, indexTotal: heroIndexTotal, imageLoaded: handleHeroImageLoaded
} = useHeroCarousel(theme, heroCanPlay)
const galleryCanPlay = computed(() => pageReady.value && galleryInView.value
  && galleryAutoplayRequested.value && !prefersReducedMotion.value && pageVisible.value)
const {
  slideCount: gallerySlideCount, photoSlots: galleryPhotoSlots, available: galleryAvailable,
  index: activeGalleryIndex, autoplay: galleryAutoplayActive,
  startLoading: startGalleryLoading, setByUser: setGallerySlideByUser
} = useGallery(galleryCanPlay)

const sectionReveal = {
  // 静态正文从首帧即可阅读，保留滚动位移但不以透明状态等待脚本。
  initial: { opacity: 1, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  inViewOptions: { once: true, amount: 0.14 },
  transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] }
} as const
const heroVariants = {
  hidden: { opacity: 1, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1], delayChildren: 0.08, staggerChildren: 0.08 } }
}
const heroItemVariants = {
  hidden: { opacity: 1, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }
}
const featureGridVariants = {
  hidden: { opacity: 1 },
  visible: { opacity: 1, transition: { staggerChildren: 0.075, delayChildren: 0.06 } }
}
const featureCardVariants = {
  hidden: { opacity: 1, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] } }
}

const trustIcons = [ShieldCheck, MonitorSmartphone, DatabaseBackup]
const meaningToolIcons = [Ticket, CircleUserRound, Clock, Eraser]

const links = {
  app: 'https://nikkicube.pages.dev/',
  github: 'https://github.com/sumopenny/Infinity-Nikki-Toolkit',
  // 反馈入口：小红书主页（原 GitHub Issues 已不再作为对外反馈渠道）
  feedback: 'https://xhslink.cn/o/57r27sFj6zH',
  githubReadme: 'https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README.md',
  gitee: 'https://gitee.com/sumopenny/Infinity-Nikki-Toolkit',
  githubReadmeEn: 'https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README_EN.md'
}

const copy = computed(() => getPageCopy(language.value, gallerySlideCount))


function getMotionElement<T extends HTMLElement>(instance: unknown): T | null {
  const candidate = instance instanceof HTMLElement
    ? instance
    : instance && typeof instance === 'object' && '$el' in instance
      ? (instance as { $el: unknown }).$el
      : null
  return candidate instanceof HTMLElement ? candidate as T : null
}

/**
 * 堆叠位移以「容器宽度的百分比」为基准，而不是固定像素 —— 否则屏幕越窄
 * 卡片越小、位移占比越大，堆叠会显得格外突兀（宽屏反而几乎看不出）。
 * 这里记住 .art-gallery 的实测宽度，供 galleryCardMotion 换算。
 */
const artGalleryWidth = ref(0)

function setArtGalleryEl(instance: unknown): void {
  artGalleryEl = getMotionElement<HTMLDivElement>(instance)
  syncArtGalleryWidth()
}
let artGalleryEl: HTMLElement | null = null

function syncArtGalleryWidth(): void {
  const width = artGalleryEl?.offsetWidth ?? 0
  if (width) artGalleryWidth.value = width
}

/**
 * 每层位移步长 = 容器宽 × 3.2%，并夹在 12~30px 之间。
 * 上下限是为了兜住 900px 断点处 .art-gallery 由「栅格列宽」切成
 * 「固定 680px 居中」带来的容器宽度跳变（那里容器反而变宽）。
 */
const galleryStackStep = computed(() => {
  const width = artGalleryWidth.value
  if (!width) return 12
  return Math.min(30, Math.max(12, width * 0.032))
})

function setHeroRegion(instance: unknown): void {
  heroRegion.value = getMotionElement<HTMLDivElement>(instance)
}

function setTheme(value: Theme): void {
  theme.value = value
  document.documentElement.dataset.theme = value
  try { localStorage.setItem('nikki-website-theme', value) } catch { /* Theme still applies for this session. */ }
}

function toggleTheme(): void {
  setTheme(theme.value === 'light' ? 'dark' : 'light')
  dismissThemeHint()
}

function dismissThemeHint(restoreFocus = false): void {
  window.clearTimeout(themeHintTimer)
  themeHintVisible.value = false
  if (restoreFocus) themeToggle.value?.focus()
  try { localStorage.setItem(themeHintStorageKey, '1') } catch { /* The hint stays dismissed for this visit. */ }
}

function setLanguage(value: Language): void {
  language.value = value
  document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en'
  // 标签页标题中英文统一，不再随语言切换
  document.title = '暖立方官网 · 无限暖暖工具集｜相册管理、参数码与共鸣衣橱'
  document.querySelector('meta[name="description"]')?.setAttribute('content', value === 'zh'
    ? '暖立方（Nikki³）是无限暖暖玩家工具集，支持管理游戏相册，解析搭配码，收藏家园方案与相机参数，查看共鸣记录、个人衣橱、妆容图鉴、满进动画和兑换码。'
    : 'NikkiCube (Nikki³) is an Infinity Nikki toolkit for photo albums, outfit codes, home plans, camera presets, resonance records, wardrobe tracking, makeup, evolution animations and redeem codes.')
  try { localStorage.setItem('nikki-website-language', value) } catch { /* Language still applies for this session. */ }
  mobileMenuOpen.value = false
}

function closeMenu(): void {
  mobileMenuOpen.value = false
}

function galleryOffset(slot: number): number {
  return (slot - 1 - activeGalleryIndex.value + gallerySlideCount) % gallerySlideCount
}

/**
 * 堆叠卡片的位移与缩放。x / y 基于容器宽度的百分比步长（见 galleryStackStep），
 * 这样各屏幕宽度下的位移占比一致；scale / opacity 本就是比例量，天然均一。
 */
function galleryCardMotion(slot: number): Record<string, number> {
  const offset = galleryOffset(slot)
  const step = galleryStackStep.value
  return {
    x: offset * step,
    y: offset * step * 0.75,
    scale: 1 - offset * 0.06,
    opacity: 1 - offset * 0.14
  }
}

function galleryCardLayer(slot: number): number {
  return gallerySlideCount - galleryOffset(slot)
}

function showNextGallerySlideByUser(): void { setGallerySlideByUser(activeGalleryIndex.value + 1) }
function showPreviousGallerySlideByUser(): void { setGallerySlideByUser(activeGalleryIndex.value - 1) }

function handleGalleryKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    showPreviousGallerySlideByUser()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    showNextGallerySlideByUser()
  }
}

function handleMotionPreferenceChange(event: MediaQueryListEvent): void {
  prefersReducedMotion.value = event.matches
  if (event.matches) stopCubePreview()
}

function handleVisibilityChange(): void {
  pageVisible.value = document.visibilityState === 'visible'
  if (!pageVisible.value && cubeTimer !== undefined) stopCubePreview()
}

function updateActiveSection(): void {
  const activationLine = (document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 72) + 48
  let current: string = 'top'
  for (const id of navigationSections) {
    const section = document.getElementById(id)
    if (section && section.getBoundingClientRect().top <= activationLine) current = id
  }
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = 'faq'
  activeSection.value = current
}

function requestSectionUpdate(): void {
  if (sectionUpdateFrame !== undefined) return
  sectionUpdateFrame = window.requestAnimationFrame(() => {
    sectionUpdateFrame = undefined
    updateActiveSection()
  })
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  if (mobileMenuOpen.value) mobileMenuOpen.value = false
  else if (themeHintVisible.value) dismissThemeHint(document.activeElement?.id === 'theme-hint-close')
}

const heroTilt = ref<HTMLDivElement | null>(null)
let tiltFrame: number | undefined
let tiltPreference: MediaQueryList | undefined
let tiltX = 0
let tiltY = 0

function resetHeroTilt(): void {
  if (tiltFrame !== undefined) cancelAnimationFrame(tiltFrame)
  tiltFrame = undefined
  heroTilt.value?.classList.remove('is-tracking')
  heroTilt.value?.style.removeProperty('--hero-tilt-x')
  heroTilt.value?.style.removeProperty('--hero-tilt-y')
}

const brandCube = ref<HTMLDivElement | null>(null)
const brandCubeExpanded = ref(false)
let cubeObserver: IntersectionObserver | undefined
let cubeTimer: number | undefined

function stopCubePreview(): void {
  cubeObserver?.disconnect()
  cubeObserver = undefined
  window.clearTimeout(cubeTimer)
  cubeTimer = undefined
  brandCube.value?.classList.remove('is-previewing')
}

function observeCubePreview(cube: HTMLElement): void {
  cubeObserver = new IntersectionObserver(([entry]) => {
    window.clearTimeout(cubeTimer)
    if (!cubeObserver || entry.intersectionRatio < 0.6 || !pageVisible.value) return
    cubeTimer = window.setTimeout(() => {
      cubeObserver?.disconnect()
      cube.classList.add('is-previewing')
      // Two stagger intervals, then hold after the last face opens.
      cubeTimer = window.setTimeout(stopCubePreview, 2 * 180 + 650 + 1200)
    }, 500)
  }, { threshold: 0.6 })
  cubeObserver.observe(cube)
}

function resetBrandCube(): void {
  brandCubeExpanded.value = false
  const target = brandCube.value
  target?.classList.remove('is-tracking')
  target?.style.removeProperty('--cube-rx')
  target?.style.removeProperty('--cube-ry')
}

/** 触屏和键盘点击切换展开；触屏离开事件不收回，保持三个面的分离效果。 */
function activateBrandCube(event: MouseEvent | KeyboardEvent): void {
  if (prefersReducedMotion.value || (event.detail > 0 && (event as PointerEvent).pointerType === 'mouse')) return
  const target = brandCube.value
  if (!target) return
  stopCubePreview()
  brandCubeExpanded.value = !brandCubeExpanded.value
  target.style.removeProperty('--cube-rx')
  target.style.removeProperty('--cube-ry')
  target.classList.toggle('is-tracking', brandCubeExpanded.value)
}

function moveBrandCube(event: PointerEvent): void {
  if (event.pointerType !== 'mouse' || prefersReducedMotion.value) return
  const target = brandCube.value
  if (!target) return
  const bounds = target.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  const clamp = (value: number) => Math.max(0, Math.min(1, value))
  const x = clamp((event.clientX - bounds.left) / bounds.width)
  const y = clamp((event.clientY - bounds.top) / bounds.height)
  target.style.setProperty('--cube-rx', `${(0.5 - y) * 20}deg`)
  target.style.setProperty('--cube-ry', `${(x - 0.5) * 20}deg`)
  if (cubeObserver) stopCubePreview()
  target.classList.add('is-tracking')
}

function moveHeroTilt(event: PointerEvent): void {
  if (event.pointerType !== 'mouse' || !tiltPreference?.matches) return
  // Measure the stationary wrapper, not the rotating card.
  const target = heroTilt.value
  if (!target) return
  const bounds = target.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  const clamp = (value: number) => Math.max(-1, Math.min(1, value))
  tiltX = -5 * clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2)
  tiltY = 5 * clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2)
  if (tiltFrame !== undefined) return
  tiltFrame = requestAnimationFrame(() => {
    tiltFrame = undefined
    target.classList.add('is-tracking')
    target.style.setProperty('--hero-tilt-x', `${tiltX.toFixed(3)}deg`)
    target.style.setProperty('--hero-tilt-y', `${tiltY.toFixed(3)}deg`)
  })
}

onMounted(async () => {
  let savedTheme: string | null = null
  let savedLanguage: string | null = null
  let themeHintDismissed = false
  try {
    savedTheme = localStorage.getItem('nikki-website-theme')
    savedLanguage = localStorage.getItem('nikki-website-language')
    themeHintDismissed = localStorage.getItem(themeHintStorageKey) === '1'
  } catch { /* Defaults remain available when storage is disabled. */ }
  if (!themeHintDismissed) {
    themeHintTimer = window.setTimeout(() => { themeHintVisible.value = true }, 1000)
  }
  if (savedTheme === 'light' || savedTheme === 'dark') theme.value = savedTheme
  if (savedLanguage === 'zh' || savedLanguage === 'en') language.value = savedLanguage
  document.documentElement.dataset.theme = theme.value
  setLanguage(language.value)
  motionPreferenceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = motionPreferenceQuery.matches
  motionPreferenceQuery.addEventListener('change', handleMotionPreferenceChange)
  tiltPreference = window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  tiltPreference.addEventListener('change', resetHeroTilt)
  window.addEventListener('blur', resetHeroTilt)
  window.addEventListener('blur', resetBrandCube)
  pageVisible.value = document.visibilityState === 'visible'
  document.addEventListener('visibilitychange', handleVisibilityChange)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', requestSectionUpdate, { passive: true })
  window.addEventListener('resize', requestSectionUpdate)
  window.addEventListener('hashchange', requestSectionUpdate)
  await nextTick()
  const galleryRegion = document.getElementById('gallery')
  if (galleryRegion && 'IntersectionObserver' in window) {
    galleryLoadObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      startGalleryLoading(); galleryLoadObserver?.disconnect()
    }, { rootMargin: '600px 0px' })
    galleryLoadObserver.observe(galleryRegion)
  } else startGalleryLoading()
  // 预加载使用 600px 提前量；播放只观察图片区域与真实视口的交集。
  if (artGalleryEl && 'IntersectionObserver' in window) {
    galleryVisibilityObserver = new IntersectionObserver(([entry]) => {
      galleryInView.value = entry?.isIntersecting ?? false
    }, { threshold: 0 })
    galleryVisibilityObserver.observe(artGalleryEl)
  }
  if ('IntersectionObserver' in window) {
    if (brandCube.value && !prefersReducedMotion.value) observeCubePreview(brandCube.value)
    if (heroRegion.value) {
      heroObserver = new IntersectionObserver(([entry]) => {
        heroInView.value = entry?.isIntersecting ?? false
      }, { threshold: 0.08 })
      heroObserver.observe(heroRegion.value)
    }
  }
  pageReady.value = true
  requestSectionUpdate()
})

/**
 * 监听 .art-gallery 的尺寸变化，同步堆叠位移的基准宽度。
 * 窗口缩放、断点切换都会触发，保证位移占比始终一致。
 */
let layoutObserver: ResizeObserver | undefined

onMounted(() => {
  // 构建时没有浏览器尺寸 API，挂载后才建立观察器。
  const header = document.querySelector('.site-header')
  layoutObserver = new ResizeObserver(entries => {
    for (const entry of entries) {
      if (entry.target === header) {
        document.documentElement.style.setProperty('--nav-height', `${header.getBoundingClientRect().height}px`)
      } else syncArtGalleryWidth()
    }
  })
  if (header) layoutObserver.observe(header, { box: 'border-box' })
  if (artGalleryEl) layoutObserver.observe(artGalleryEl)
  else nextTick(() => { if (artGalleryEl) layoutObserver?.observe(artGalleryEl) })
})

onBeforeUnmount(() => {
  window.clearTimeout(themeHintTimer)
  resetHeroTilt()
  tiltPreference?.removeEventListener('change', resetHeroTilt)
  window.removeEventListener('blur', resetHeroTilt)
  window.removeEventListener('blur', resetBrandCube)
  stopCubePreview()
  resetBrandCube()
  window.removeEventListener('keydown', handleKeydown)
  motionPreferenceQuery?.removeEventListener('change', handleMotionPreferenceChange)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  window.removeEventListener('scroll', requestSectionUpdate)
  window.removeEventListener('resize', requestSectionUpdate)
  window.removeEventListener('hashchange', requestSectionUpdate)
  if (sectionUpdateFrame !== undefined) window.cancelAnimationFrame(sectionUpdateFrame)
  galleryLoadObserver?.disconnect()
  galleryVisibilityObserver?.disconnect()
  heroObserver?.disconnect()
  layoutObserver?.disconnect()
  document.documentElement.style.removeProperty('--nav-height')
})
</script>

<template>
  <MotionConfig reducedMotion="user">
  <div class="site-shell" :class="`theme-${theme}`">
    <a class="skip-link" href="#main">{{ language === 'zh' ? '跳转到主要内容' : 'Skip to content' }}</a>
    <motion.div class="reading-progress" aria-hidden="true" :style="{ scaleX: pageScrollProgress }" />
    <header class="site-header">
      <div class="header-brand-group">
      <a class="brand" href="#top" :aria-label="language === 'zh' ? '暖立方首页' : 'NikkiCube home'" @click="closeMenu">
        <span class="brand-mark"><img :src="imageSource('/images/brand-mark.png')" :alt="language === 'zh' ? '暖立方标志' : 'NikkiCube logo'" /></span>
        <span class="brand-name">{{ language === 'zh' ? '暖立方' : 'NikkiCube' }}<small>{{ language === 'zh' ? '无限暖暖工具集' : 'Infinity Nikki Toolkit' }}</small></span>
      </a>
        <LikeCounter :language="language" :messages="{ like: language === 'zh' ? '点赞' : 'Like', likeTooltip: language === 'zh' ? '喜欢暖立方？点个赞支持一下，可连续点赞' : 'Like NikkiCube? Show your support — you can like more than once' }" />
      </div>
      <nav class="desktop-nav" :aria-label="language === 'zh' ? '页面导航' : 'Page navigation'">
        <a v-for="(id, index) in navigationSections" :key="id" :href="`#${id}`" :class="{ active: activeSection === id }" :aria-current="activeSection === id ? 'location' : undefined">{{ copy.nav[index] }}</a>
      </nav>
      <div class="header-tools">
        <div class="language-switch" role="group" :aria-label="copy.languageLabel">
          <button :class="{ selected: language === 'zh' }" :aria-pressed="language === 'zh'" @click="setLanguage('zh')">中</button>
          <button :class="{ selected: language === 'en' }" :aria-pressed="language === 'en'" @click="setLanguage('en')">EN</button>
        </div>
        <div class="theme-control">
          <button ref="themeToggle" class="icon-button theme-toggle" :aria-label="theme === 'light' ? copy.themeDark : copy.themeLight" :aria-describedby="themeHintVisible && !mobileMenuOpen ? 'theme-hint-copy' : undefined" :title="theme === 'light' ? copy.themeDark : copy.themeLight" @click="toggleTheme">
            <Moon v-if="theme === 'light'" :size="18" />
            <Sun v-else :size="18" />
          </button>
          <div v-if="themeHintVisible && !mobileMenuOpen" class="theme-hint">
            <svg class="theme-hint-arrow" viewBox="0 0 43 48" fill="none" aria-hidden="true">
              <path d="M3 45C19 37 31 22 34 3M26 10L34 3L39 13" />
            </svg>
            <div id="theme-hint-copy">
              <p class="theme-hint-title">
                <svg class="theme-hint-rays" viewBox="0 0 21 22" fill="none" aria-hidden="true">
                  <path d="M10 19L2 17M13 14L6 8M19 11L16 3" />
                </svg>
                <span>{{ copy.themeHintTitle }}</span>
              </p>
              <p class="theme-hint-body">{{ copy.themeHintBody }}</p>
            </div>
            <button id="theme-hint-close" class="theme-hint-close" type="button" :aria-label="copy.themeHintClose" @click="dismissThemeHint(true)">
              <X :size="16" aria-hidden="true" />
            </button>
          </div>
        </div>
        <a class="header-cta" :href="links.app" target="_blank" rel="noreferrer">{{ copy.useNow }} <ArrowUpRight :size="16" /></a>
        <button class="icon-button menu-toggle" :aria-label="mobileMenuOpen ? copy.menuClose : copy.menuOpen" :aria-expanded="mobileMenuOpen" aria-controls="mobile-navigation" @click="mobileMenuOpen = !mobileMenuOpen">
          <X v-if="mobileMenuOpen" :size="20" /><Menu v-else :size="20" />
        </button>
      </div>
      <Transition name="mobile-nav">
        <nav v-if="mobileMenuOpen" id="mobile-navigation" class="mobile-nav" :aria-label="language === 'zh' ? '页面导航' : 'Page navigation'">
          <a v-for="(id, index) in navigationSections" :key="id" :href="`#${id}`" :class="{ active: activeSection === id }" :aria-current="activeSection === id ? 'location' : undefined" @click="closeMenu">{{ copy.nav[index] }} <ArrowRight :size="16" /></a>
        </nav>
      </Transition>
    </header>

    <main id="main">
      <section id="top" ref="heroSection" class="hero-section">
        <div :ref="setHeroRegion" class="hero-art" :aria-label="copy.artHero">
          <motion.div class="hero-art-frame" :style="heroArtMotionStyle">
            <Transition name="hero-crossfade">
              <img v-if="heroCurrentSlide" :key="heroCurrentSlide" class="hero-photo" :src="heroCurrentSlide" :srcset="imageSrcset(heroCurrentSlide)" sizes="(max-width: 900px) 100vw, 75vw" decoding="async" :alt="`${copy.artHero} ${heroIndexCurrent}`" @load="handleHeroImageLoaded" />
            </Transition>
            <div v-if="!heroHasPhoto" class="art-placeholder hero-placeholder">
              <Sparkles :size="26" stroke-width="1.4" />
              <span class="art-placeholder-title">{{ copy.artHero }}</span>
              <span class="art-placeholder-ratio">{{ copy.artRatioWide }}</span>
              <span class="art-placeholder-code">ASSET SLOT · HERO 16:9</span>
            </div>
          </motion.div>
        </div>
        <div ref="heroTilt" class="hero-copy-wrap" @pointermove="moveHeroTilt" @pointerleave="resetHeroTilt" @pointercancel="resetHeroTilt">
          <motion.div :initial="'hidden'" :animate="'visible'" :variants="heroVariants">
            <div class="hero-copy">
              <motion.h1 :variants="heroItemVariants">{{ copy.title }}</motion.h1>
              <motion.p class="hero-description" :variants="heroItemVariants">{{ copy.heroBody }}</motion.p>
              <motion.div class="hero-actions" :variants="heroItemVariants">
                <a class="button-primary" :href="links.app" target="_blank" rel="noreferrer"><ArrowUpRight :size="18" />{{ copy.useNow }}</a>
                <a class="button-secondary" href="#screenshots">{{ copy.viewFeatures }} <ArrowDown :size="16" /></a>
              </motion.div>
              <motion.p class="hero-note" :variants="heroItemVariants"><Sparkles :size="14" /> {{ copy.heroNote }}</motion.p>
            </div>
          </motion.div>
        </div>
        <!-- aria-hidden：数字每几秒就变一次，读屏软件会不停打断，所以整块保持装饰性 -->
        <div v-if="heroHasPhoto" class="hero-index" aria-hidden="true"><span>{{ heroIndexCurrent }}</span><i></i><span>{{ heroIndexTotal }}</span></div>
      </section>

      <section id="meaning" class="section brand-story" aria-labelledby="meaning-title">
        <motion.div class="brand-story-copy" v-bind="sectionReveal">
          <h2 id="meaning-title">{{ copy.meaningTitle }}</h2>
          <p>{{ copy.meaningBody }}</p>
          <ol class="brand-story-dimensions">
            <li v-for="(face, index) in copy.meaningFaces" :key="index">
              <div class="brand-dimension-heading"><span aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span><strong>{{ face }}</strong></div>
              <small>{{ copy.meaningDetails[index] }}</small>
            </li>
          </ol>
        </motion.div>
        <div ref="brandCube" class="brand-cube" role="button" tabindex="0" :aria-pressed="brandCubeExpanded" :aria-label="language === 'zh' ? '展开或收起立方体' : 'Expand or collapse the cube'" @click="activateBrandCube" @keydown.enter.prevent="activateBrandCube" @keydown.space.prevent="activateBrandCube" @blur="resetBrandCube" @pointerenter="moveBrandCube" @pointermove="moveBrandCube" @pointerleave="$event.pointerType === 'mouse' && resetBrandCube()" @pointercancel="resetBrandCube">
          <div class="cube-aura"></div>
          <motion.div class="cube-shadow" :initial="{ scale: 1, opacity: 1 }" :while-in-view="prefersReducedMotion || !pageVisible ? { scale: 1, opacity: 1 } : { scale: [1, .88, 1], opacity: [1, .65, 1], transition: { duration: 5, ease: 'easeInOut', repeat: Infinity } }" :in-view-options="{ amount: 0.3 }" />
          <motion.div class="cube-float" :initial="{ y: 0 }" :while-in-view="prefersReducedMotion || !pageVisible ? { y: 0 } : { y: [0, -9, 0], transition: { duration: 5, ease: 'easeInOut', repeat: Infinity } }" :in-view-options="{ amount: 0.3 }">
            <div class="cube-solid">
              <div class="cube-face cube-back"></div>
              <div class="cube-face cube-left"></div>
              <div class="cube-face cube-bottom"></div>
              <div class="cube-face cube-front">
                <svg viewBox="0 0 24 24" focusable="false"><path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16" /></svg>
                <strong>{{ copy.meaningFaces[1] }}</strong>
                <small>CREATIONS</small>
              </div>
              <div class="cube-face cube-right">
                <svg viewBox="0 0 24 24" focusable="false"><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" /></svg>
                <strong>{{ copy.meaningFaces[2] }}</strong>
                <small>ARCHIVE</small>
              </div>
              <div class="cube-face cube-top">
                <svg viewBox="0 0 24 24" focusable="false"><rect x="2" y="3" width="20" height="18" rx="3" /><circle cx="16" cy="8" r="2" /><path d="m3 18 6-7 5 5 3-3 5 5" /></svg>
                <strong>{{ copy.meaningFaces[0] }}</strong>
                <small>MEMORIES</small>
              </div>
            </div>
          </motion.div>
        </div>
        <motion.div class="brand-story-more" v-bind="sectionReveal">
          <strong>{{ copy.meaningMore }}</strong>
          <ul>
            <li v-for="(tool, index) in copy.meaningTools" :key="index">
              <component :is="meaningToolIcons[index]" :size="18" aria-hidden="true" />
              <span>{{ tool }}</span>
            </li>
          </ul>
        </motion.div>
      </section>

      <motion.section class="trust-strip" aria-labelledby="benefits-title" :initial="'hidden'" :while-in-view="'visible'" :variants="featureGridVariants" :in-view-options="{ once: true, amount: 0.4 }">
        <motion.div class="trust-heading" :variants="featureCardVariants">
          <h2 id="benefits-title">{{ copy.benefitsTitle }}</h2>
        </motion.div>
        <motion.div v-for="(benefit, index) in copy.benefits" :key="index" class="trust-item" :variants="featureCardVariants">
          <span class="trust-icon"><component :is="trustIcons[index]" :size="20" aria-hidden="true" /></span>
          <span><strong>{{ benefit.title }}</strong><small>{{ benefit.body }}</small></span>
        </motion.div>
      </motion.section>

      <section id="screenshots" class="section showcase-section">
        <motion.div class="section-heading" v-bind="sectionReveal">
          <div><h2>{{ copy.previewTitle }}</h2></div>
          <p>{{ copy.previewBody }}</p>
        </motion.div>
        <motion.div v-bind="sectionReveal">
          <FeatureShowcase :language="language" :reduced-motion="prefersReducedMotion" :app-url="links.app" :preload-ready="heroReady" />
        </motion.div>
      </section>

      <div class="usage-guide" role="region" :aria-label="copy.nav[3]">
      <section id="outfit-code-guide" class="tutorial-band">
        <div class="section tutorial-inner">
          <motion.div class="tutorial-copy" v-bind="sectionReveal">
            <h2>{{ copy.tutorialTitle }}</h2>
            <p class="tutorial-intro">{{ copy.tutorialBody }}</p>
            <ol class="tutorial-steps">
              <li v-for="step in copy.tutorialSteps" :key="step.no">
                <span class="tutorial-step-number">{{ step.no }}</span>
                <div><h3>{{ step.title }}</h3><p>{{ step.body }}</p></div>
              </li>
            </ol>
            <p class="tutorial-note"><CircleHelp :size="18" />{{ copy.tutorialNote }}</p>
            <a class="button-primary tutorial-cta" :href="links.app" target="_blank" rel="noreferrer"><ArrowUpRight :size="18" />{{ copy.tutorialAppLink }}</a>
          </motion.div>
          <motion.figure class="tutorial-figure" v-bind="sectionReveal">
            <a v-if="hasImage('/images/auto-update-outfit-code.webp')" class="tutorial-figure-link" :href="imageSource('/images/auto-update-outfit-code.webp')" target="_blank" rel="noreferrer" :aria-label="copy.tutorialImageOpen">
              <img class="tutorial-image" :src="imageSource('/images/auto-update-outfit-code.webp')" :srcset="imageSrcset('/images/auto-update-outfit-code.webp')" sizes="(max-width: 900px) 90vw, 440px" loading="lazy" decoding="async" :alt="copy.tutorialImageAlt" />
            </a>
            <figcaption>{{ copy.tutorialImageCaption }}</figcaption>
          </motion.figure>
        </div>
      </section>

      <section id="start" class="section start-section" aria-labelledby="usage-guide-title">
        <motion.div class="start-header" v-bind="sectionReveal"><h2 id="usage-guide-title">{{ copy.startTitle }}</h2><p>{{ copy.startBody }}</p><a class="button-primary" :href="links.app" target="_blank" rel="noreferrer"><ArrowUpRight :size="18" />{{ copy.useNow }}</a><small>{{ copy.appUnavailableNote }}</small></motion.div>
        <motion.ul class="steps-list guide-routes" :initial="'hidden'" :while-in-view="'visible'" :variants="featureGridVariants" :in-view-options="{ once: true, amount: 0.25 }">
          <motion.li v-for="step in copy.startSteps" :key="step.no" :variants="featureCardVariants"><span>{{ step.no }}</span><div><h3>{{ step.title }}</h3><p>{{ step.body }}</p></div><ArrowRight :size="18" /></motion.li>
        </motion.ul>
      </section>

      </div>

      <section id="gallery" class="gallery-band">
        <div class="section gallery-inner">
          <motion.div class="gallery-copy" v-bind="sectionReveal"><h2>{{ copy.galleryTitle }}</h2><p>{{ copy.galleryBody }}</p></motion.div>
          <motion.div class="gallery-carousel" role="region" tabindex="0" :aria-label="copy.galleryLabel" v-bind="sectionReveal" @keydown="handleGalleryKeydown">
            <div :ref="setArtGalleryEl" class="art-gallery" aria-live="off">
              <motion.div v-for="slot in gallerySlideCount" :key="slot" class="art-placeholder gallery-card" :class="{ 'has-photo': galleryAvailable[slot] }" :style="{ zIndex: galleryCardLayer(slot) }" :animate="galleryCardMotion(slot)" :transition="{ type: 'spring', stiffness: 140, damping: 24, mass: 0.8 }" role="group" aria-roledescription="slide" :aria-label="copy.gallerySlide(slot)" :aria-hidden="slot - 1 !== activeGalleryIndex ? 'true' : 'false'">
                <img v-if="galleryAvailable[slot]" class="gallery-photo" :src="galleryPhotoSlots[slot - 1]" :srcset="imageSrcset(galleryPhotoSlots[slot - 1]!)" sizes="(max-width: 900px) 90vw, 50vw" decoding="async" :alt="`${copy.artPortrait} ${slot}`" />
                <template v-else>
                  <Sparkles :size="22" />
                  <span class="art-placeholder-title">{{ copy.artPortrait }}</span>
                  <span class="art-placeholder-ratio">{{ copy.artRatioPortrait }}</span>
                  <span class="art-placeholder-code">GALLERY {{ String(slot).padStart(2, '0') }} · 16:10</span>
                </template>
              </motion.div>
            </div>
            <div class="gallery-controls" role="group" :aria-label="copy.galleryControlsLabel">
              <div class="gallery-step-controls">
                <button class="gallery-arrow" type="button" :aria-label="copy.galleryPrevious" @click="showPreviousGallerySlideByUser"><ChevronLeft :size="18" /></button>
                <div class="gallery-dots">
                  <button v-for="slot in gallerySlideCount" :key="slot" class="gallery-dot" type="button" :class="{ active: activeGalleryIndex === slot - 1 }" :aria-label="copy.gallerySlide(slot)" :aria-pressed="activeGalleryIndex === slot - 1" @click="setGallerySlideByUser(slot - 1)"></button>
                </div>
                <button class="gallery-arrow" type="button" :aria-label="copy.galleryNext" @click="showNextGallerySlideByUser"><ChevronRight :size="18" /></button>
              </div>
              <button class="gallery-autoplay" type="button" :aria-label="prefersReducedMotion ? copy.galleryMotionOff : galleryAutoplayActive ? copy.galleryPause : copy.galleryPlay" :title="prefersReducedMotion ? copy.galleryMotionOff : galleryAutoplayActive ? copy.galleryPause : copy.galleryPlay" :aria-pressed="galleryAutoplayActive" :disabled="prefersReducedMotion" @click="galleryAutoplayRequested = !galleryAutoplayRequested">
                <Pause v-if="galleryAutoplayActive" :size="16" />
                <Play v-else :size="16" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="faq" class="faq-section" aria-labelledby="faq-title">
        <div class="section faq-inner">
          <motion.div class="faq-heading" v-bind="sectionReveal">
            <div><h2 id="faq-title">{{ copy.questionsTitle }}</h2><p class="faq-intro">{{ copy.questionsIntro }}</p></div>
            <p class="faq-feedback"><CircleHelp :size="17" /> {{ language === 'zh' ? '遇到问题？' : 'Need more help?' }} <a :href="links.feedback" target="_blank" rel="noreferrer">{{ copy.report }}</a></p>
          </motion.div>
          <div class="faq-columns">
            <div v-for="(column, index) in [copy.questions.slice(0, Math.ceil(copy.questions.length / 2)), copy.questions.slice(Math.ceil(copy.questions.length / 2))]" :key="index" class="faq-list">
              <FaqItem v-for="(item, itemIndex) in column" :key="itemIndex" :question="item.q" :answer="item.a" :expanded="expandedFaq === `${index}-${itemIndex}`" @toggle="toggleFaq(`${index}-${itemIndex}`)" />
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-main">
        <a class="brand footer-brand" href="#top"><span class="brand-mark"><img :src="imageSource('/images/brand-mark.png')" :alt="language === 'zh' ? '暖立方标志' : 'NikkiCube logo'" /></span><span class="brand-name">{{ language === 'zh' ? '暖立方' : 'NikkiCube' }}<small>{{ language === 'zh' ? '无限暖暖工具集' : 'Infinity Nikki Toolkit' }}</small></span></a>
        <p>{{ copy.footerLine }}</p>
        <a class="back-top" href="#top" :aria-label="language === 'zh' ? '返回顶部' : 'Back to top'"><ArrowDown :size="17" /></a>
      </div>
      <nav class="footer-friends" aria-labelledby="footer-friends-title">
        <h2 id="footer-friends-title">{{ copy.footerFriends }}</h2>
        <a href="http://meow.qianqianlulu.cn" target="_blank" rel="noopener noreferrer"><span lang="zh-CN">喵星图</span><ExternalLink :size="13" aria-hidden="true" /></a>
      </nav>
      <div class="footer-bottom"><span>© {{ new Date().getFullYear() }} NikkiCube</span><span>{{ copy.disclaimer }}</span><div class="footer-links"><a :href="links.github" target="_blank" rel="noreferrer">GitHub <ExternalLink :size="13" /></a><a :href="links.gitee" target="_blank" rel="noreferrer">Gitee <ExternalLink :size="13" /></a><a :href="links.app" target="_blank" rel="noreferrer">{{ language === 'zh' ? '访问' : 'Visit app' }} <ExternalLink :size="13" /></a><a :href="language === 'zh' ? links.githubReadme : links.githubReadmeEn" target="_blank" rel="noreferrer"><BookOpen :size="13" /> README</a></div></div>
    </footer>

  </div>
  <PageScrollbar :label="language === 'zh' ? '页面滚动' : 'Page scroll'" />
  </MotionConfig>
</template>
