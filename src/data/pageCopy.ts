import type { Language } from './showcase'

export function getPageCopy(language: Language, gallerySlideCount: number) {
  return language === 'zh'
  ? {
      nav: ['首页', '关于暖立方', '功能预览', '使用指南', '暖暖画廊', '常见问题'],
      title: '把每一段心动，\n好好珍藏。',
      heroBody: "暖立方（Nikki³）是为无限暖暖玩家打造的实用工具集。整理游戏照片，珍藏搭配、家园灵感与相机参数，记录共鸣，查看个人衣橱收集进度与妆容图鉴，让珍贵瞬间留在自己的设备里。",
      useNow: '打开网站',
      viewFeatures: '看看它能做什么',
      heroNote: "免费使用 · 本地功能无需注册 · 浏览器直接使用",
      artHero: '首屏暖暖氛围美照',
      artRatioWide: '轮播 · 浅色 1-10 / 深色 11-20 · 16:9 横向原图 · 宽度 2400px+',
      meaningTitle: '为什么叫暖立方？',
      meaningBody: '立方，意味着三次方。暖立方（Nikki³）将相册管理、游戏码管理与暖暖档案汇聚在一起，为每一段暖暖时光留一个位置。',
      meaningFaces: ['相册管理', '游戏码管理', '暖暖档案'],
      meaningDetails: ['相册浏览 · 图片解析', '搭配 · 家园 · 相机参数', '共鸣 · 衣橱 · 图鉴 · 动画'],
      meaningMore: '不止于此',
      meaningTools: ['兑换码', '头像模拟器', '抽卡吉时', '专项清理'],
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
      startBody: "相册管理请使用电脑。搭配码、家园方案、相机参数与暖暖档案在电脑和手机上都能使用。手机和平板请竖屏使用，电脑建议横屏浏览。",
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
    "q": "如何下次直接打开常用模块？",
    "a": "进入搭配码、家园方案、相机参数或暖暖档案的对应页面后，收藏浏览器地址栏中的网址，下次即可直接打开该模块。刷新会保留当前页面，也支持浏览器前进和后退。"
  },
  {
    "q": "本地数据会一直保留吗？",
    "a": "数据保存在当前浏览器。清除本站数据、使用清理工具或卸载浏览器可能导致数据丢失；换浏览器或设备时不会自动带过去。建议定期导出备份，电脑端可开启自动备份；共鸣记录与衣橱可手动云同步。安装应用也不能替代备份。"
  },
  {
    "q": "照片会上传到服务器吗？",
    "a": "浏览照片、解析相机参数都在本机完成，无需上传原图。临时选择的照片不会自动加入相册。手动同步只上传所选的共鸣或衣橱存档。"
  },
  {
    "q": "为什么无法授权文件夹，或相册没有显示？",
    "a": "请使用支持目录授权的电脑端 Chromium 浏览器，选择实际存放照片的文件夹；授权失效时重新选择。普通授权失败时，可尝试“兼容打开（只读）”浏览、解析、查看已有收藏和备注及导出照片，不能修改原目录；刷新或查看新照片时需重新选择文件夹。不要选择磁盘根目录。"
  },
  {
    "q": "手机上可以使用哪些功能？",
    "a": "手机主页可查看角色资料，进入搭配码、家园方案、相机参数和暖暖档案，并查看数据迁移指引。解析照片或代码、查看兑换码、制作头像和抽卡吉时，也可从顶部“工具”菜单打开。相册管理、自动接收搭配码和专项清理仅限电脑端。"
  },
  {
    "q": "如何把电脑数据迁移到手机？",
    "a": "在电脑端“更多”中选择“导出全部数据”，将原样导出的 ZIP 传到手机，再在手机网站“更多”中选择“导入全部数据”。请勿自行解压重打包或选用单模块备份；选错类型时按提示切换入口。导入按各模块规则合并，请核对结果。"
  },
  {
    "q": "看到「网站有更新」怎么办？",
    "a": "先保存正在编辑的内容，再刷新页面即可使用新版本。无需清除网站数据。"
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
      footerFriends: '友情链接',
      themeLight: '浅色主题', themeDark: '深色主题', languageLabel: '切换语言',
      themeHintTitle: '点亮另一面的暖暖',
      themeHintBody: '切换深浅模式，看看另一套背景图',
      themeHintClose: '关闭主题提示',
      menuOpen: '打开导航菜单', menuClose: '关闭导航菜单',
      appUnavailableNote: '若网站暂时无法访问，可能是网络原因，请尝试刷新页面、切换 Wi-Fi 或移动数据，也可稍后再试。'
    }
  : {
      nav: ['Home', 'About', 'Features', 'Guide', 'Gallery', 'FAQ'],
      title: 'Keep every lovely\nmoment close.',
      heroBody: "NikkiCube (Nikki³) is a practical toolkit for Infinity Nikki players. Organize game photos, save outfits, home ideas and camera presets, track resonance, explore your wardrobe collection and browse the makeup catalog while keeping precious moments on your device.",
      useNow: 'Open the app', viewFeatures: 'Explore the features', heroNote: "Free to use · Local features need no sign-up · Use in your browser",
      artHero: 'Infinity Nikki hero artwork', artRatioWide: 'Carousel · light 1-10 / dark 11-20 · 16:9 landscape · 2400px+ wide',
      meaningTitle: 'Why NikkiCube?',
      meaningBody: 'A cube represents the third power. NikkiCube (Nikki³) brings album management, game codes and the Nikki Archive together, giving every lovely moment a place of its own.',
      meaningFaces: ['Albums', 'Game codes', 'Nikki Archive'],
      meaningDetails: ['Photo browsing · Image parsing', 'Outfits · Home · Camera presets', 'Resonance · Wardrobe · Catalogs · Animations'],
      meaningMore: 'And more',
      meaningTools: ['Redeem codes', 'Avatar simulator', 'Lucky pull times', 'Targeted cleanup'],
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
      startBody: "Use a computer for album management. Outfit codes, home schemes, camera presets and Nikki Archive work on desktop and mobile. Use portrait on phones and tablets and landscape on computers.",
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
    "q": "How can I open a favorite module directly?",
    "a": "Open the desired outfits, home schemes, camera presets or Nikki Archive page and bookmark its address. The bookmark opens that module directly. Refresh keeps the current page, and browser Back and Forward work too."
  },
  {
    "q": "Will my local data always be kept?",
    "a": "Data is stored in the current browser. Clearing site data, cleanup tools or uninstalling the browser may erase it. Changing browsers or devices does not transfer it automatically. Export backups regularly or enable desktop auto backup; resonance and wardrobe can be synced manually. Installing the app does not replace a backup."
  },
  {
    "q": "Are my photos uploaded?",
    "a": "Photo browsing and camera analysis run on your device. Originals stay local, and temporary selections are not added to your album. Manual sync uploads only the selected resonance or wardrobe saves."
  },
  {
    "q": "Why is folder access denied or my album missing?",
    "a": "Use a desktop Chromium browser supporting folder access and select the folder containing your photos. Reauthorize if access expires. If normal authorization fails, try Compatibility open (read-only) to browse, decode, view existing favorites and notes, and export photos, without modifying the original folder. Select the folder again after reloading or to see new photos. Do not select a drive root."
  },
  {
    "q": "Which features work on a phone?",
    "a": "The mobile home page shows your character profile, shortcuts to outfits, home schemes, camera presets and Nikki Archive, plus data transfer guidance. Photo/code parsers, redeem codes, avatar creation and lucky times are also available in the top Tools menu. Album management, automatic outfit code imports and targeted cleanup are desktop only."
  },
  {
    "q": "How do I move desktop data to my phone?",
    "a": "Choose Export all data under More on desktop, transfer the unchanged ZIP to your phone, and select Import all data under More. Do not repack it or substitute a module backup; follow the guidance if the type is wrong. Data is merged according to module rules; review the result."
  },
  {
    "q": "What should I do when an update is available?",
    "a": "Save your edits, then refresh the page to load the new version. You do not need to clear site data."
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
      footerFriends: 'Friends of the site',
      themeLight: 'Light theme', themeDark: 'Dark theme', languageLabel: 'Switch language',
      themeHintTitle: 'See another side of Nikki',
      themeHintBody: 'Switch themes to see a different set of backgrounds.',
      themeHintClose: 'Dismiss theme tip',
      menuOpen: 'Open navigation menu', menuClose: 'Close navigation menu',
      appUnavailableNote: 'If the website is temporarily unavailable, it may be a network issue. Try refreshing, switching between Wi-Fi and mobile data, or trying again later.'
    }
}
