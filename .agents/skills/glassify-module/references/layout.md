# 窗口、导航、封面和右栏

路径均相对 `Glassify/user.css`，函数在 `Glassify/theme.js`。先用截图判区域，再核对控件当前可见状态，不要从图片像素反推固定窗口宽度。

## 交通灯、顶栏、主内容

- `.global-nav .Root__top-container` 定义 grid，`--main-gap` 是外间距（10px）。`.Root__globalNav` 横跨窗口；主视图跨左栏区域，资料库覆盖正文而不挤走正文。普通内容 `padding-top` 用 `--nav-clearance`，有 banner 的页面例外。
- macOS 非全屏交通灯不随 Spotify 缩放。`--zoom-level` 反向补偿左留白、`--titlebar-offset` 和 `--nav-clearance`；顶栏常规高度 `--nav-height` 是另一量。别把单一缩放下的交通灯中心当所有窗口的固定 CSS 值。检查小窗、不同缩放、普通全屏和 Cinema 四种状态。
- 滚动后的渐变由两处 `[data-overlayscrollbars-viewport]` 的 `container-type: scroll-state` 和 `@container scroll-state(scrollable: top)` 触发；`::before` sticky，负 margin 抵消占位。主区宽资料库打开时不叠加普通顶遮罩；右栏取 `--panel-surface`。别添加每帧测量。
- 首页 `.search-searchCategory-contentArea` 上的筛选层用 `--library-width` 避让，内容本身不横移；曲目表头和 `[data-testid="episode"]` 的 tablist 避让 `--nav-clearance + --nav-height`。播客章节/描述重叠先看吸顶位置和底色，再看 z-index。顶栏播放图标独用 `--spice-header-play`，不要替换所有 Play。

## 左栏三态

`setupLibrary` 把 `.glass-library-toggle` 插入 `.main-globalNav-historyButtons`。普通点击切窄栏/隐藏，右击或 Shift+点击（含 Shift+Enter）切宽栏/隐藏。通过原生 `.main-yourLibraryX-collapseButton button` 切宽窄，`sidebar.hidden` 控整列。`ResizeObserver` 用实际 `offsetWidth` 更新 `--library-width` 和宽态 `data-library-open`（≥121px）；这是状态判据，不是目标宽度。`aria-expanded` 表可见，不等于宽态。

- 只换窄栏封面/间距：看 `.Root__nav-bar:has(.main-yourLibraryX-headerIsCollapsed)` 和 `listRow`。保留封面与轻阴影，勿误删左栏 DOM。
- 宽栏：左渐变从窗口边缘起，`::before` 不接收点击。深浅、失焦、右栏背板差异见 `glassify-appearance`。自动收缩播放器不写回用户模式。
- `routes.listen` 仅变更 `pathname` 且进入 `/playlist/<id>`、`/artist/<id>`、`/album/<id>` 时隐藏；首页刷新、查询参数变化不应误关。工具栏被替换后只应有一个按钮和一条有效监听。视觉参照 `Screenshots/cover-rail.png`、`library.png`。

## 搜索与点击穿透

- `.main-globalNav-searchContainer` 固定居中，与播放栏共用窗口中轴。输入框用 `::after` 做底线；`::placeholder` 和 `.main-globalNav-searchInputTextWrapper` 是两处提示，不能只隐藏一个。Home 的路径与缩放在搜索容器中的 `.main-globalNav-navLink`。
- `#search-dropdown` 是全屏居中网格，外层 `pointer-events:none`，实际 `.main-actionBar-ActionBarContainer` 可点击。`zoom` 抵消导航缩放，最大高度要避开播放栏。≥960 CSS px 且存在多行才两列，左到右逐行排列；检查 959、960、1280 和单项、空列表。
- `aria-expanded=true` 触发底色或模糊；遮挡层、伪元素都不应截获历史按钮、Home、头像、结果、播放器或外部关闭点击。视觉参照 `Screenshots/search.png`。

## 封面伸展到操作栏

`watchArtwork` 同时识别 `[data-testid="entity-header"]` 后的兄弟操作栏（专辑）和紧邻包装里的操作栏（歌单）。`ResizeObserver` 读两个 border box，在 `.main-view-container` 写 `--artwork-height`（总高）和 `--artwork-actions`（操作行高）。拖右栏或按钮换行都必须跟着变；卸载清变量。不靠固定像素或挪动列表填缝。

1. **有 banner**：`.before-scroll-node [data-testid="background-image"]` 及父层，高度跟总高；图片 `center / cover`，不拉伸。保留首图，移除重复的 overscroll 与采样色洗层。
2. **无 banner 的专辑/歌单**：`watchCover` 取加载成功的原图 `currentSrc` → `--glass-cover`、`data-glass-cover`，`entity-header::before` 向上延伸至导航、向下至操作行。保留可点击方形封面；换图、加载失败、换页时撤销旧背景。榜单和已点赞歌单同样检查。
3. **无 banner 的艺人**：标题里首个空层提供底色，`--background-base` 回退 `--spice-main`；遮罩连到操作行。标题及媒体文字白字轻阴影，普通正文不加；操作区非播放按键继承白色，已选状态用 `--spice-button-active`。

对照 `Screenshots/niki.png`、`husbands.png`、`grok-day-liked-songs.png`、`playlist.png`。看初始、图片迟到、滚动前后、两种主题、右栏大小改变和标题可读性。曾经只补标题层会在播放/关注行留下白带。

## Now Playing 与 Canvas

- `.Root__right-sidebar` 加载后 `maximizePanel` 通过受控 `input[type=range]` 的原生 max 和冒泡 input 让初始宽度与手柄一致。以后允许拖动；不要每次 Resize 都推到最大。收起 `.Root__right-sidebar-peek:not(.Root__right-sidebar-expanded)` 仅留 `--peek-width`，不是视频宽度。
- **上下接缝**有两层：主题原有圆角与 Spotify 的 `[data-npv-root]::after` 阴影。`#Desktop_PanelContainer_Id` 仅给非 NPV/Canvas 面板圆角；NPV 外框、通向 Canvas 的包装和视频为直角，单独清根伪元素阴影。`[data-canvas-surface]` 用 `overflow:clip`，视频 `object-fit:cover`；保留原生尺寸、应用边界、面板裁剪和内部卡片圆角。不要给所有后代去圆角、用 100vw 视频或额外负边距盖缝。
- **拖动冲突**：`.LayoutResizer__inline-start` 与主区竖滚动条交界。缩细 `.os-scrollbar-handle` 用 mask，不能缩小命中区。分别测滚动条 hover/拖动和侧栏 resize。
- **关灯**：`--panel-surface` 只染右栏背板和嵌套 viewport；不要给视频、卡片、文字整体加 opacity 或 filter。**播放暂停**是另一条路径：`watchCanvas` 只看 NPV 中静音 `video[loop][playsinline]`，排除带控件和画中画；离屏、面板隐藏或文档不可见时仅记录并暂停原来正在播的源。重新可见、仍为同一源且 PlayerAPI 未暂停才能恢复。不要重启手动暂停的视频或播客。
- 验证无 Canvas → 播放 → 移除三阶段，深浅、Blur 和 Blur All 下右栏上下角、视频比例、应用边界和卡片；对照 `Screenshots/sakanaction-compact.png`。再测滚出/返回、收起/展开、暂停时返回、带控件视频不受影响。
