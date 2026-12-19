export type Language = 'zh' | 'en'
export type LocalizedText = Record<Language, string>
export type CategoryId = 'desktop' | 'album' | 'outfit' | 'home' | 'camera' | 'resonance' | 'tools'
export interface ShowcaseView {
  id: string
  label: LocalizedText
  caption?: LocalizedText
  title: LocalizedText
  body: LocalizedText
  points: Record<Language, string[]>
  note: LocalizedText
  image: string | null
  alt: LocalizedText
  schematicTitle?: LocalizedText
  schematicItems?: Record<Language, string[]>
}
export interface ShowcaseCategory {
  id: CategoryId
  label: LocalizedText
  views: ShowcaseView[]
}

export const showcaseCategories: ShowcaseCategory[] = [
  {
    "id": "desktop",
    "label": {
      "zh": "首页与角色",
      "en": "Home & profile"
    },
    "views": [
      {
        "id": "desktop-home",
        "label": {
          "zh": "壁纸与入口",
          "en": "Wallpaper and shortcuts"
        },
        "title": {
          "zh": "打开暖立方，先遇见喜欢的风景",
          "en": "Start with a view you love"
        },
        "body": {
          "zh": "换上喜欢的壁纸，从底栏快速打开常用功能。想只看风景时，在左侧关闭「显示底栏」。",
          "en": "Choose a wallpaper and use the bottom bar for shortcuts. Turn off Show bottom bar in the sidebar for an unobstructed view."
        },
        "points": {
          "zh": [
            "最多保存 10 张自定义壁纸，支持选择、拖入或粘贴图片",
            "水波效果可开关，并可调整强度与消退速度",
            "查看自动备份提醒，及时处理异常"
          ],
          "en": [
            "Save up to 10 custom wallpapers by choosing, dragging in or pasting photos",
            "Toggle water effects and adjust their strength and fade speed",
            "Check automatic backup reminders and issues"
          ]
        },
        "note": {
          "zh": "勾选至少两张壁纸即可自动轮换，间隔可设为 1–10 秒。",
          "en": "Select at least two wallpapers to rotate automatically every 1–10 seconds."
        },
        "image": "/images/screenshots/desktop-home.webp",
        "alt": {
          "zh": "电脑主页的壁纸、水波设置与底栏快捷入口",
          "en": "Desktop wallpaper, ripple settings and bottom bar shortcuts"
        }
      },
      {
        "id": "mobile-home",
        "label": {
          "zh": "手机主页",
          "en": "Mobile home"
        },
        "title": {
          "zh": "随身打开你的暖暖日常",
          "en": "Your Nikki essentials, on the go"
        },
        "body": {
          "zh": "点一下主页背景，换上喜欢的照片。轻点角色卡片，就能查看角色资料。",
          "en": "Tap the background to set a favorite photo as your cover. Tap your character card to open your profile."
        },
        "points": {
          "zh": [
            "主页可直接打开参数解析、头像制作、抽卡吉时和兑换码",
            "从底部导航进入搭配码、家园方案、相机参数和暖暖档案",
            "有新兑换码时，点击主页提醒即可查看"
          ],
          "en": [
            "Open Parse, Avatar, Lucky time or Codes from the home page",
            "Use the bottom bar for outfits, home plans, camera presets and Nikki Archive",
            "Tap a new code notice to see the rewards"
          ]
        },
        "note": {
          "zh": "点赞区有 6 张插画，点「换张插画」就能切换。点赞时还会飘起小爱心。",
          "en": "Tap “Change illustration” to cycle through six illustrations. Tap the heart to send a like and see hearts float up."
        },
        "image": "/images/screenshots/mobile-home.webp",
        "alt": {
          "zh": "手机主页的自定义背景、角色卡片、快捷工具和点赞插画",
          "en": "Mobile home with a custom cover, character card, quick tools and like illustration"
        },
        "schematicItems": {
          "zh": [
            "自定义背景",
            "角色资料",
            "快捷工具",
            "底部导航"
          ],
          "en": [
            "Custom cover",
            "Character profile",
            "Quick tools",
            "Bottom navigation"
          ]
        }
      },
      {
        "id": "mobile-profile",
        "label": {
          "zh": "手机角色资料",
          "en": "Mobile profile"
        },
        "title": {
          "zh": "随时查看你的角色资料",
          "en": "Your character at a glance"
        },
        "body": {
          "zh": "点击手机主页或「更多」里的角色卡片，进入角色资料页。首次使用时，输入游戏 UID 即可查找角色。",
          "en": "Tap the character card on the home page or in More. Enter your game UID to find your character the first time."
        },
        "points": {
          "zh": [
            "查看昵称、等级、角色创建时间和资料更新时间",
            "点击「复制」即可复制角色 UID",
            "点击「切换头像框」试戴喜欢的头像框"
          ],
          "en": [
            "Check your nickname, level, creation date and last profile update",
            "Tap Copy to copy your UID",
            "Tap “Change frame” to try on avatar frames"
          ]
        },
        "note": {
          "zh": "点击「查询并更新」可刷新资料。想切换角色，先输入新角色的 UID 再查询。",
          "en": "Tap “Search and update” to refresh your profile. To switch characters, enter a different UID first."
        },
        "image": "/images/screenshots/mobile-profile.webp",
        "alt": {
          "zh": "手机角色资料页的头像、等级、UID 复制按钮和切换角色区域",
          "en": "Mobile profile with avatar, level, UID copy button and character switcher"
        }
      },
      {
        "id": "character-profile",
        "label": {
          "zh": "电脑角色资料",
          "en": "Desktop profile"
        },
        "title": {
          "zh": "熟悉的角色，也在这里",
          "en": "Your character, right here"
        },
        "body": {
          "zh": "在电脑上打开游戏相册，点击顶部的角色昵称或账号，即可查看当前角色的资料。",
          "en": "Open your game album on desktop and click the nickname or account at the top to view the current character’s profile."
        },
        "points": {
          "zh": [
            "查看角色头像、昵称、UID 和等级",
            "查看角色创建时间和资料更新时间",
            "试戴头像框，应用喜欢的款式或下载头像"
          ],
          "en": [
            "See your avatar, nickname, UID and level",
            "Check when your character was created and when the profile was last updated",
            "Try on frames, apply a favorite or download your avatar"
          ]
        },
        "note": {
          "zh": "更换头像框只影响暖立方内的显示，不会修改游戏头像。",
          "en": "Changing your frame only affects how your avatar looks in NikkiCube. Your in-game avatar stays the same."
        },
        "image": "/images/screenshots/character-profile.webp",
        "alt": {
          "zh": "电脑端游戏相册菜单里的角色资料和切换头像框按钮",
          "en": "Character profile and avatar frame button in the desktop game album menu"
        }
      }
    ]
  },
  {
    "id": "album",
    "label": {
      "zh": "相册管理",
      "en": "Album"
    },
    "views": [
      {
        "id": "album-entry",
        "label": {
          "zh": "打开相册",
          "en": "Open album"
        },
        "caption": {
          "zh": "相册打开入口",
          "en": "Album opening options"
        },
        "title": {
          "zh": "打开你的暖暖相册",
          "en": "Open your Nikki album"
        },
        "body": {
          "zh": "根据照片存放位置，选择游戏相册、独立相册或兼容打开。",
          "en": "Choose the game album, a separate photo folder or compatibility mode."
        },
        "points": {
          "zh": [
            "授权 X6Game，自动查找大喵高画质相册",
            "单独存放的照片可用“打开独立相册”",
            "普通授权失败时可尝试兼容只读模式"
          ],
          "en": [
            "Authorize X6Game to find the high-quality game album",
            "Open a separate album for photos saved elsewhere",
            "Try read-only compatibility mode if normal access fails"
          ]
        },
        "note": {
          "zh": "需使用电脑浏览器；兼容只读模式不修改原目录，刷新后需重新选择。",
          "en": "Requires a desktop browser. Read-only mode cannot modify the original folder and requires reselection after refresh."
        },
        "image": "/images/screenshots/album-entry.webp",
        "alt": {
          "zh": "相册打开入口：授权游戏目录、独立相册和兼容只读模式",
          "en": "Album entry with game folder, separate album and read-only options"
        }
      },
      {
        "id": "album-timeline",
        "label": {
          "zh": "时间轴",
          "en": "Timeline"
        },
        "caption": {
          "zh": "相册时间轴",
          "en": "Album timeline"
        },
        "title": {
          "zh": "按时间，找回那一刻",
          "en": "Find that moment by date"
        },
        "body": {
          "zh": "按年、月、日浏览游戏照片，用搜索和日期跳转找到想看的瞬间。",
          "en": "Browse game photos by year, month and day. Search or jump to a date to find a favorite moment."
        },
        "points": {
          "zh": [
            "折叠日期分组，快速跳转",
            "搜索文件名和照片备注",
            "多种缩略图比例；单击预览，点击右下角圆圈多选"
          ],
          "en": [
            "Collapse date groups and jump to a date",
            "Search photo filenames and notes",
            "Multiple thumbnail ratios; click to preview or use the bottom-right circle to select"
          ]
        },
        "note": {
          "zh": "在游戏相册中切换账号，即可查看对应账号的照片。",
          "en": "Switch accounts in the game album to see photos for that account."
        },
        "image": "/images/screenshots/album-timeline.webp",
        "alt": {
          "zh": "相册时间轴界面截图",
          "en": "Album timeline interface screenshot"
        }
      },
      {
        "id": "album-actions",
        "label": {
          "zh": "动作分类",
          "en": "Action groups"
        },
        "caption": {
          "zh": "相册动作轴",
          "en": "Album action groups"
        },
        "title": {
          "zh": "按动作，发现相册里的灵感",
          "en": "Find inspiration by photo pose"
        },
        "body": {
          "zh": "开启自动解析动作后，按拍摄动作整理照片，快速浏览同类动作。",
          "en": "Enable automatic action parsing to group photos by their in-game poses."
        },
        "points": {
          "zh": [
            "自动解析照片里的拍摄动作",
            "在日期与动作分类之间切换",
            "动作结果本地缓存，减少重复解析"
          ],
          "en": [
            "Automatically identify photo actions",
            "Switch between date and action groups",
            "Reuse locally cached action results"
          ]
        },
        "note": {
          "zh": "需要读取游戏原图；解析所需 UID 可在参数窗口补充。",
          "en": "Requires original game photos. You can supply a UID in the parameter dialog when needed."
        },
        "image": "/images/screenshots/album-actions.webp",
        "alt": {
          "zh": "相册动作轴界面截图",
          "en": "Album action groups interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "自动解析照片里的拍摄动作",
            "在日期与动作分类之间切换",
            "动作结果本地缓存，减少重复解析"
          ],
          "en": [
            "Photo actions",
            "Action groups",
            "Local cache"
          ]
        }
      },
      {
        "id": "image-parameters",
        "label": {
          "zh": "照片参数",
          "en": "Photo parameters"
        },
        "caption": {
          "zh": "照片参数解析",
          "en": "Photo parameter parser"
        },
        "title": {
          "zh": "把拍摄参数，也看明白",
          "en": "Understand the settings behind a photo"
        },
        "body": {
          "zh": "从游戏原图读取相机设置、环境、动作和穿搭，点击部件查看染色详情；电脑端可切换上下或左右布局并记住选择。",
          "en": "Read camera settings, environment, actions and outfits from original game photos. Select pieces for dye details; desktop supports stacked or side-by-side layouts and remembers your choice."
        },
        "points": {
          "zh": [
            "拍摄时间、天气、风力、风向、焦距、缩放和光圈",
            "画面调节、动作播放进度、灯光与滤镜",
            "读取可导入游戏的相机参数",
            "收藏喜欢的相机参数"
          ],
          "en": [
            "Capture time, weather, wind strength and direction, focal length, zoom and aperture",
            "Image adjustments, pose playback progress, lighting and filters",
            "Read camera codes that can be imported into the game",
            "Save favorite camera parameters"
          ]
        },
        "note": {
          "zh": "选择单张游戏原图即可解析；动态动作播放进度仅适用于支持的较新版本照片。文件不上传，也不会加入相册。",
          "en": "Parse a single original game photo locally. Pose playback progress requires a supported newer photo version. The file is not uploaded or added to an album."
        },
        "image": "/images/screenshots/image-parameters.webp",
        "alt": {
          "zh": "照片参数解析界面截图",
          "en": "Photo parameter parser interface screenshot"
        }
      },
      {
        "id": "photo-share-portrait",
        "label": {
          "zh": "竖版照片分享图",
          "en": "Portrait share card"
        },
        "title": {
          "zh": "竖版照片分享图",
          "en": "Portrait share card"
        },
        "body": {
          "zh": "竖幅人像旁展示穿搭部件，底部附相机参数码。",
          "en": "Outfit parts appear beside the portrait, with the camera code below."
        },
        "points": {
          "zh": [
            "可选图片参数、穿搭部件和相机参数码",
            "分享预览支持缩放至 400% 与拖动查看"
          ],
          "en": [
            "Choose photo settings, outfit parts and camera code",
            "Zoom the share preview up to 400% and drag to inspect it"
          ]
        },
        "note": {
          "zh": "从照片卡片或照片参数窗口进入分享。",
          "en": "Open Share from the card or the details window."
        },
        "image": "/images/screenshots/photo-share-portrait.webp",
        "alt": {
          "zh": "竖幅人像旁展示穿搭部件，底部附相机参数码。",
          "en": "Outfit parts appear beside the portrait, with the camera code below."
        }
      },
      {
        "id": "photo-share-landscape",
        "label": {
          "zh": "横版照片分享图",
          "en": "Landscape share card"
        },
        "title": {
          "zh": "横版照片分享图",
          "en": "Landscape share card"
        },
        "body": {
          "zh": "横幅照片下方展示拍摄参数，右侧列出穿搭部件。",
          "en": "Shooting settings sit below the landscape photo, with outfit parts alongside."
        },
        "points": {
          "zh": [
            "可选图片参数、穿搭部件和相机参数码",
            "分享预览支持缩放至 400% 与拖动查看"
          ],
          "en": [
            "Choose photo settings, outfit parts and camera code",
            "Zoom the share preview up to 400% and drag to inspect it"
          ]
        },
        "note": {
          "zh": "从照片卡片或照片参数窗口进入分享。",
          "en": "Open Share from the card or the details window."
        },
        "image": "/images/screenshots/photo-share-landscape.webp",
        "alt": {
          "zh": "横幅照片下方展示拍摄参数，右侧列出穿搭部件。",
          "en": "Shooting settings sit below the landscape photo, with outfit parts alongside."
        }
      },
      {
        "id": "photo-lightbox",
        "label": {
          "zh": "大图预览",
          "en": "Full-size view"
        },
        "caption": {
          "zh": "照片大图预览",
          "en": "Full-size photo preview"
        },
        "title": {
          "zh": "放大看看，每一处细节",
          "en": "Take a closer look at every detail"
        },
        "body": {
          "zh": "单击照片打开大图，缩放和拖动查看细节，或用键盘连续翻阅。",
          "en": "Click a photo to open its preview. Zoom, drag and use the keyboard to browse."
        },
        "points": {
          "zh": [
            "支持 50%–400% 缩放与滚轮缩放",
            "放大后拖动，左右方向键翻页",
            "预览中可解析照片参数或删除照片"
          ],
          "en": [
            "Zoom from 50% to 400%, including mouse-wheel zoom",
            "Drag when enlarged and browse with arrow keys",
            "Parse photo parameters or delete photos from the preview"
          ]
        },
        "note": {
          "zh": "点击照片右下角的圆圈可多选。通过喵星图打开相册时，还可以从大图工具栏定位原图。",
          "en": "Click the circle at the bottom right of each photo to select multiple photos. In a MeowStar album, use the preview toolbar to locate the original file."
        },
        "image": "/images/screenshots/photo-lightbox.webp",
        "alt": {
          "zh": "照片大图预览界面截图",
          "en": "Full-size photo preview interface screenshot"
        }
      },
      {
        "id": "meowstar-album",
        "label": {
          "zh": "喵星图相册",
          "en": "MeowStar album"
        },
        "title": {
          "zh": "用喵星图连接电脑相册",
          "en": "Connect your album with MeowStar"
        },
        "body": {
          "zh": "浏览器无法直接打开文件夹时，在「我的相册」选择「喵星图相册」，按指引安装喵星图和暖立方相册插件。",
          "en": "If your browser cannot open a folder, choose MeowStar album in My Albums. Follow the guide to install MeowStar and the NikkiCube album plugin."
        },
        "points": {
          "zh": [
            "在插件中启动连接服务，回到网页点击「查找并连接」",
            "切换游戏账号或打开独立相册，照片变化时自动刷新",
            "收藏、添加备注、定位原图，或从「最近删除」恢复照片"
          ],
          "en": [
            "Start the plugin service, then select Find and connect on the website",
            "Switch accounts or open a separate album. Photos refresh automatically",
            "Add favorites and notes, locate originals or restore photos from Recently Deleted"
          ]
        },
        "note": {
          "zh": "使用时请保持服务运行。暂不支持自动接收搭配码、导入照片或将旋转结果保存到原图。",
          "en": "Keep the service running. Automatic outfit code imports, photo imports and saving rotations to originals are unavailable."
        },
        "image": "/images/screenshots/meowstar-album.webp",
        "alt": {
          "zh": "喵星图相册连接窗口，左侧为安装步骤，右侧为查找并连接按钮",
          "en": "MeowStar setup steps and the Find and connect button"
        }
      },
      {
        "id": "album-favorites",
        "label": {
          "zh": "收藏与备注",
          "en": "Favorites and notes"
        },
        "caption": {
          "zh": "照片收藏与备注",
          "en": "Photo favorites and notes"
        },
        "title": {
          "zh": "喜欢的照片，随时找得到",
          "en": "Keep favorite moments within reach"
        },
        "body": {
          "zh": "把心动瞬间放进收藏夹，给照片添加简短备注，之后可以用搜索快速找回。",
          "en": "Save favorite photos and add short notes so you can find them again through search."
        },
        "points": {
          "zh": [
            "爱心收藏与独立收藏夹",
            "照片备注最多 15 个字符",
            "支持批量收藏，搜索文件名与备注"
          ],
          "en": [
            "Heart favorites and a dedicated favorites view",
            "Photo notes up to 15 characters",
            "Batch favorites and filename or note search"
          ]
        },
        "note": {
          "zh": "普通模式将收藏与备注保存在相册目录；兼容只读模式可查看已有记录。",
          "en": "Normal mode saves favorites and notes in the album folder. Read-only compatibility mode can display existing records."
        },
        "image": null,
        "alt": {
          "zh": "照片收藏与备注功能示意",
          "en": "Photo favorites and notes feature illustration"
        }
      },
      {
        "id": "album-transfer",
        "label": {
          "zh": "导入导出",
          "en": "Import and export"
        },
        "caption": {
          "zh": "相册图片导入与导出",
          "en": "Photo import and export"
        },
        "title": {
          "zh": "整理好的照片，带到需要的地方",
          "en": "Take your photos where you need them"
        },
        "body": {
          "zh": "批量导入本地图片，也可以导出整个相册或只导出选中的照片。",
          "en": "Import local images in batches, or export an entire album or selected photos."
        },
        "points": {
          "zh": [
            "文件选择器批量导入图片",
            "全量导出与选中照片导出",
            "导出完成后可选择移走成功导出的源照片"
          ],
          "en": [
            "Import multiple images with the file picker",
            "Export all photos or only selected photos",
            "Optionally move successfully exported source photos to Recently Deleted"
          ]
        },
        "note": {
          "zh": "导出完成后，移走源照片是可选操作；取消导出会保留源照片。",
          "en": "Moving source photos after export is optional. Canceling an export preserves the source photos."
        },
        "image": null,
        "alt": {
          "zh": "相册图片导入与导出功能示意",
          "en": "Photo import and export feature illustration"
        },
        "schematicTitle": {
          "zh": "导入、整理、导出",
          "en": "Take your photos where you need them"
        },
        "schematicItems": {
          "zh": [
            "导入图片",
            "导出全部",
            "导出选中"
          ],
          "en": [
            "Import images",
            "Export all",
            "Export selected"
          ]
        }
      }
    ]
  },
  {
    "id": "outfit",
    "label": {
      "zh": "搭配码",
      "en": "Outfit codes"
    },
    "views": [
      {
        "id": "outfit-library",
        "label": {
          "zh": "方案列表",
          "en": "Scheme library"
        },
        "caption": {
          "zh": "搭配方案管理",
          "en": "Outfit scheme library"
        },
        "title": {
          "zh": "把喜欢的搭配，也收好",
          "en": "Keep your favorite outfits together"
        },
        "body": {
          "zh": "把搭配图片、搭配码、标签、备注和来源链接一起保存，让每个灵感都有自己的位置。",
          "en": "Save outfit images, codes, tags, notes and source links together in your local collection."
        },
        "points": {
          "zh": [
            "标签分类、搜索和待填写方案",
            "选择、拖拽或粘贴搭配图片",
            "ZIP 备份导入与导出"
          ],
          "en": [
            "Tags, search and schemes with missing codes",
            "Choose, drag or paste outfit images",
            "Import and export ZIP backups"
          ]
        },
        "note": {
          "zh": "点击卡片上的链接按钮回看原帖；单击图片预览，点击右下角圆圈多选，手机端也可长按选择。无需先选择相册目录。",
          "en": "Use the card link button to revisit the original post. Click an image to preview it, use its bottom-right circle to select, or long-press on mobile. No album folder is required."
        },
        "image": "/images/screenshots/outfit-library.webp",
        "alt": {
          "zh": "搭配方案管理界面截图",
          "en": "Outfit scheme library interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "标签分类、搜索和待填写方案",
            "选择、拖拽或粘贴搭配图片",
            "ZIP 备份导入与导出"
          ],
          "en": [
            "Outfit images",
            "Outfit codes",
            "Tags"
          ]
        }
      },
      {
        "id": "outfit-editor",
        "label": {
          "zh": "方案编辑",
          "en": "Edit scheme"
        },
        "caption": {
          "zh": "搭配方案编辑",
          "en": "Outfit scheme editor"
        },
        "title": {
          "zh": "图片、搭配码和标签，一起整理",
          "en": "Organize images, codes and tags together"
        },
        "body": {
          "zh": "添加或编辑搭配方案，图片或搭配码任选其一即可保存。",
          "en": "Add or edit an outfit scheme. An image or an outfit code is enough to save it."
        },
        "points": {
          "zh": [
            "本地保存图片与搭配码，任选其一即可保存",
            "为方案设置标签、简短备注及来源链接",
            "粘贴原帖分享文本自动提取网址，从卡片打开原帖"
          ],
          "en": [
            "Save locally with an image, an outfit code, or both",
            "Add a tag, a short note and a source link",
            "Extract a URL from shared post text and revisit the post from its card"
          ]
        },
        "note": {
          "zh": "方案删除后不可恢复，请在实际操作时核对内容。",
          "en": "Deleted outfit schemes cannot be recovered. Review them before deleting in the app."
        },
        "image": "/images/screenshots/outfit-editor.webp",
        "alt": {
          "zh": "搭配方案编辑界面截图",
          "en": "Outfit scheme editor interface screenshot"
        }
      },
      {
        "id": "outfit-code",
        "label": {
          "zh": "搭配码解析",
          "en": "Parse outfit code"
        },
        "caption": {
          "zh": "搭配码解析界面",
          "en": "Outfit code parser"
        },
        "title": {
          "zh": "从搭配码，找到每个部件",
          "en": "Identify every part from an outfit code"
        },
        "body": {
          "zh": "直接输入搭配码，查看服饰和妆容部件，不必先建立搭配方案。",
          "en": "Enter an outfit code directly to inspect clothing and makeup without creating a scheme first."
        },
        "points": {
          "zh": [
            "查看服饰、妆容与部件染色条件",
            "从方案卡片、「工具」菜单或手机主页的「参数解析」打开",
            "已成功解析的搭配码会在本地缓存"
          ],
          "en": [
            "View clothing, makeup and dye requirements on piece cards",
            "Open from an outfit card, Tools or Parse on the mobile home page",
            "Reuse successfully parsed codes from local cache"
          ]
        },
        "note": {
          "zh": "染色条件同时考虑染色盘要求与服装形态，按更高要求显示；例如使用二进服装时，即使染色盘一进解锁，也会显示“二进可染”。",
          "en": "Dye requirements account for both the palette and the clothing form, showing the higher requirement. A second-evolution piece requires the second evolution even if its palette unlocks at the first."
        },
        "image": "/images/screenshots/outfit-code.webp",
        "alt": {
          "zh": "搭配码解析结果",
          "en": "Outfit code results"
        },
        "schematicItems": {
          "zh": [
            "查看服饰、妆容与部件染色条件",
            "查看妆容部件",
            "已成功解析的搭配码会在本地缓存"
          ],
          "en": [
            "Clothing and dye requirements",
            "Makeup",
            "Local cache"
          ]
        }
      },
      {
        "id": "outfit-code-share",
        "label": {
          "zh": "搭配码分享图",
          "en": "Outfit share card"
        },
        "title": {
          "zh": "搭配码分享图",
          "en": "Outfit share card"
        },
        "body": {
          "zh": "将搭配库中的配图与对应搭配码生成一张 9:16 竖版分享卡。",
          "en": "Export a 9:16 card with the saved outfit image and its code."
        },
        "points": {
          "zh": [
            "搭配库中需有对应图片",
            "分享预览支持缩放至 400% 与拖动查看"
          ],
          "en": [
            "Requires a saved outfit image",
            "Zoom the share preview up to 400% and drag to inspect it"
          ]
        },
        "note": {
          "zh": "从搭配码卡片或解析窗口进入分享。",
          "en": "Open Share from the card or the details window."
        },
        "image": "/images/screenshots/outfit-code-share.webp",
        "alt": {
          "zh": "将搭配库中的配图与对应搭配码生成一张 9:16 竖版分享卡。",
          "en": "Export a 9:16 card with the saved outfit image and its code."
        }
      },
      {
        "id": "outfit-parts",
        "label": {
          "zh": "部件详情",
          "en": "Part details"
        },
        "caption": {
          "zh": "搭配码部件与染色详情",
          "en": "Outfit part and dye details"
        },
        "title": {
          "zh": "套装、进化与染色，继续看清楚",
          "en": "Look closer at outfits, evolution and dyes"
        },
        "body": {
          "zh": "点击部件图片，查看套装、进化与染色信息；自定义饰品还可查看缩放、位移和旋转参数。",
          "en": "Select a piece to view its set, evolution and dye details. Customized accessories also show scale, position and rotation values."
        },
        "points": {
          "zh": [
            "所属套装与套装图片",
            "切换进化或焕新形态，查看对应详情与可染条件",
            "实际染色的区域、染色盘与色号",
            "点击“所属套装”旁的跳转图标，打开套装详情",
            "妆容部件显示对应全妆名称，并可跳转查看"
          ],
          "en": [
            "Related outfit and outfit image",
            "Switch evolution or renewal forms to inspect their details and dye requirements",
            "Applied dye regions, palettes and color codes",
            "Click the link icon beside the outfit name to open outfit details",
            "View the related full makeup name and open its details"
          ]
        },
        "note": {
          "zh": "切回搭配码中的穿戴部件会保留原染色，其他形态展示自身详情；未染色时隐藏染色区域，自定义饰品参数以游戏内结果为准。",
          "en": "Returning to the piece worn in the code preserves its dyes; other forms show their own details. Unused dye regions are hidden. Check customized accessory values against the game."
        },
        "image": "/images/screenshots/outfit-parts.webp",
        "alt": {
          "zh": "搭配码部件与染色详情界面截图",
          "en": "Outfit part and dye details interface screenshot"
        }
      },
      {
        "id": "outfit-summary",
        "label": {
          "zh": "搭配总结",
          "en": "Outfit summary"
        },
        "title": {
          "zh": "看看你的搭配偏好",
          "en": "Discover your outfit favorites"
        },
        "body": {
          "zh": "从收藏趋势、标签分布到常穿服装与妆容，回顾你的搭配偏好。",
          "en": "Explore collection trends, tag distribution and your most-used clothing and makeup."
        },
        "points": {
          "zh": [
            "查看每月收藏趋势与搭配码解析进度",
            "点击标签找到对应搭配",
            "查看服装与妆容排行及出现占比"
          ],
          "en": [
            "Review monthly collection trends and parsing progress",
            "Open outfits from their tags",
            "See clothing and makeup rankings with usage shares"
          ]
        },
        "note": {
          "zh": "排名根据已保存搭配及其解析结果统计。",
          "en": "Rankings use saved outfits and their parsed results."
        },
        "image": "/images/screenshots/outfit-summary.webp",
        "alt": {
          "zh": "搭配总结",
          "en": "Outfit summary"
        }
      },
      {
        "id": "outfit-auto-receive",
        "label": {
          "zh": "自动接收",
          "en": "Auto receive"
        },
        "caption": {
          "zh": "自动更新搭配码",
          "en": "Automatically receive outfit codes"
        },
        "title": {
          "zh": "游戏里生成，回来就能接收",
          "en": "Create it in game and collect it here"
        },
        "body": {
          "zh": "授权游戏目录后，在游戏中框选搭配截图、生成搭配码，再返回网页。",
          "en": "Authorize the game folder, frame an outfit screenshot in game, generate its code and return to the website."
        },
        "points": {
          "zh": [
            "授权当前游戏的 X6Game 文件夹",
            "游戏内框选搭配图片并生成搭配码",
            "检测到新码与更新后的图片才会导入"
          ],
          "en": [
            "Authorize the current game X6Game folder",
            "Frame an outfit image and generate its code in game",
            "Import only when both a new code and an updated outfit image are detected"
          ]
        },
        "note": {
          "zh": "相同搭配码、图片未更新或找不到图片时会跳过并提示。",
          "en": "Duplicate codes, unchanged images and missing images are skipped with a notice."
        },
        "image": null,
        "alt": {
          "zh": "自动更新搭配码功能示意",
          "en": "Automatically receive outfit codes feature illustration"
        },
        "schematicTitle": {
          "zh": "游戏里的搭配，收进方案库",
          "en": "Create it in game and collect it here"
        },
        "schematicItems": {
          "zh": [
            "框选图片",
            "生成搭配码",
            "返回网页"
          ],
          "en": [
            "Frame image",
            "Generate code",
            "Return to website"
          ]
        }
      }
    ]
  },
  {
    "id": "home",
    "label": {
      "zh": "家园方案",
      "en": "Home schemes"
    },
    "views": [
      {
        "id": "home-plan",
        "label": {
          "zh": "方案列表",
          "en": "Scheme library"
        },
        "caption": {
          "zh": "家园码与组合码方案",
          "en": "Home and combination schemes"
        },
        "title": {
          "zh": "把心仪的家园灵感，也留下",
          "en": "Keep ideas for your dream home"
        },
        "body": {
          "zh": "电脑和手机均可管理家园码与组合码，为方案添加封面、标签和备注，无需授权相册目录。",
          "en": "Manage home and combination codes on desktop or mobile, with covers, tags and notes, without album folder access."
        },
        "points": {
          "zh": [
            "家园码、组合码分类查看",
            "搜索与标签筛选",
            "保存封面，编辑或删除方案"
          ],
          "en": [
            "Browse home codes and combination codes",
            "Search and filter by tags",
            "Save covers, edit schemes or delete them"
          ]
        },
        "note": {
          "zh": "数据保存在当前浏览器，所有相册共用，无需先选择相册目录。 单击图片查看大图，点击右下角圆圈多选，手机端也可长按选择。",
          "en": "Data is saved in the current browser and shared across albums. No album folder is required. Click an image to preview, use its bottom-right circle to select, or long-press on mobile."
        },
        "image": "/images/screenshots/home-plan.webp",
        "alt": {
          "zh": "家园码与组合码方案界面截图",
          "en": "Home and combination schemes interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "家园码、组合码分类查看",
            "搜索与标签筛选",
            "保存封面，编辑或删除方案"
          ],
          "en": [
            "Home codes",
            "Combination codes",
            "Tags"
          ]
        }
      },
      {
        "id": "home-plan-detail",
        "label": {
          "zh": "编辑与解析",
          "en": "Edit and parse"
        },
        "caption": {
          "zh": "家园方案编辑与解析",
          "en": "Home scheme editor and parser"
        },
        "title": {
          "zh": "输入方案码，信息自动整理",
          "en": "Enter a code and organize its details"
        },
        "body": {
          "zh": "输入家园码或组合码，自动解析已支持的方案信息，再补充标签和备注。",
          "en": "Enter a home or combination code to parse supported scheme information, then add a tag and note."
        },
        "points": {
          "zh": [
            "方案名称、类型和版本",
            "解析家具数量",
            "编辑标签、封面和简短备注"
          ],
          "en": [
            "Scheme name, type and version",
            "Parsed furniture count",
            "Edit tags, cover images and short notes"
          ]
        },
        "note": {
          "zh": "目前只开放已验证的服务器编号 49。",
          "en": "Currently limited to the verified server number 49."
        },
        "image": "/images/screenshots/home-plan-detail.webp",
        "alt": {
          "zh": "家园方案编辑与解析界面截图",
          "en": "Home scheme editor and parser interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "方案名称、类型和版本",
            "解析家具数量",
            "编辑标签、封面和简短备注"
          ],
          "en": [
            "Scheme type",
            "Version",
            "Furniture count"
          ]
        }
      },
      {
        "id": "home-backup",
        "label": {
          "zh": "备份导入导出",
          "en": "ZIP backups"
        },
        "caption": {
          "zh": "家园方案 ZIP 备份",
          "en": "Home scheme ZIP backup"
        },
        "title": {
          "zh": "整理好的方案，记得留份备份",
          "en": "Keep a backup of your saved schemes"
        },
        "body": {
          "zh": "用 ZIP 导入或导出家园方案，在需要时重新导入已保存的数据。",
          "en": "Import or export home schemes as ZIP backups and restore them when needed."
        },
        "points": {
          "zh": [
            "ZIP 备份导入与导出",
            "备份保留方案与相关本地文件",
            "重复方案会跳过并给出结果提示"
          ],
          "en": [
            "Import and export ZIP backups",
            "Keep schemes and associated local files together",
            "Skip duplicate schemes and report the result"
          ]
        },
        "note": {
          "zh": "导出文件由浏览器下载设置决定保存位置。",
          "en": "The browser download settings determine where exported files are saved."
        },
        "image": null,
        "alt": {
          "zh": "家园方案 ZIP 备份功能示意",
          "en": "Home scheme ZIP backup feature illustration"
        },
        "schematicTitle": {
          "zh": "方案与封面，一起备份",
          "en": "Keep a backup of your saved schemes"
        },
        "schematicItems": {
          "zh": [
            "家园方案",
            "ZIP 备份",
            "重新导入"
          ],
          "en": [
            "Home schemes",
            "ZIP backup",
            "Import again"
          ]
        }
      }
    ]
  },
  {
    "id": "camera",
    "label": {
      "zh": "相机参数",
      "en": "Camera presets"
    },
    "views": [
      {
        "id": "camera-favorites",
        "label": {
          "zh": "方案管理",
          "en": "Preset library"
        },
        "caption": {
          "zh": "相机参数",
          "en": "Camera presets"
        },
        "title": {
          "zh": "把喜欢的拍摄参数，也珍藏",
          "en": "Keep your favorite camera presets"
        },
        "body": {
          "zh": "输入参数码添加方案，或从照片解析结果收藏参数，把喜欢的拍摄设置留待下次使用。",
          "en": "Add a preset from a parameter code or save settings from a parsed photo for your next shoot."
        },
        "points": {
          "zh": [
            "设置名称、封面和标签，快速查找方案",
            "复制参数码，在游戏相机中导入",
            "电脑端支持拖入或 Ctrl+V 粘贴封面图片"
          ],
          "en": [
            "Organize presets with names, covers and tags",
            "Copy a parameter code to import into the game camera",
            "Drag in or paste a cover image with Ctrl+V on desktop"
          ]
        },
        "note": {
          "zh": "电脑和手机均可使用，无需先选择相册；支持参数详情与 ZIP 导入导出。",
          "en": "Works on desktop and mobile without an album folder, with preset details and ZIP import/export."
        },
        "image": "/images/screenshots/camera-favorites.webp",
        "alt": {
          "zh": "相机参数界面截图",
          "en": "Camera parameter favorites interface screenshot"
        }
      },
      {
        "id": "parse-tools",
        "label": {
          "zh": "参数输入",
          "en": "Parameter input"
        },
        "caption": {
          "zh": "相机参数与图片解析入口",
          "en": "Photo and camera parameter input"
        },
        "title": {
          "zh": "原图或参数码，都有解析入口",
          "en": "Parse a photo or a parameter code"
        },
        "body": {
          "zh": "从「工具」菜单或手机主页的「参数解析」进入，选择游戏原图，或输入相机参数码、搭配码。",
          "en": "Open the parser from Tools or tap Parse on the mobile home page. Choose an original game photo or enter a camera preset code or outfit code."
        },
        "points": {
          "zh": [
            "电脑或手机选择单张游戏原图，本地解析，无需上传",
            "直接输入相机参数进行解析",
            "搭配码解析复用同一结果窗口"
          ],
          "en": [
            "Choose an original game photo on desktop or mobile and parse it locally, without uploading",
            "Enter camera parameters directly",
            "Reuse the same outfit-code results dialog"
          ]
        },
        "note": {
          "zh": "不必先建立搭配方案；照片参数解析可手动补充 UID。",
          "en": "No outfit scheme is required. A UID can be supplied for photo parameter parsing."
        },
        "image": "/images/screenshots/parse-tools.webp",
        "alt": {
          "zh": "相机参数与图片解析入口界面截图",
          "en": "Photo and camera parameter input interface screenshot"
        },
        "schematicTitle": {
          "zh": "一个窗口，集中完成解析",
          "en": "Parse a photo or a parameter code"
        },
        "schematicItems": {
          "zh": [
            "选择游戏原图",
            "相机参数",
            "搭配码"
          ],
          "en": [
            "Choose original photo",
            "Camera parameters",
            "Outfit code"
          ]
        }
      }
    ]
  },
  {
    "id": "resonance",
    "label": {
      "zh": "暖暖档案",
      "en": "Nikki Archive"
    },
    "views": [
      {
        "id": "resonance-records",
        "label": {
          "zh": "套装记录",
          "en": "Outfit records"
        },
        "caption": {
          "zh": "共鸣记录与套装抽数",
          "en": "Resonance records and pull counts"
        },
        "title": {
          "zh": "每一次共鸣，都有迹可循",
          "en": "Keep track of every resonance"
        },
        "body": {
          "zh": "查看卡池套装的部件获取记录、总抽数与平均抽数；电脑同时展示两套部件，手机可在卡片右上角切换套数。",
          "en": "Review piece acquisition records, total and average pulls. Desktop displays both sets together; mobile provides a set switch in the card’s top-right corner."
        },
        "points": {
          "zh": [
            "按卡池排序，按四星或五星筛选",
            "电脑同时展示两套，手机切换第一套／第二套",
            "点击套装图片或部件图片，打开对应详情",
            "有对应妆容的套装可通过“查看妆容”打开详情"
          ],
          "en": [
            "Sort banners and filter four-star or five-star outfits",
            "View both sets on desktop; switch sets on mobile",
            "Click outfit or piece images to open their details",
            "Open related makeup details from outfits that have matching makeup"
          ]
        },
        "note": {
          "zh": "无需先选择相册目录；记录保存在当前浏览器。",
          "en": "No album folder is required. Records are stored in the current browser."
        },
        "image": "/images/screenshots/resonance.webp",
        "alt": {
          "zh": "共鸣记录套装列表界面截图",
          "en": "Resonance records outfit list interface screenshot"
        }
      },
      {
        "id": "wardrobe-outfits",
        "label": {
          "zh": "衣橱-套装",
          "en": "Wardrobe - Outfits"
        },
        "title": {
          "zh": "按套装，查看衣橱收集进度",
          "en": "Explore your collection by outfit"
        },
        "body": {
          "zh": "浏览已集齐、收集中与未拥有的套装，查看每套的部件收集进度。点击套装卡片即可打开套装详情。",
          "en": "Browse complete, partially collected and unowned outfits and review their piece collection progress. Click an outfit card to open its details."
        },
        "points": {
          "zh": [
            "按状态、星级、进化阶段、版本、风格、来源和标签筛选；可合并展示同系列形态",
            "搜索套装，查看已集齐数量与收集进度",
            "点击套装卡片打开套装详情"
          ],
          "en": [
            "Filter by ownership, rarity, evolution, version, style, source and tags; group forms from the same family",
            "Search outfits and review completed counts and collection progress",
            "Click an outfit card to open outfit details"
          ]
        },
        "note": {
          "zh": "收集情况根据导入数据推算，可能遗漏或误判，散件及进化／焕新形态也可能识别不全，请以游戏内衣橱为准。",
          "en": "Collection status is estimated from imported data and may be incomplete or incorrect, including individual pieces and evolved or glow-up forms. Check your in-game wardrobe for accuracy."
        },
        "image": "/images/screenshots/wardrobe.webp",
        "alt": {
          "zh": "衣橱-套装界面截图",
          "en": "Wardrobe - Outfits interface screenshot"
        }
      },
      {
        "id": "wardrobe-items",
        "label": {
          "zh": "衣橱-部件",
          "en": "Wardrobe - Pieces"
        },
        "title": {
          "zh": "每个部件，都能单独查找",
          "en": "Find each clothing piece"
        },
        "body": {
          "zh": "切换到部件列表，按部位与其他条件查找服装，查看已拥有、未拥有和未知状态；点击部件卡片打开详情。",
          "en": "Switch to pieces to find clothing by category and other filters, review Owned, Not owned and Unknown states, and click a card for details."
        },
        "points": {
          "zh": [
            "按部位、状态、星级、风格、来源等条件筛选",
            "套装与部件分别保留筛选条件",
            "点击部件卡片打开部件详情"
          ],
          "en": [
            "Filter by category, ownership, rarity, style, source and more",
            "Outfits and pieces retain separate filters",
            "Click a piece card to open piece details"
          ]
        },
        "note": {
          "zh": "收集情况根据导入数据推算，可能遗漏或误判，散件及进化／焕新形态也可能识别不全，请以游戏内衣橱为准。",
          "en": "Collection status is estimated from imported data and may be incomplete or incorrect, including individual pieces and evolved or glow-up forms. Check your in-game wardrobe for accuracy."
        },
        "image": "/images/screenshots/wardrobe-items.webp",
        "alt": {
          "zh": "衣橱-部件界面截图",
          "en": "Wardrobe - Pieces interface screenshot"
        }
      },
      {
        "id": "wardrobe-outfit-details",
        "label": {
          "zh": "套装详情",
          "en": "Outfit details"
        },
        "title": {
          "zh": "从一套搭配，看到每个部件",
          "en": "Explore an outfit piece by piece"
        },
        "body": {
          "zh": "点击衣橱套装卡片或共鸣记录中的套装图片，查看套装收集进度、星级、风格、来源版本、介绍及部件列表。",
          "en": "Click an outfit card in the wardrobe or an outfit image in resonance records to view collection progress, rarity, style, release version, description and pieces."
        },
        "points": {
          "zh": [
            "查看套装信息与部件收集进度",
            "点击部件图片，打开部件详情",
            "通过关联入口查看进化形态",
            "有对应妆容的套装可通过“查看妆容”打开详情"
          ],
          "en": [
            "Review outfit information and piece collection progress",
            "Click piece images to open piece details",
            "Use related links to explore evolution variants",
            "Open related makeup details from outfits that have matching makeup"
          ]
        },
        "note": {
          "zh": "搭配码部件详情中，点击“所属套装”旁的跳转图标即可打开套装详情。",
          "en": "In decoded piece details, click the link icon beside the outfit name to open outfit details."
        },
        "image": "/images/screenshots/wardrobe-outfit-details.webp",
        "alt": {
          "zh": "套装详情界面截图",
          "en": "Outfit details interface screenshot"
        }
      },
      {
        "id": "wardrobe-item-details",
        "label": {
          "zh": "部件详情",
          "en": "Piece details"
        },
        "title": {
          "zh": "点开部件，继续了解它",
          "en": "Take a closer look at a piece"
        },
        "body": {
          "zh": "点击衣橱部件卡片、套装详情中的部件图片或共鸣记录中的部件图片，打开对应部件详情。 标题旁的来源胶囊方便查看获取途径。",
          "en": "Click a wardrobe piece card, a piece image in outfit details, or a piece image in resonance records to open its details. A source badge beside the title shows how to obtain the piece."
        },
        "points": {
          "zh": [
            "查看部件图片与相关信息",
            "查看关联套装，并继续打开套装详情",
            "搭配码解析的部件详情提供“所属套装”跳转入口"
          ],
          "en": [
            "View the piece image and related information",
            "Explore associated outfits and open outfit details",
            "Decoded piece details include a link beside the outfit name"
          ]
        },
        "note": {
          "zh": "搭配码部件详情中，点击“所属套装”旁的跳转图标即可打开套装详情。",
          "en": "In decoded piece details, click the link icon beside the outfit name to open outfit details."
        },
        "image": "/images/screenshots/wardrobe-item-details.webp",
        "alt": {
          "zh": "部件详情界面截图",
          "en": "Piece details interface screenshot"
        }
      },
      {
        "id": "makeup-catalog",
        "label": {
          "zh": "妆容图鉴",
          "en": "Makeup catalog"
        },
        "title": {
          "zh": "喜欢的妆容，分类慢慢找",
          "en": "Explore makeup by category"
        },
        "body": {
          "zh": "浏览全妆、底妆、眉妆、睫毛、美瞳和唇妆，查找喜欢的妆容与组成部件。",
          "en": "Browse full makeup, foundation, brows, lashes, contacts and lips to find your favorites."
        },
        "points": {
          "zh": [
            "按游戏版本、获取来源和星级筛选",
            "通过名称或 ID 搜索",
            "电脑和手机均可浏览，无需先导入个人档案"
          ],
          "en": [
            "Filter by game version, source and rarity",
            "Search by name or ID",
            "Browse on desktop and mobile without importing personal records"
          ]
        },
        "note": {
          "zh": "从“暖暖档案 → 妆容图鉴”进入。",
          "en": "Open Nikki Archive → Makeup catalog."
        },
        "image": "/images/screenshots/makeup-catalog.webp",
        "alt": {
          "zh": "妆容图鉴",
          "en": "Makeup catalog"
        }
      },
      {
        "id": "makeup-details",
        "label": {
          "zh": "妆容详情",
          "en": "Makeup details"
        },
        "title": {
          "zh": "从全妆，看到每个部件",
          "en": "Explore every part of a makeup look"
        },
        "body": {
          "zh": "查看妆容大图、星级、版本、来源及组成部件，并继续浏览关联全妆与套装。",
          "en": "Inspect makeup images, rarity, version, source and parts, then explore related full makeup and outfits."
        },
        "points": {
          "zh": [
            "切换不同进化形态",
            "点击组成部件查看详情",
            "在关联妆容与套装之间继续跳转"
          ],
          "en": [
            "Switch evolution forms",
            "Open details for individual parts",
            "Navigate between related makeup and outfits"
          ]
        },
        "note": {
          "zh": "共鸣记录、衣橱套装详情及搭配解析也提供关联妆容入口。",
          "en": "Related makeup is also accessible from resonance, wardrobe outfit details and parsed outfit parts."
        },
        "image": "/images/screenshots/makeup-details.webp",
        "alt": {
          "zh": "妆容详情",
          "en": "Makeup details"
        }
      },
      {
        "id": "evolution-animation",
        "label": {
          "zh": "满进动画",
          "en": "Evolution animations"
        },
        "title": {
          "zh": "让喜欢的套装，动起来",
          "en": "See your favorite outfits in motion"
        },
        "body": {
          "zh": "在暖暖档案中浏览套装满进动画，从套装详情也能进入对应视频。",
          "en": "Browse outfit evolution animations in Nikki Archive, or open the matching video from outfit details."
        },
        "points": {
          "zh": [
            "按版本浏览已收录的套装",
            "选择套装后在站内观看",
            "可跳转 B 站观看对应视频"
          ],
          "en": [
            "Browse collected outfits by version",
            "Select an outfit to watch on the page",
            "Open the corresponding video on Bilibili"
          ]
        },
        "note": {
          "zh": "",
          "en": ""
        },
        "image": "/images/screenshots/evolution-animation.webp",
        "alt": {
          "zh": "满进动画界面截图",
          "en": "Evolution animations interface screenshot"
        }
      },
      {
        "id": "archive-background",
        "label": {
          "zh": "背景切换",
          "en": "Backgrounds"
        },
        "title": {
          "zh": "给暖暖档案，换一种心情",
          "en": "Give your archive a fresh look"
        },
        "body": {
          "zh": "在“视图”菜单中选择不同风格的背景，让档案展示更合心意。",
          "en": "Choose a background from View to personalize your archive."
        },
        "points": {
          "zh": [
            "多款背景自由切换",
            "选择后立即生效",
            "自动记住背景偏好"
          ],
          "en": [
            "Choose from multiple backgrounds",
            "Apply your choice immediately",
            "Remember your background preference"
          ]
        },
        "note": {
          "zh": "浅色与深色主题均可使用。",
          "en": "Available with light and dark themes."
        },
        "image": "/images/screenshots/archive-background.webp",
        "alt": {
          "zh": "背景切换",
          "en": "Backgrounds"
        }
      },
      {
        "id": "resonance-pearpal",
        "label": {
          "zh": "手账导入",
          "en": "Whim-Log import"
        },
        "caption": {
          "zh": "从美鸭梨奇想手账导入",
          "en": "Import from Pear-Pal Whim-Log"
        },
        "title": {
          "zh": "从奇想手账，带回你的暖暖档案",
          "en": "Bring your Nikki Archive back from Whim-Log"
        },
        "body": {
          "zh": "选择国服或国际服对应区服，按应用内引导登录并获取手账凭据，预览后选择导入共鸣记录或衣橱数据。",
          "en": "Choose your China or global server and follow the in-app sign-in and credential instructions, then preview and select resonance records or wardrobe data to import."
        },
        "points": {
          "zh": [
            "支持国服和国际服，预览 UID 与数据后确认导入",
            "提供书签、控制台及脚本法操作指引",
            "内置电脑端、安卓端、苹果端和“脚本法手机端”视频教程"
          ],
          "en": [
            "Supports China and global servers; review the UID and data before importing",
            "Instructions for bookmarklets, the console and userscripts",
            "Desktop, Android, iOS and mobile userscript video tutorials in the import dialog"
          ]
        },
        "note": {
          "zh": "脚本法需要支持用户脚本的浏览器（如 Via、X 浏览器），或电脑端的油猴等扩展。复制凭据后返回网站粘贴并预览；确认导入共鸣记录会替换本地共鸣记录，凭据不保存到本地。",
          "en": "The userscript method requires a browser with userscript support, such as Via or X Browser, or a desktop extension such as Tampermonkey. Copy the credentials back to the app and preview the data. Confirming a resonance import replaces local resonance records. Credentials are not saved locally."
        },
        "image": "/images/screenshots/archive-pearpal.webp",
        "alt": {
          "zh": "美鸭梨脚本法导入及视频教程界面截图",
          "en": "Pear-Pal userscript import and video tutorial interface screenshot"
        }
      }
    ]
  },
  {
    "id": "tools",
    "label": {
      "zh": "备份与工具",
      "en": "Backup & tools"
    },
    "views": [
      {
        "id": "redeem-codes",
        "label": {
          "zh": "兑换码与提醒",
          "en": "Redeem codes & notices"
        },
        "title": {
          "zh": "不错过旅途中的小福利",
          "en": "Keep up with little rewards along the way"
        },
        "body": {
          "zh": "查看未过期的兑换码、奖励内容和有效期，一键复制，并记录自己的兑换情况。电脑和手机主页会提示新发现的兑换码。",
          "en": "Browse unexpired codes, rewards and expiry dates, copy codes with one click and track their use. Desktop and mobile home pages highlight newly discovered codes."
        },
        "points": {
          "zh": [
            "从“工具 → 兑换码”打开，手机主页也有快捷入口",
            "按全部、未兑换或已兑换筛选",
            "复制后自动标记为已兑换，也可手动调整"
          ],
          "en": [
            "Open Tools → Redeem codes, or use the mobile home shortcut",
            "Filter by All, Unredeemed or Redeemed",
            "Copying marks a code as redeemed; you can change the mark manually"
          ]
        },
        "note": {
          "zh": "“已兑换”仅是当前浏览器中的使用记录，不代表已在游戏内成功兑换；新码提醒显示在站内，不是后台推送。",
          "en": "Redeemed is a usage mark in the current browser, not confirmation of successful in-game redemption. New-code notices appear within the app, not as background push notifications."
        },
        "image": "/images/screenshots/redeem-codes.webp",
        "alt": {
          "zh": "兑换码窗口：奖励、有效期、复制按钮与兑换标记",
          "en": "Redeem codes with rewards, expiry dates, copy buttons and usage marks"
        },
        "schematicItems": {
          "zh": [
            "奖励与有效期",
            "一键复制",
            "兑换记录",
            "主页新码提醒"
          ],
          "en": [
            "Rewards & expiry",
            "One-click copy",
            "Usage marks",
            "Home-page notices"
          ]
        }
      },
      {
        "id": "avatar-simulator",
        "label": {
          "zh": "头像模拟器",
          "en": "Avatar simulator"
        },
        "title": {
          "zh": "把喜欢的照片，装进暖暖头像框",
          "en": "Frame your favorite photo with Nikki"
        },
        "body": {
          "zh": "从「工具」菜单或手机主页的「头像制作」进入，选择头像框，调整照片取景，还能实时预览动态效果。",
          "en": "Open Avatar simulator from Tools or tap Avatar on the mobile home page. Choose a frame, crop your photo and preview animated effects."
        },
        "points": {
          "zh": [
            "浏览头像框及介绍，预览动态效果",
            "暂停或继续播放头像框动画",
            "拖动、缩放照片，导出 PNG 头像"
          ],
          "en": [
            "Browse frame descriptions and animated previews",
            "Pause or resume frame animations",
            "Position and zoom your photo, then export a PNG"
          ]
        },
        "note": {
          "zh": "导出为静态 PNG 图片；从角色资料进入时，也可应用头像框或下载头像。",
          "en": "Exports are still PNG images. From your character profile, you can also apply a frame or download the avatar."
        },
        "image": "/images/screenshots/avatar-simulator.webp",
        "alt": {
          "zh": "头像模拟器界面截图",
          "en": "Avatar simulator interface screenshot"
        }
      },
      {
        "id": "special-cleanup",
        "label": {
          "zh": "专项清理",
          "en": "Targeted cleanup"
        },
        "caption": {
          "zh": "游戏文件专项清理",
          "en": "Targeted game file cleanup"
        },
        "title": {
          "zh": "清理不需要的游戏文件",
          "en": "Clear game files you no longer need"
        },
        "body": {
          "zh": "授权游戏目录后，按类别清理低画质图片、截图、日志与缓存。",
          "en": "After authorizing the game folder, choose categories of low-quality images, screenshots, logs or caches to clean."
        },
        "points": {
          "zh": [
            "低画质照片与游戏截图",
            "崩溃快照和运行日志",
            "游戏内置浏览器与登录器缓存"
          ],
          "en": [
            "Low-quality photos and game screenshots",
            "Crash snapshots and runtime logs",
            "In-game browser and launcher caches"
          ]
        },
        "note": {
          "zh": "请先核对清理范围。文件将直接删除，不进入回收站，无法恢复。",
          "en": "Check the selection first. Cleanup permanently deletes files without sending them to the recycle bin."
        },
        "image": "/images/screenshots/special-cleanup.webp",
        "alt": {
          "zh": "游戏文件专项清理界面截图",
          "en": "Targeted game file cleanup interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "低画质照片与游戏截图",
            "崩溃快照和运行日志",
            "游戏内置浏览器与登录器缓存"
          ],
          "en": [
            "Low-quality images",
            "Logs",
            "Browser caches"
          ]
        }
      },
      {
        "id": "lucky-times",
        "label": {
          "zh": "抽卡吉时",
          "en": "Lucky times"
        },
        "caption": {
          "zh": "抽卡吉时参考",
          "en": "Lucky pull time reference"
        },
        "title": {
          "zh": "一点旅途中的娱乐参考",
          "en": "A little ritual for your journey"
        },
        "body": {
          "zh": "查看当前版本的抽卡玄学时间表，为共鸣时刻添一点仪式感。",
          "en": "Browse the current-version lucky pull time table as an entertainment reference."
        },
        "points": {
          "zh": [
            "日期、时段、面朝方位与需避开生肖参考",
            "从「工具」菜单或手机主页的「抽卡吉时」打开"
          ],
          "en": [
            "Reference dates, times, facing directions and zodiac signs to avoid",
            "Open from Tools or tap Lucky time on the mobile home page"
          ]
        },
        "note": {
          "zh": "娱乐参考；实际出率仍以游戏概率为准。",
          "en": "For entertainment only. Actual pull rates follow the game probabilities."
        },
        "image": "/images/screenshots/lucky-times.webp",
        "alt": {
          "zh": "抽卡吉时参考界面截图",
          "en": "Lucky pull time reference interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "日期、时段、面朝方位与需避开生肖参考",
            "工具菜单或手机主页"
          ],
          "en": [
            "Dates, times, facing directions and zodiac signs to avoid",
            "Tools or mobile home"
          ]
        }
      },
      {
        "id": "install-app",
        "label": {
          "zh": "安装应用",
          "en": "Install app"
        },
        "title": {
          "zh": "从桌面，直接打开暖立方",
          "en": "Open NikkiCube from your home screen"
        },
        "body": {
          "zh": "在“更多”的“应用维护”分组中选择“安装应用”，按设备指引添加到手机主屏幕或电脑桌面。",
          "en": "Under More, find the App maintenance group and choose Install app. Follow the device guide to add NikkiCube to your home screen or desktop."
        },
        "points": {
          "zh": [
            "支持手机与电脑的安装指引",
            "支持的浏览器可在独立窗口运行",
            "从图标快速返回暖立方"
          ],
          "en": [
            "Installation guides for mobile and desktop",
            "Run in a separate window in supported browsers",
            "Return quickly from the app icon"
          ]
        },
        "note": {
          "zh": "具体安装方式取决于浏览器；安装不会自动备份或同步浏览器数据。",
          "en": "Installation depends on the browser and does not automatically back up or sync browser data."
        },
        "image": "/images/screenshots/install-app.webp",
        "alt": {
          "zh": "安装应用",
          "en": "Install app"
        }
      },
      {
        "id": "directory-backup",
        "label": {
          "zh": "目录自动备份",
          "en": "Folder auto backup"
        },
        "caption": {
          "zh": "电脑自动备份",
          "en": "Desktop auto backup"
        },
        "title": {
          "zh": "把灵感，自动备份到电脑",
          "en": "Automatically back up your inspiration"
        },
        "body": {
          "zh": "在电脑端“数据备份”选择专用空文件夹，按需开启搭配码、家园方案和相机参数的自动备份。",
          "en": "Choose a dedicated empty folder in Data backup on desktop, then enable automatic backups for outfits, home schemes and camera presets."
        },
        "points": {
          "zh": [
            "三个模块分别开关，查看备份状态",
            "数据变化时增量写入目录副本",
            "支持立即备份、检查完整性及从目录恢复"
          ],
          "en": [
            "Enable modules separately and check backup status",
            "Write changes incrementally to the folder copy",
            "Back up now, check integrity or restore from the folder"
          ]
        },
        "note": {
          "zh": "网页运行且目录授权有效时更新。目录保留最新状态，删除也会同步，不保留历史版本；不包含相册原图、共鸣和衣橱。",
          "en": "Updates while the app is running with valid folder access. The copy keeps the latest state, including deletions, without version history. Original photos, resonance and wardrobe are excluded."
        },
        "image": "/images/screenshots/directory-backup.webp",
        "alt": {
          "zh": "电脑自动备份",
          "en": "Desktop auto backup"
        }
      },
      {
        "id": "resonance-cloud",
        "label": {
          "zh": "数据同步",
          "en": "Data sync"
        },
        "caption": {
          "zh": "暖暖档案数据同步",
          "en": "Archive data sync"
        },
        "title": {
          "zh": "换一台设备，档案也能接着用",
          "en": "Keep your archive across devices"
        },
        "body": {
          "zh": "登录同一账号，可单独或一起上传、下载共鸣记录与个人衣橱，在电脑和手机之间手动同步档案数据。",
          "en": "Sign in with the same account to upload or download resonance and wardrobe separately or together across desktop and mobile."
        },
        "points": {
          "zh": [
            "共鸣记录与个人衣橱均支持云端存档",
            "按模块选择上传或下载，确认前核对数据",
            "支持删除云端存档，本地数据不受影响"
          ],
          "en": [
            "Cloud saves for both resonance records and wardrobe",
            "Choose modules to upload or download and review before confirming",
            "Delete cloud saves without affecting local data"
          ]
        },
        "note": {
          "zh": "同步需手动触发，登录及本地修改不会自动上传。",
          "en": "Sync is manual; signing in and local edits do not automatically upload data."
        },
        "image": "/images/screenshots/data-sync.webp",
        "alt": {
          "zh": "暖暖档案数据同步界面截图",
          "en": "Archive data sync interface screenshot"
        },
        "schematicItems": {
          "zh": [
            "共鸣记录与个人衣橱均支持云端存档",
            "按模块选择上传或下载，确认前核对数据",
            "支持删除云端存档，本地数据不受影响"
          ],
          "en": [
            "Cloud saves for resonance and wardrobe",
            "Select modules to sync manually",
            "Delete cloud saves without affecting local data"
          ]
        }
      }
    ]
  }
]
export const showcaseUi = {
  "categoriesLabel": {
    "zh": "功能分类",
    "en": "Feature categories"
  },
  "viewsLabel": {
    "zh": "组内界面",
    "en": "Views in this category"
  },
  "openImage": {
    "zh": "放大查看",
    "en": "View full size"
  },
  "closeImage": {
    "zh": "关闭预览",
    "en": "Close preview"
  },
  "dialogLabel": {
    "zh": "放大查看界面截图",
    "en": "Full-size interface preview"
  }
}
