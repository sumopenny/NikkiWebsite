# NikkiWebsite

暖立方（Nikki³）无限暖暖工具集的独立项目官网。使用 Vue 3、TypeScript 和 Vite 构建，可单独开发、构建并部署到 Cloudflare Pages；点赞通过官网自己的 Pages Function 访问与工具集共用的 D1 数据库。

## 本地预览

双击项目根目录的 `Start-Website.bat`。启动器先检查 `.node-version` 指定的 Node.js 22.14.0 与 npm；缺失或版本不匹配时，从 Node.js 官网下载并校验 SHA-256，安装到项目内 `.tools/`，不修改全局环境。然后检查依赖文件指纹、缺失包与版本差异，需要时执行 `npm ci --include=dev` 并复核；检查失败则停止启动。默认使用 `http://127.0.0.1:5180`，端口被占用时自动选择 5181–5190，服务启动成功后才打开浏览器。首次准备环境需要联网；之后检查通过即可直接启动。可运行 `Start-Website.bat --check` 只准备环境、不启动服务。

已安装 Node.js 22.14.0 时，也可以在终端运行：

```powershell
npm install
npm run dev
```

开发完成或准备部署前，运行：

```powershell
npm run build
npm run preview
```

## Cloudflare Pages

创建一个独立的 Cloudflare Pages 项目并连接本官网仓库，使用以下设置：

- Framework preset: Vue
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Environment: Node.js 22.14.0（与 .node-version 一致）

本项目的 `wrangler.toml` 声明了 Pages 输出目录。页面为静态单页，点赞由 Pages Function 提供，DB 绑定工具集现有的 wxnn-likes 数据库，无需 API 代理或额外密钥。部署后可在 Cloudflare Pages 项目中绑定独立域名。

## 搜索收录

官网主网址为 `https://nikki3.pages.dev/`，在线工具仍为 `https://nikkicube.pages.dev/`。首页标题与介绍使用“暖立方（Nikki³）”“无限暖暖相册管理”“无限暖暖共鸣记录”等真实品牌与功能名称。

`npm run build` 在类型检查、行为测试和前端打包后，使用同一套 Vue 组件预渲染中文首页；发布目录仍为 `dist`，无需服务器或新增依赖。原始 HTML 包含介绍、默认功能预览、使用指南与常见问题，浏览器接管后保留语言、主题、分类切换和截图预览。正文初始可见，入场保留位移、取消从全透明开始；轮播和其他交互动效保留。已保存的语言偏好在接管后恢复。预渲染失败会终止构建，临时模块位于忽略的 `.verify/prerender/`，不会发布。

首页声明自身 canonical；`public/robots.txt` 引用仅列首页的 `public/sitemap.xml`。更换官网域名时同步更新 `index.html` 和这两个文件。无需主动提交也允许抓取，但收录和排名不作保证；公开项目中的官网链接有助于发现页面。部署后确认首页源代码含介绍、`/robots.txt` 与 `/sitemap.xml` 返回正确内容，并检查国内访问情况。此项目不会修改工具站的 canonical。

## 素材

- 源图片统一放在项目根目录的 `images/`，不会复制进部署目录。首屏图片放在 `images/hero/`，浅色使用 `1.webp`～`10.webp`，深色使用 `11.webp`～`20.webp`；画廊图片放在 `images/gallerys/`，使用 `gallery-1.webp`～`gallery-10.webp`。
- 功能预览按首页与角色、相册管理、搭配码、家园方案、相机参数、暖暖档案、备份与工具七类组织，补充角色资料、满进动画、动态头像框和新版搭配总结。数据与截图路径在 `src/data/showcase.ts`，截图放在 `images/screenshots/`。已接入桌面首页、角色资料、满进动画及相册打开入口的新截图，并更新八张现有截图；手机主页与兑换码提醒已接入实机截图，其余无截图功能沿用文字示意。
- 教程图为 `images/auto-update-outfit-code.webp`，保留原始纵向比例，支持打开完整图片。
- 品牌图标位于 `public/images/brand-mark.png`，浏览器图标位于 `public/favicon.ico` 与 `public/favicon.svg`。
- 原始 JPEG/JPG 可选归档在 `images/originals/`。安装 Python 与 Pillow 后，可使用 `python scripts/convert_webp.py` 转成源 WebP；归档文件不发布。
- 命名与替换步骤详见 [图片素材说明](images/README.md)。更换图片格式需要同时调整路径、构建脚本和预加载配置，不能只修改文件后缀。

## 页面内容

官网按整理照片与灵感、浏览收集档案、备份与日常工具组织介绍。使用指南涵盖直接收藏、导入档案、连接电脑相册及数据备份；常见问题补充常用模块网址收藏指引，并区分目录备份、全部数据 ZIP 和手动云同步，并说明从旧网址迁移到新网址。详细操作请阅读主项目的[中文 README](https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README.md)或[英文 README](https://github.com/sumopenny/Infinity-Nikki-Toolkit/blob/main/README_EN.md)。

## 动效与无障碍

- 滚动显现、首屏文字进入、截图倾斜和画廊堆叠转场由 motion-v 驱动。首屏照片使用 Vue Transition 与 CSS：旧图保留在下层，直到新图淡入完成，稳定时仅保留当前图片。
- 首屏从当前图片加载显示起计时 2 秒（`HERO_SLIDE_INTERVAL = 2000`）；到期时后续图片未就绪则继续显示当前图，后续图片就绪后立即切换，不额外等待一轮。只有一张首屏图时静态显示。画廊每 2 秒切换（`GALLERY_SLIDE_INTERVAL = 2000`）。
- 首屏在移出视口、页面隐藏或系统减少动态效果时暂停；画廊图片提前加载，但图片区域进入视口后才开始每 2 秒切换；滚出视口、页面隐藏、系统减少动态效果或点击暂停按钮时暂停，再次进入视口时从当前图片重新计时。悬停、键盘聚焦与手动切图不暂停自动播放。
- 页面提供跳过导航、可见键盘焦点和截图弹窗关闭后的焦点返回；减少动态效果时关闭视差与指针倾斜。
- 动效参考 [Motion for Vue](https://motion.dev/docs/vue)、[Vue Bits](https://vue-bits.dev/) 和 [AutoAnimate](https://auto-animate.formkit.com/)，运行时只使用 motion-v。

## 页面入口

- 在线应用：[暖立方工具集](https://nikkicube.pages.dev/)，[备用站点](https://infinity-nikki-album-manager.vercel.app/)
- 源码与发布：[GitHub](https://github.com/sumopenny/Infinity-Nikki-Toolkit)，[Gitee](https://gitee.com/sumopenny/Infinity-Nikki-Toolkit)

项目是独立社区工具，与《无限暖暖》官方及其发行方没有隶属、授权或背书关系。


## 图片加载与更新

1. 替换 `images/` 中的源 WebP，运行 `npm run dev` 或 `npm run build`。开发服务器运行期间替换图片后，也需要重新启动以生成清单。
2. `scripts/prepare-images.mjs` 生成原尺寸及最多 960px 宽的图片，输出到 `public/images/optimized/`；地址取最终文件内容的哈希。源图、压缩参数或编码结果变化时，对应地址随之更新。宽度不超过 960px 的图片直接复用原尺寸文件。
3. `src/data/imageManifest.json` 是自动生成的路径清单。不要手工修改它或 `optimized/`；它们不提交到 Git。
4. 首屏探测最多两个并发，前两张优先加载；功能截图在首屏可展示后最多五个后台并发，优先预加载各分类首图，再加载全部分类截图；慢速网络仅预加载当前分类。缺图根据构建清单跳过。画廊接近视口 600px 时加载当前及后续四张，教程图使用懒加载。浏览器按宽度和像素密度选择尺寸，放大截图在打开弹窗后请求原尺寸；失败时保留已加载缩略图，下次打开可重试。图片队列每次加载超时为 10 秒，最多自动重试一次。
5. `dist` 只包含公开资源和生成图片，不包含 `images/` 源图。`/images/*`（含 optimized）统一缓存 7 天；JS/CSS 构建产物按内容哈希长期缓存。
6. 构建后运行 `node scripts/verify-image-loading.mjs`，验证输出内容哈希、尺寸、部署引用、源图排除和图片缓存配置。

`npm test` 直接导入轮播与图片队列模块，并挂载 Vue 组件验证主题恢复、图片失败与重试、弹窗按需加载、计时暂停恢复及点赞超时回退。`npm run check:types` 同时检查前端与 Pages Function。

构建校验：npm run build 会自动执行图片部署与轮播时序校验，失败即终止。图片增量缓存位于 .verify/image-cache.json；首次构建、源图或编码器变化、缓存缺失或损坏时重新生成，重复构建复用未变化的缩略图。云端未保留缓存时仍可完整构建。Cloudflare 构建环境请保持 Node 22.14.0；后台显式设置的 NODE_VERSION 也需一致。

## GitHub Pages 自动部署

在 Settings → Pages 将 Source 设为 GitHub Actions。推送 main 或手动运行 Deploy GitHub Pages，将安装锁定依赖、构建校验并仅发布 dist。无需配置部署密钥。工作流通过 configure-pages 的 base_path 设置 SITE_BASE_PATH，支持仓库子路径与自定义域名。Cloudflare 不设置此变量，仍使用根路径。

本地验证子路径：PowerShell 中设置 $env:SITE_BASE_PATH="/NikkiWebsite/" 后运行 npm run build；完成后 Remove-Item Env:SITE_BASE_PATH。

## 共享点赞

顶栏调用官网同源 `/api/like`。`functions/api/like.ts` 通过 `DB` 直接读写工具集现有 `wxnn-likes` 数据库的 `like_counter` 表（`id=1`）。`wrangler.toml` 已配置同一数据库 ID，不创建新库、不执行迁移、不重置计数，也不依赖工具集网站或跨域配置。

发布时需从项目根目录包含 `functions/` 和 `wrangler.toml`，不能只上传 `dist` 静态文件；部署后确认 Pages 的 `DB` 绑定。`public/_routes.json` 仅让 `/api/like` 进入函数，其余资源保持静态。本地启动脚本、`npm run dev` 和 `npm run preview` 会将 `/api/like` 代理到工具集现有接口，读取并修改同一线上计数，无需 Cloudflare 登录。生产官网仍由自身 Function 直连 D1。GitHub Pages 不运行 Pages Functions，接口不可用时按钮自动隐藏。点赞请求（含响应体读取）超时为 10 秒；失败回退本次乐观计数并继续后续队列，不自动重试 POST。最多积压 50 次，卸载时取消未完成请求。
