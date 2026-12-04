<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
  Sparkles,
  Sun,
  X
} from 'lucide-vue-next'
import { MotionConfig, motion, useScroll, useTransform } from 'motion-v'
import FeatureShowcase from './components/FeatureShowcase.vue'
import FaqItem from './components/FaqItem.vue'
import LikeCounter from './components/LikeCounter.vue'
import PageScrollbar from './components/PageScrollbar.vue'
import { imageSource, imageSrcset, setImageRequest, hasImage } from './imageAssets'

const expandedFaq = ref<string | null>(null)
function toggleFaq(id: string): void {
  expandedFaq.value = expandedFaq.value === id ? null : id
}

type Language = 'zh' | 'en'
type Theme = 'light' | 'dark'
/** 首屏与画廊源图使用 WebP；构建时通过清单映射到内容哈希地址。 */
const IMAGE_EXT = '.webp'
// 源素材位于 images/；生成清单沿用 /images/ 逻辑路径，公开文件位于 optimized/。
const assetPath = (file: string): string => imageSource(`/images/${file}`)
/**
 * 首屏暖暖氛围美照轮播（16:9 横向原图，建议宽度 2400px+）。
 * 浅色模式读取 1.webp ~ 10.webp，深色模式读取 11.webp ~ 20.webp，各最多 10 张。
 *
 * 张数完全由目录里实际存在的文件决定：下面只列出「上限」10 个文件名，
 * 根据构建清单跳过缺号，只请求实际存在的图片
 * （例如只有 1、3、5 就是 3 张，全部会播）。位数不用补零（用 1.webp 而非 01.webp）。
 */
const HERO_SLIDE_LIMIT = 10
const heroSlidesLight: string[] = Array.from({ length: HERO_SLIDE_LIMIT }, (_, index) => assetPath(`hero/${index + 1}${IMAGE_EXT}`))
const heroSlidesDark: string[] = Array.from({ length: HERO_SLIDE_LIMIT }, (_, index) => assetPath(`hero/${index + 11}${IMAGE_EXT}`))
/**
 * 画廊美照（16:10 横向原图，建议宽度 2000px+），顺序即轮播顺序。
 * 堆叠卡片固定 10 张（保持原有堆叠转场），根据构建清单判断对应文件是否存在：
 * 有图就显示照片，没有就显示占位骨架。
 */
const GALLERY_SLIDE_LIMIT = 10
const galleryPhotoSlots: string[] = Array.from({ length: GALLERY_SLIDE_LIMIT }, (_, index) => assetPath(`gallerys/gallery-${index + 1}${IMAGE_EXT}`))
/** 画廊探测结果：第 N 个卡位是否有真实照片。 */
const galleryAvailable = ref<Record<number, boolean>>({})
/**
 * 画廊保留 10 个轮播卡位；图片按当前及后续四张的窗口按需加载，
 * 靠 activeGalleryIndex 做堆叠转场与循环。这里不要跟着实际照片数变化，
 * 否则照片少/没照片时堆叠动画就没了。
 */
const gallerySlideCount = GALLERY_SLIDE_LIMIT
/**
 * ★ 首屏轮播「每张停留多久」（毫秒）—— 想调快/调慢改这里即可。
 * 默认 2000，即每 2 秒切到下一张。
 * 注意：这个只管停留时长，**不管淡入淡出的快慢**。
 * 淡化速度在 src/style.css 的 :root 变量 --hero-fade / --hero-fade-scale 上
 * （值绑在 .hero-crossfade-* 的 transition 里）。
 * 间隔不要小于过渡时长，否则会看起来像一直在闪。
 */
const HERO_SLIDE_INTERVAL = 2000
/** ★ 画廊轮播切换间隔（毫秒），默认 2 秒。 */
const GALLERY_SLIDE_INTERVAL = 2000

const language = ref<Language>('zh')
const theme = ref<Theme>('light')
const mobileMenuOpen = ref(false)
const activeGalleryIndex = ref(0)
/**
 * 画廊自动播放意愿：由播放/暂停按钮切换。
 * 实际播放还取决于画廊可见、页面可见及系统动态效果设置。
 */
const galleryAutoplayRequested = ref(true)
const pageVisible = ref(true)
const pageReady = ref(false)
const galleryStarted = ref(false)
const galleryInView = ref(false)
let galleryVisibilityObserver: IntersectionObserver | undefined
let galleryLoadObserver: IntersectionObserver | undefined
let imageLoadingStopped = false
const prefersReducedMotion = ref(false)
const navigationSections = ['top', 'meaning', 'screenshots', 'outfit-code-guide', 'gallery', 'faq'] as const
const activeSection = ref<string>('top')
const activeHeroSlide = ref(0)
const heroDisplayedSrc = ref<string | null>(null)
const heroInView = ref(true)
const heroSection = ref<HTMLElement | null>(null)
const heroRegion = ref<HTMLElement | null>(null)
let sectionUpdateFrame: number | undefined
let heroObserver: IntersectionObserver | undefined
let galleryTimer: number | undefined
let heroTimer: number | undefined
let motionPreferenceQuery: MediaQueryList | undefined

const { scrollYProgress: pageScrollProgress } = useScroll()
const heroScroll = useScroll({ target: heroSection, offset: ['start start', 'end start'] })
const heroParallax = useTransform(heroScroll.scrollYProgress, [0, 1], [0, 22])
const heroArtMotionStyle = computed(() => ({ y: prefersReducedMotion.value ? 0 : heroParallax }))
/**
 * 探测结果：实际存在的前 N 张。key 是「第几张」（从 1 开始），
 * 浅色组 1~10、深色组 11~20 都走这一个 map，互不干扰。
 */
const heroAvailable = ref<Record<number, boolean>>({})
/**
 * 该主题组「可以开始渲染了」的开关，同时兼作「不必重复探测」的标记。
 * 置位时机有两处：组内清单中第一张图 onload（提前放行），或整轮探测 onDone（兜住加载失败的情况）。
 * 因此它**不等于**「整组都探完了」—— 放行之后剩余的图仍会陆续补进 heroAvailable。
 */
const heroProbed = ref<Record<Theme, boolean>>({ light: false, dark: false })
/** 深色模式读取 11~20，浅色模式读取 1~10。 */
const heroSlides = computed(() => (theme.value === 'dark' ? heroSlidesDark : heroSlidesLight))
/**
 * 首屏某一主题组的文件名起始序号：浅色 1、深色 11。
 * **读写 heroAvailable 必须都经过它** —— 探测时写入的 key、渲染时查询的 key
 * 必须是同一个值，否则深色组会出现「有图但一张都不播」的静默故障。
 */
function heroSlotBase(group: Theme): number {
  return group === 'dark' ? 11 : 1
}

/** 组内下标（0 起）→ heroAvailable 的 key（全局文件名序号）。 */
function heroSlotKey(index: number, group: Theme = theme.value): number {
  return heroSlotBase(group) + index
}

/**
 * 目录里实际存在的全部文件，**允许中间跳号**。
 * 例如只放了 1、3、5，三张都会进列表并依次轮播（不会因缺 2 就断在第 1 张）。
 * 顺序仍按文件名序号从小到大。
 *
 * 用 heroProbed 当门禁是为了避免乱序到达时「先拿第 5 张当首图、随后换成第 1 张」的闪动；
 * 该标记会在清单中第一张图到达时立即置位（见 probeHeroSlides），所以首图不必等整组下载完。
 * 放行时列表里可能只有前几张，之后会随探测进展自动补全。
 */
const heroVisibleSlides = computed(() => {
  if (!heroProbed.value[theme.value]) return []
  return heroSlides.value.filter((_, index) => heroAvailable.value[heroSlotKey(index)])
})
const heroSlideCount = computed(() => heroVisibleSlides.value.length)
const heroHasPhoto = computed(() => heroProbed.value[theme.value] && heroSlideCount.value > 0)
/**
 * 首屏右下角「当前序号 —— 总张数」小标（如 01 —— 09）。
 * 两个数都跟随实际素材，不是硬编码：
 * - `heroIndexCurrent` 取当前正在展示的那张（1 起、补零），会随轮播实时变；
 * - `heroIndexTotal` 取当前主题组里探测到的实际张数（深色与浅色可能不同）。
 * 用 `% count` 兜一层：探测可能晚于首帧完成、切主题时索引会归零，
 * 极端时序下 activeHeroSlide 也可能短暂超出新张数。
 *
 * 注意 `heroIndexTotal` 取的是「当前已探测到的张数」而不是最终张数：
 * 首图提前放行后，总数会在几百毫秒内从 /01 逐步爬到最终值（如 /08）。
 * 这是为了让首图不必等整组下载完而付的代价，属已知且可接受的表现。
 */
const heroIndexCurrent = computed(() => {
  const count = heroSlideCount.value
  if (!count) return '01'
  return String((activeHeroSlide.value % count) + 1).padStart(2, '0')
})
const heroIndexTotal = computed(() => String(heroSlideCount.value).padStart(2, '0'))
/**
 * 首图可展示后即可计时，不等待第二张加载；切图时再检查是否有后续图片。
 * 离开首屏、切到别的标签页或系统启用「减少动态效果」时暂停。
 * 悬停与聚焦都不再暂停。
 */
const heroCanAutoplay = computed(() => pageReady.value
  && heroHasPhoto.value
  && !prefersReducedMotion.value
  && heroInView.value
  && pageVisible.value)
/**
 * 画廊堆叠轮播：不因照片数量而停止。
 * 图片提前加载，进入视口才开始计时；离开视口、页面隐藏、用户暂停或减少动态效果时停止。
 * 悬停 / 聚焦 / 手动切图不暂停。
 */
const galleryCanAutoplay = computed(() => pageReady.value
  && galleryStarted.value
  && galleryInView.value
  && galleryAutoplayRequested.value
  && !prefersReducedMotion.value
  && pageVisible.value)
/**
 * 「此刻是否在自动播放」，供播放/暂停按钮的图标与 aria 状态使用。
 * 与 galleryCanAutoplay 等价，反映视口与页面可见性等条件共同决定的实际播放状态，
 * 单独命名是为了让模板语义更清楚。
 */
const galleryAutoplayActive = galleryCanAutoplay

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
const meaningToolIcons = [CircleUserRound, Clock, Eraser]

const links = {
  app: 'https://nikkicube.pages.dev/',
  github: 'https://github.com/sumopenny/Infinity-Nikki-Toolkit',
  // 反馈入口：小红书主页（原 GitHub Issues 已不再作为对外反馈渠道）
  feedback: 'https://xhslink.cn/o/57r27sFj6zH',
  githubReadme: 'https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README.md',
  gitee: 'https://gitee.com/sumopenny/Infinity-Nikki-Toolkit',
  giteeReadme: 'https://gitee.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README.md'
}

const copy = computed(() => language.value === 'zh'
  ? {
      nav: ['首页', '关于暖立方', '功能预览', '使用指南', '暖暖画廊', '常见问题'],
      title: '把每一段心动，\n好好珍藏。',
      heroBody: "暖立方（Nikki³）是为无限暖暖玩家打造的实用工具集。整理游戏照片，珍藏搭配、家园灵感与相机参数，记录共鸣，查看个人衣橱收集进度与妆容图鉴，让珍贵瞬间留在自己的设备里。",
      useNow: '打开网站',
      viewFeatures: '看看它能做什么',
      heroNote: "免费使用 · 本地功能无需注册 · 无需下载",
      artHero: '首屏暖暖氛围美照',
      artRatioWide: '轮播 · 浅色 1-10 / 深色 11-20 · 16:9 横向原图 · 宽度 2400px+',
      meaningTitle: '为什么叫暖立方？',
      meaningBody: '立方，意味着三次方。暖立方（Nikki³）将相册管理、游戏码管理与暖暖档案汇聚在一起，为每一段暖暖时光留一个位置。',
      meaningFaces: ['相册管理', '游戏码管理', '暖暖档案'],
      meaningDetails: ['相册浏览 · 图片解析', '搭配 · 家园 · 相机参数', '共鸣 · 衣橱 · 图鉴 · 动画'],
      meaningMore: '不止于此',
      meaningTools: ['头像模拟器', '抽卡吉时', '专项清理'],
      benefitsTitle: '轻松使用，安心珍藏。',
      benefits: [
        { title: '照片留在本地', body: '本地浏览与解析，原图无需上传。' },
        { title: '多端轻松使用', body: '手机、平板也能整理灵感、查看档案。' },
        { title: '收藏由你掌管', body: '支持备份与迁移，共鸣与衣橱可手动云同步。' }
      ],
      previewTitle: '从相册时光，到趁手的小工具。',
      previewBody: "整理照片、珍藏搭配与家园灵感，记录共鸣与衣橱收集进度，探索妆容与满进动画，还能制作暖暖头像。",
      galleryTitle: '留一块位置，给你镜头里的暖暖。',
      galleryBody: '尽情欣赏暖暖美照，让官网也像一本小小的旅途画册。',
      tutorialTitle: '自动更新搭配码，几步就能设好。',
      tutorialBody: '授权游戏目录后，每生成一个搭配码，请回到网站接收，再生成下一个。只能读取最新一条，不能批量找回历史搭配码。',
      tutorialSteps: [
        { no: '01', title: '授权游戏目录', body: '在电脑端点击“授权 X6Game”，选择当前游戏的 X6Game 文件夹；已授权可直接继续。' },
        { no: '02', title: '在游戏中框选搭配', body: '点击分享，再点搭配截图右下角的框选按钮，调整展示区域并确认。' },
        { no: '03', title: '生成搭配码并返回', body: '点击“生成搭配码”，然后回到网页。网站会检查搭配码和游戏搭配图片的更新时间。' }
      ],
      tutorialNote: '只有新搭配码且游戏搭配图片的最后修改时间也已更新时才会导入。相同搭配码、图片未更新或找不到图片时会跳过并提示。',
      tutorialImageAlt: '三张游戏截图展示框选搭配截图并生成搭配码的操作步骤。',
      tutorialImageCaption: '游戏内框选与生成搭配码步骤图',
      tutorialImageOpen: '打开完整操作步骤图',
      tutorialAppLink: '打开暖立方工具集',
      artPortrait: '暖暖游戏美照', artRatioPortrait: '建议比例 16:10 · 横幅原图',
      galleryLabel: '暖暖美照轮播', gallerySlide: (index: number) => `第 ${index} 张，共 ${gallerySlideCount} 张`,
      galleryControlsLabel: '画廊控制', galleryPrevious: '上一张美照', galleryNext: '下一张美照',
      galleryPause: '暂停自动播放', galleryPlay: '继续自动播放', galleryMotionOff: '系统减少动态效果已关闭自动播放',
      startTitle: '找到你的上手方式。',
      startBody: "相册管理需要电脑端目录授权；搭配码、家园方案、相机参数与暖暖档案可在电脑和手机直接使用。手机和平板请竖屏使用，电脑建议横屏浏览。",
      startSteps: [
  {
    "no": "01",
    "title": "直接收藏灵感",
    "body": "打开搭配码、家园方案或相机参数，添加喜欢的方案；搭配图片与搭配码任选其一即可保存。"
  },
  {
    "no": "02",
    "title": "建立暖暖档案",
    "body": "按站内指引导入共鸣与衣橱数据，查看自己的收集进度；个人衣橱、妆容图鉴和满进动画无需导入即可浏览。"
  },
  {
    "no": "03",
    "title": "连接电脑游戏相册",
    "body": "授权 X6Game 自动查找大喵高画质相册，也可打开单独存放照片的文件夹。自动接收搭配码与专项清理复用游戏目录授权。"
  },
  {
    "no": "04",
    "title": "留一份数据备份",
    "body": "用“更多”中的全部数据 ZIP 迁移收藏，或在电脑端“数据备份”开启目录自动备份；共鸣与衣橱另可手动云同步。"
  }
],
      questionsTitle: '常见问题', questionsIntro: '开始使用前，你可能想了解这些。',
      questions: [
  {
    "q": "本地数据会一直保留吗？",
    "a": "数据保存在当前浏览器。清除本站数据、使用清理工具或卸载浏览器可能导致数据丢失；换浏览器或设备时不会自动带过去。建议定期导出备份，电脑端可开启自动备份；共鸣记录与衣橱可手动云同步。安装应用也不能替代备份。"
  },
  {
    "q": "照片会上传到服务器吗？",
    "a": "照片浏览与相机参数解析在本地浏览器中完成。临时选择的游戏原图不会上传，也不会自动加入相册；主动使用云同步时，仅上传所选的共鸣或衣橱存档。"
  },
  {
    "q": "为什么无法授权文件夹，或相册没有显示？",
    "a": "请使用支持目录授权的电脑端 Chromium 浏览器，选择实际存放照片的文件夹；授权失效时重新选择。普通授权失败时，可尝试“兼容打开（只读）”浏览、解析、查看已有收藏和备注及导出照片，不能修改原目录；刷新或查看新照片时需重新选择文件夹。不要选择磁盘根目录。"
  },
  {
    "q": "手机上可以使用哪些功能？",
    "a": "手机主页可查看角色资料，进入搭配码、家园方案、相机参数和暖暖档案，并查看数据迁移指引。解析照片或代码、制作头像和抽卡吉时，也可从顶部“工具”菜单打开。相册目录管理、游戏搭配自动接收和专项清理需要支持目录授权的电脑浏览器。"
  },
  {
    "q": "如何把电脑数据迁移到手机？",
    "a": "在电脑端“更多”中选择“导出全部数据”，将原样导出的 ZIP 传到手机，再在手机网站“更多”中选择“导入全部数据”。请勿自行解压重打包或选用单模块备份；选错类型时按提示切换入口。导入按各模块规则合并，请核对结果。"
  },
  {
    "q": "提示数据库版本不匹配怎么办？",
    "a": "请使用最新页面并刷新后重试，不要直接清除网站数据，以免丢失本地搭配码、家园方案和相机参数。若仍有问题，请保留原数据并反馈。"
  },
  {
    "q": "云同步会自动同步所有数据吗？",
    "a": "不会。共鸣记录与个人衣橱共用账号和同步窗口，可单独或一起上传、下载，也可删除所选云端存档。上传覆盖对应云端存档，下载替换对应本机存档，不合并记录；操作前请核对预览。登录和本地修改不会自动同步。"
  },
  {
    "q": "为什么衣橱部件显示“未知”？",
    "a": "尚未导入衣橱数据时，收集状态显示为“未知”；导入后，部分来源的部件仍可能缺少拥有记录。“已拥有”和“未拥有”也可能有误，请以游戏内衣橱为准。"
  },
  {
    "q": "删除的照片能恢复吗？",
    "a": "相册普通删除会移入最近删除，可从中恢复。最近删除中的永久删除、清空全部和专项清理会直接修改电脑文件，无法通过最近删除恢复。"
  },
  {
    "q": "自动备份、ZIP 备份和数据同步有什么区别？",
    "a": "目录自动备份从电脑端“数据备份”开启，支持搭配码、家园方案和相机参数。网页运行且目录授权有效时更新，保留最新状态，删除也会同步，不保留历史版本。全部数据 ZIP 还包含共鸣与衣橱，适合手动备份和迁移。数据同步仅用于共鸣与衣橱，需登录后手动操作。三者都不包含游戏相册原图。"
  },
  {
    "q": "换到新网址后，原来的数据怎么办？",
    "a": "浏览器按网址分别保存数据。在旧网址“更多”中导出全部数据，再到 nikkicube.pages.dev 导入原样 ZIP；共鸣与衣橱也可手动云同步。确认迁移完成前请保留旧站数据，相册原图另行保存。"
  }
],
      report: '反馈问题-小红书',
      footerLine: '为每一张心动留个位置。', disclaimer: '独立社区项目 · 与《无限暖暖》官方无隶属或背书关系',
      themeLight: '浅色主题', themeDark: '深色主题', languageLabel: '切换语言',
      menuOpen: '打开导航菜单', menuClose: '关闭导航菜单',
      appUnavailableNote: '若网站暂时无法访问，可能是网络原因，请尝试刷新页面、切换 Wi-Fi 或移动数据，也可稍后再试。'
    }
  : {
      nav: ['Home', 'About', 'Features', 'Guide', 'Gallery', 'FAQ'],
      title: 'Keep every lovely\nmoment close.',
      heroBody: "NikkiCube (Nikki³) is a practical toolkit for Infinity Nikki players. Organize game photos, save outfits, home ideas and camera presets, track resonance, explore your wardrobe collection and browse the makeup catalog while keeping precious moments on your device.",
      useNow: 'Open the app', viewFeatures: 'Explore the features', heroNote: "Free to use · Local features need no sign-up · No download",
      artHero: 'Infinity Nikki hero artwork', artRatioWide: 'Carousel · light 1-10 / dark 11-20 · 16:9 landscape · 2400px+ wide',
      meaningTitle: 'Why NikkiCube?',
      meaningBody: 'A cube represents the third power. NikkiCube (Nikki³) brings album management, game codes and the Nikki Archive together, giving every lovely moment a place of its own.',
      meaningFaces: ['Albums', 'Game codes', 'Nikki Archive'],
      meaningDetails: ['Photo browsing · Image parsing', 'Outfits · Home · Camera presets', 'Resonance · Wardrobe · Catalogs · Animations'],
      meaningMore: 'And more',
      meaningTools: ['Avatar simulator', 'Lucky pull times', 'Targeted cleanup'],
      benefitsTitle: 'Easy to use, yours to keep.',
      benefits: [
        { title: 'Photos stay local', body: 'Browse and parse photos locally, without uploading originals.' },
        { title: 'Easy access across devices', body: 'Save inspiration and browse your archive on phones and tablets, too.' },
        { title: 'Your collection, your control', body: 'Back up and transfer data. Manually sync resonance and wardrobe to the cloud.' }
      ],
      previewTitle: 'From album memories to handy little tools.',
      previewBody: "Organize photos, save outfit and home ideas, explore resonance, wardrobe, makeup and evolution animations, and create a framed Nikki avatar.",
      galleryTitle: 'A little space for Nikki in your frame.',
      galleryBody: "Enjoy Nikki's beautiful photos, and let this site feel like a little travel album.",
      tutorialTitle: 'Set up automatic outfit-code updates in a few steps.',
      tutorialBody: 'Authorize the game folder, then return to the website after generating each outfit code. Only the latest code can be read; past codes cannot be recovered in bulk.',
      tutorialSteps: [
        { no: '01', title: 'Authorize the game folder', body: 'On desktop, choose Authorize X6Game and select the game’s X6Game folder. Continue if already authorized.' },
        { no: '02', title: 'Select the outfit in game', body: 'Tap Share, choose the selection button at the bottom right of the outfit screenshot, adjust the frame, and confirm.' },
        { no: '03', title: 'Generate the code and return', body: 'Tap Generate Outfit Code, then return to the website. It checks the code and the outfit image’s modified time.' }
      ],
      tutorialNote: 'An outfit is imported only when the code is new and the game image has a newer modified time. Existing codes, unchanged images, and missing images are skipped with a status message.',
      tutorialImageAlt: 'Three in-game screenshots showing how to select an outfit image before generating its outfit code.',
      tutorialImageCaption: 'In-game selection and outfit-code steps',
      tutorialImageOpen: 'Open the full tutorial image',
      tutorialAppLink: 'Open NikkiCube toolkit',
      artPortrait: 'Infinity Nikki in-game photo', artRatioPortrait: 'Suggested 16:10 landscape original',
      galleryLabel: 'Infinity Nikki photo carousel', gallerySlide: (index: number) => `Image ${index} of ${gallerySlideCount}`,
      galleryControlsLabel: 'Gallery controls', galleryPrevious: 'Previous photo', galleryNext: 'Next photo',
      galleryPause: 'Pause autoplay', galleryPlay: 'Resume autoplay', galleryMotionOff: 'Autoplay is off because reduced motion is enabled',
      startTitle: 'Find the right way to get started.',
      startBody: "Album management requires desktop folder access; outfit codes, home schemes, camera presets and Nikki Archive work directly on desktop and mobile. Use portrait on phones and tablets, and landscape on computers.",
      startSteps: [
  {
    "no": "01",
    "title": "Save inspiration",
    "body": "Open outfits, home schemes or camera presets and add a favorite. An outfit can be saved with an image, a code or both."
  },
  {
    "no": "02",
    "title": "Build your Nikki Archive",
    "body": "Follow the in-app guide to import resonance and wardrobe data. Wardrobe, makeup and evolution animations can be browsed without an import."
  },
  {
    "no": "03",
    "title": "Connect a desktop album",
    "body": "Authorize X6Game to find the high-quality game album, or open a separate photo folder. Automatic outfit imports and targeted cleanup reuse game-folder access."
  },
  {
    "no": "04",
    "title": "Keep a copy of your data",
    "body": "Use the all-data ZIP under More to migrate your collection, or enable folder backup in Data backup on desktop. Resonance and wardrobe also offer manual cloud sync."
  }
],
      questionsTitle: 'Common questions', questionsIntro: 'A few things to know before you begin.',
      questions: [
  {
    "q": "Will my local data always be kept?",
    "a": "Data is stored in the current browser. Clearing site data, cleanup tools or uninstalling the browser may erase it. Changing browsers or devices does not transfer it automatically. Export backups regularly or enable desktop auto backup; resonance and wardrobe can be synced manually. Installing the app does not replace a backup."
  },
  {
    "q": "Are my photos uploaded?",
    "a": "Photo browsing and camera parameter parsing run locally. Originals selected for temporary parsing are not uploaded or added to an album. Manual cloud sync uploads only the selected resonance or wardrobe saves."
  },
  {
    "q": "Why is folder access denied or my album missing?",
    "a": "Use a desktop Chromium browser supporting folder access and select the folder containing your photos. Reauthorize if access expires. If normal authorization fails, try Compatibility open (read-only) to browse, decode, view existing favorites and notes, and export photos, without modifying the original folder. Select the folder again after reloading or to see new photos. Do not select a drive root."
  },
  {
    "q": "Which features work on a phone?",
    "a": "The mobile home page shows your character profile, shortcuts to outfits, home schemes, camera presets and Nikki Archive, plus data transfer guidance. Photo/code parsers, avatar creation and lucky times are also available in the top Tools menu. Folder-based albums, automatic game outfit imports and targeted cleanup require a desktop browser with folder access."
  },
  {
    "q": "How do I move desktop data to my phone?",
    "a": "Choose Export all data under More on desktop, transfer the unchanged ZIP to your phone, and select Import all data under More. Do not repack it or substitute a module backup; follow the guidance if the type is wrong. Data is merged according to module rules; review the result."
  },
  {
    "q": "What if the database version does not match?",
    "a": "Open the latest version of the site and refresh before retrying. Do not clear site data, as this may erase local outfit codes, home schemes and camera presets. If the problem continues, keep the original data and report it."
  },
  {
    "q": "Does cloud sync automatically sync everything?",
    "a": "No. Resonance and wardrobe share an account and sync window. Upload, download or delete selected cloud saves separately or together. Upload replaces the corresponding cloud saves; download replaces local saves without merging. Review the preview before confirming. Signing in and local edits do not sync automatically."
  },
  {
    "q": "Why do some wardrobe pieces show Unknown?",
    "a": "Collection status is Unknown before importing wardrobe data. After importing, ownership records may still be missing for some sources. Owned and Not owned may also be inaccurate; check your in-game wardrobe."
  },
  {
    "q": "Can I restore deleted photos?",
    "a": "Regular album deletion moves photos to Recently Deleted for restoration. Permanent deletion, clearing Recently Deleted and targeted cleanup modify local files and cannot be restored through Recently Deleted."
  },
  {
    "q": "How do auto backup, ZIP backup and cloud sync differ?",
    "a": "Enable folder backup in Data backup on desktop for outfits, home schemes and camera presets. It updates while the app is running with valid access, keeping the latest state including deletions, without version history. All-data ZIP also includes resonance and wardrobe for manual backup and migration. Cloud sync covers only resonance and wardrobe and requires sign-in and manual action. None includes original album photos."
  },
  {
    "q": "How do I move my data to the new URL?",
    "a": "Browsers store data separately for each site address. Export all data under More on the old site, then import the unchanged ZIP at nikkicube.pages.dev. Resonance and wardrobe also support manual cloud sync. Keep the old site data until migration is confirmed, and save original photos separately."
  }
],
      report: 'Feedback on Xiaohongshu',
      footerLine: 'A little place for every lovely moment.', disclaimer: 'Independent community project · Not affiliated with or endorsed by Infinity Nikki',
      themeLight: 'Light theme', themeDark: 'Dark theme', languageLabel: 'Switch language',
      menuOpen: 'Open navigation menu', menuClose: 'Close navigation menu',
      appUnavailableNote: 'If the website is temporarily unavailable, it may be a network issue. Try refreshing, switching between Wi-Fi and mobile data, or trying again later.'
    })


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
}

function setLanguage(value: Language): void {
  language.value = value
  document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en'
  // 标签页标题中英文统一，不再随语言切换
  document.title = '暖立方官网 · 无限暖暖工具集｜相册管理、参数码与共鸣衣橱'
  document.querySelector('meta[name="description"]')?.setAttribute('content', value === 'zh'
    ? '暖立方（Nikki³）是无限暖暖玩家工具集，提供无限暖暖相册管理、搭配码解析、家园方案管理、相机参数、共鸣记录、个人衣橱、妆容图鉴与满进动画。查看功能介绍、使用指南并进入在线工具。'
    : 'NikkiCube (Nikki³) is an Infinity Nikki toolkit for photo albums, outfit codes, home plans, camera presets, resonance records, wardrobe tracking, makeup and evolution animations. Explore features, guides and the online app.')
  try { localStorage.setItem('nikki-website-language', value) } catch { /* Language still applies for this session. */ }
  mobileMenuOpen.value = false
}

function closeMenu(): void {
  mobileMenuOpen.value = false
}

function galleryOffset(slot: number): number {
  return (slot - 1 - activeGalleryIndex.value + gallerySlideCount) % gallerySlideCount
}

function setHeroSlide(index: number): void {
  const count = heroSlideCount.value
  if (!count) return
  activeHeroSlide.value = (index % count + count) % count
}

function showNextHeroSlide(): void {
  setHeroSlide(activeHeroSlide.value + 1)
}

function probeAvailable(slots: string[], onHit: (slot: number) => void, onDone: () => void, priorityFor: (slot: number) => 'high' | 'low' = () => 'low'): void {
  const available = slots.map((src, index) => ({ src, slot: index + 1 })).filter(item => hasImage(item.src))
  let cursor = 0, active = 0, remaining = available.length
  if (!remaining) { onDone(); return }
  const pump = () => {
    if (imageLoadingStopped) return
    while (active < 2 && cursor < available.length) {
      const { src, slot } = available[cursor++]!, image = new Image()
      active++
      image.setAttribute('fetchpriority', priorityFor(slot))
      const settle = (success: boolean) => {
        image.onload = image.onerror = null
        active--; remaining--
        if (imageLoadingStopped) return
        if (success) onHit(slot)
        if (!remaining) onDone(); else pump()
      }
      image.onload = () => settle(true)
      image.onerror = () => settle(false)
      setImageRequest(image, src, '(max-width: 900px) 100vw, 75vw')
    }
  }
  pump()
}

/**
 * 探测首屏某一主题组（浅色 1~10 / 深色 11~20）。
 *
 * 优先级策略：前 2 张给 high —— 第 1 张是首屏的 LCP，第 2 张会在下一轮使用；
 * 其余图片给 low，只做预热，不去和 JS/CSS/字体抢带宽。
 */
function probeHeroSlides(group: Theme): void {
  const slots = group === 'dark' ? heroSlidesDark : heroSlidesLight
  const base = heroSlotBase(group)
  const firstSlot = slots.findIndex(hasImage) + 1
  const markProbed = (): void => { heroProbed.value = { ...heroProbed.value, [group]: true } }

  probeAvailable(
    slots,
    (slot) => {
      heroAvailable.value = { ...heroAvailable.value, [base + slot - 1]: true }
      // 清单中第一张图一到就解锁渲染，不再等整组探测跑完 ——
      // 否则 heroVisibleSlides 会一直返回空数组，首屏要空等整组全部下载完才显示第一张。
      // 仍以「清单中第一张图」而不是「任何一张」为解锁条件：并发下图片可能乱序到达，
      // 若第 5 张先到就拿它当首图、随后第 1 张到了再换一次，会出现可见闪动。
      if (slot === firstSlot) markProbed()
    },
    markProbed,
    (slot) => (slot <= 2 || slot === firstSlot ? 'high' : 'low')
  )
}

const galleryRequested = new Set<number>()
const galleryPending: number[] = []
let galleryActiveRequests = 0
function pumpGallery(): void {
  if (imageLoadingStopped) return
  while (galleryActiveRequests < 2 && galleryPending.length) {
    const slot = galleryPending.shift()!, image = new Image()
    galleryActiveRequests++
    image.setAttribute('fetchpriority', 'low')
    const settle = (success: boolean) => {
      image.onload = image.onerror = null
      galleryActiveRequests--
      if (imageLoadingStopped) return
      if (success) galleryAvailable.value = { ...galleryAvailable.value, [slot]: true }
      pumpGallery()
    }
    image.onload = () => settle(true)
    image.onerror = () => settle(false)
    setImageRequest(image, galleryPhotoSlots[slot - 1]!, '(max-width: 900px) 90vw, 50vw')
  }
}
function probeGallerySlides(): void {
  if (!galleryStarted.value) return
  const wanted = Array.from({ length: Math.min(5, gallerySlideCount) }, (_, offset) => (activeGalleryIndex.value + offset) % gallerySlideCount + 1)
  for (const slot of wanted) {
    if (galleryRequested.has(slot) || !hasImage(galleryPhotoSlots[slot - 1]!)) continue
    galleryRequested.add(slot); galleryPending.push(slot)
  }
  galleryPending.sort((a,b) => (a-1-activeGalleryIndex.value+gallerySlideCount)%gallerySlideCount - (b-1-activeGalleryIndex.value+gallerySlideCount)%gallerySlideCount)
  pumpGallery()
}
watch(activeGalleryIndex, probeGallerySlides)
function startGalleryLoading(): void { galleryStarted.value = true; probeGallerySlides() }

// Transition 保留离场图片，直到新图淡入完成；稳定时只保留当前一张。
const heroCurrentSlide = computed(() => heroVisibleSlides.value[activeHeroSlide.value % heroSlideCount.value])

// 主题切换时照片组整体变化：索引归零，并确保该主题那一组已完成探测。
watch(theme, (next) => {
  activeHeroSlide.value = 0
  if (!heroProbed.value[next]) probeHeroSlides(next)
})

let heroAdvanceDue = false

function advanceHeroIfReady(): void {
  if (!heroAdvanceDue || !heroCanAutoplay.value || heroSlideCount.value < 2
    || heroDisplayedSrc.value !== heroCurrentSlide.value) return
  heroAdvanceDue = false
  showNextHeroSlide()
}

/** 从当前图实际显示时计时；到期后缺少下一张时，保留到期状态等待加载通知。 */
function restartHeroTimer(): void {
  if (heroTimer !== undefined) {
    window.clearTimeout(heroTimer)
    heroTimer = undefined
  }
  heroAdvanceDue = false
  if (!heroCanAutoplay.value || heroDisplayedSrc.value !== heroCurrentSlide.value) return
  heroTimer = window.setTimeout(() => {
    heroTimer = undefined
    heroAdvanceDue = true
    advanceHeroIfReady()
  }, HERO_SLIDE_INTERVAL)
}

function handleHeroImageLoaded(event: Event): void {
  const src = (event.target as HTMLImageElement).getAttribute('src')
  if (src === heroCurrentSlide.value) heroDisplayedSrc.value = src
}

watch([heroCanAutoplay, heroCurrentSlide, heroDisplayedSrc], restartHeroTimer)
watch(heroSlideCount, advanceHeroIfReady)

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

function setGallerySlide(index: number): void {
  activeGalleryIndex.value = (index + gallerySlideCount) % gallerySlideCount
}

/**
 * 用户手动切图（点箭头 / 点小圆点 / 按左右方向键）。
 * 纯粹只是「换一张」，不改变播放状态，之后从新位置接着播。
 * 顺带把定时器重置一次，避免刚点完立刻又被切走。
 */
function setGallerySlideByUser(index: number): void {
  setGallerySlide(index)
  restartGalleryTimer()
}

function showNextGallerySlide(): void {
  setGallerySlide(activeGalleryIndex.value + 1)
}

function showNextGallerySlideByUser(): void {
  setGallerySlideByUser(activeGalleryIndex.value + 1)
}

function showPreviousGallerySlideByUser(): void {
  setGallerySlideByUser(activeGalleryIndex.value - 1)
}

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
}

function handleVisibilityChange(): void {
  pageVisible.value = document.visibilityState === 'visible'
}

/**
 * 按当前播放条件重建定时器。手动切图后调它，
 * 让 2 秒的倒计时从用户操作那一刻重新开始，而不是接着上一次的残余时间。
 */
function restartGalleryTimer(): void {
  if (galleryTimer !== undefined) {
    window.clearInterval(galleryTimer)
    galleryTimer = undefined
  }
  if (galleryCanAutoplay.value) {
    galleryTimer = window.setInterval(showNextGallerySlide, GALLERY_SLIDE_INTERVAL)
  }
}

watch(galleryCanAutoplay, () => { restartGalleryTimer() })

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
  if (event.key === 'Escape') mobileMenuOpen.value = false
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

function resetBrandCube(): void {
  const target = brandCube.value
  target?.classList.remove('is-tracking')
  target?.style.removeProperty('--cube-rx')
  target?.style.removeProperty('--cube-ry')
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
  try {
    savedTheme = localStorage.getItem('nikki-website-theme')
    savedLanguage = localStorage.getItem('nikki-website-language')
  } catch { /* Defaults remain available when storage is disabled. */ }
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
  // 当前主题这一组先探测，另一组等切到该主题时再探测，避免无谓请求。
  probeHeroSlides(theme.value)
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
let artGalleryObserver: ResizeObserver | undefined

onMounted(() => {
  // 构建时没有浏览器尺寸 API，挂载后才建立观察器。
  artGalleryObserver = new ResizeObserver(() => { syncArtGalleryWidth() })
  if (artGalleryEl) artGalleryObserver.observe(artGalleryEl)
  else nextTick(() => { if (artGalleryEl) artGalleryObserver?.observe(artGalleryEl) })
})

onBeforeUnmount(() => {
  resetHeroTilt()
  tiltPreference?.removeEventListener('change', resetHeroTilt)
  window.removeEventListener('blur', resetHeroTilt)
  window.removeEventListener('blur', resetBrandCube)
  resetBrandCube()
  window.removeEventListener('keydown', handleKeydown)
  if (galleryTimer !== undefined) window.clearInterval(galleryTimer)
  if (heroTimer !== undefined) window.clearTimeout(heroTimer)
  motionPreferenceQuery?.removeEventListener('change', handleMotionPreferenceChange)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  window.removeEventListener('scroll', requestSectionUpdate)
  window.removeEventListener('resize', requestSectionUpdate)
  window.removeEventListener('hashchange', requestSectionUpdate)
  if (sectionUpdateFrame !== undefined) window.cancelAnimationFrame(sectionUpdateFrame)
  imageLoadingStopped = true
  galleryPending.length = 0
  galleryLoadObserver?.disconnect()
  galleryVisibilityObserver?.disconnect()
  heroObserver?.disconnect()
  artGalleryObserver?.disconnect()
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
        <button class="icon-button theme-toggle" :aria-label="theme === 'light' ? copy.themeDark : copy.themeLight" :title="theme === 'light' ? copy.themeDark : copy.themeLight" @click="toggleTheme">
          <Moon v-if="theme === 'light'" :size="18" />
          <Sun v-else :size="18" />
        </button>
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
        <div ref="brandCube" class="brand-cube" aria-hidden="true" @pointerenter="moveBrandCube" @pointermove="moveBrandCube" @pointerleave="resetBrandCube" @pointercancel="resetBrandCube">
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
          <FeatureShowcase :language="language" :reduced-motion="prefersReducedMotion" :app-url="links.app" :preload-ready="heroProbed[theme]" />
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
      <div class="footer-bottom"><span>© {{ new Date().getFullYear() }} NikkiCube</span><span>{{ copy.disclaimer }}</span><div class="footer-links"><a :href="links.github" target="_blank" rel="noreferrer">GitHub <ExternalLink :size="13" /></a><a :href="links.gitee" target="_blank" rel="noreferrer">Gitee <ExternalLink :size="13" /></a><a :href="links.app" target="_blank" rel="noreferrer">{{ language === 'zh' ? '访问' : 'Visit app' }} <ExternalLink :size="13" /></a><a :href="language === 'zh' ? links.githubReadme : links.giteeReadme" target="_blank" rel="noreferrer"><BookOpen :size="13" /> README</a></div></div>
    </footer>

  </div>
  <PageScrollbar :label="language === 'zh' ? '页面滚动' : 'Page scroll'" />
  </MotionConfig>
</template>
