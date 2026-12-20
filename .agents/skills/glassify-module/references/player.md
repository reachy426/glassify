# 播放器与进度

`start → .Root__top-container → .Root__now-playing-bar → .main-nowPlayingBar-nowPlayingBar → setupPlayerMode`。改浮条别改所有 `.progress-bar`；进度、音量和其他 range 外观相似，事件语义不同。`Screenshots/sakanaction.png` 与 `sakanaction-compact.png` 是同一表面对照。

## 模式、尺寸、隐藏

- `glassify:player-mode` 保存用户偏好 `fixed → auto → compact → fixed`；旧 `glassify:player-auto-hide=true` 仅作无有效新值时的回退。播放器 `data-player-mode` 是实时状态。切换按钮 `.glass-player-mode` 在播放键上方，实心、空心、环中点；同步 `title`、`aria-label` 和下一状态。文案根据 `document.documentElement.lang` 中英文切换。
- 宽资料库改变时 `syncLibrary` 临时使用 compact，关闭恢复 `preferred`，不要把临时模式持久化。菜单偏好、播放器模式、浏览器窗口焦点三者彼此独立。
- 完整条几何在 `:root` 的 `--player-width`、`--player-bottom`、`--player-height`。以窗口为中轴，左右 `flex:1 1 0` 分剩余空间；中间为定位锚。不要因展开左栏缩短全尺寸条。改高度或底距时联查搜索最大高度、通知、底部进度、歌词回到当前句按钮、收缩标题位置。
- `auto` 且文档可见时才捕获 passive scroll。只识别主区、右栏、左栏和 `.over-cinema-scroll`，停止 180ms 清 `data-glass-scrolling`。CSS 对悬停、按下、键盘可见焦点豁免；隐藏时 `pointer-events:none`，减少动态效果时关闭浮条过渡。换模式、隐藏文档、卸载都要清计时器与监听。

## Compact 不只是缩小完整条

- `[data-player-mode="compact"]` 隐藏左右组，保留中心跳曲/播放键，组级 `drop-shadow` 和 `::before` 静态径向渐变。`watchPreview` 沿右栏与 NPV 追踪迟到的歌词预览，读 inline `--lyrics-color-background` → `--preview-color`。浅色混 card，预览消失撤销。不能改为整面板实时取色或沿用上首歌。
- `watchCaption` 只在 compact 监听 `.main-nowPlayingBar-left`，取 `now-playing-widget-v2-byline` 与 `context-item-link`，过滤空值后按 `歌手 - 歌名` 拼接。`.glass-track-caption` 用窗口宽度减 64px、居中、过长省略、`aria-hidden`、点击穿透；悬停进度时让位。不要复制一个可点击的播放信息组件。
- 继续用原生 `.playback-bar`，在 compact 贴底跨 `100vw`，提示框在条上方；完整条进度宽度 `min(32vw,340px)` 并有终点小圆点。改容器 transform 或宽高后检查底边仍能从左右两端拖动。

## Tooltip、进度与跳转

1. `attachTooltip` 挂当前播放器内的 `.playback-bar`，跟踪该条 `input[type=range]`。值单位 ms，读 `getAttribute('value')`，不用被播客步长取整的 `.value`。隐藏原生常驻时间；仅 hover 且可见时调用 `Spicetify.Player.formatTime` 格式化当前/总时长，`.prog-tooltip` 横向夹在边界内。它不是按指针坐标预览的时间。
2. `ResizeObserver` 和 `max` 更新根据 DPR、宽度与曲长计算 `--progress-timing`。正常播放 `.x-progressBar-fillColor` 和 `.progress-bar__slider` 平滑前进。换歌、时长变化、倒退、大步 seek、拖动和文档不可见都不应慢慢补间；查 `data-glass-jump`、`data-glass-hidden`、`songchange` 与 `visibilitychange`。
3. 两条进度共存、播放器替换、range 重建时不能重复装 tooltip 或泄漏监听。核对 `stopTiming`、`stopProgress`、`stopCaption`、`stopPreview`、library observer 和移除事件。不要加常驻帧循环。

## 播客、音量与 Connect

- 播客 `[data-testid="control-button-seek-back-15"]` 是单独的非 compact 布局。对称 grid 给 15 秒回退/前进和睡眠定时器留空间；≤880px 缩组距和中心宽度，≤800px 再调音量最小宽度和右侧间距。验 Play 中心，不只看左右按钮数。
- `.main-nowPlayingBar-extraControls` 与 `.volume-bar__slider-container` 控伸缩；音量 `.progress-bar` 要还原相对定位。不要把播放条的绝对定位套到音量，不要缩小拖动命中范围。
- `.main-nowPlayingBar-container > .encore-bright-accent-set:has(> button > [aria-live="polite"])` 去整条色带、文字沿用原高亮色；容器穿透，按钮仍能点。`aria-live` 保留。不要按设备名称匹配。`Hide in this playlist` 有独立隐藏规则，别误伤喜欢/收藏。
- `.notistack-SnackbarContainer` 在完整播放器上方留 12px；`[role="alert"] > .encore-light-theme` 用当前 palette。检查深浅主题和点击通知动作。

回归：`player` 测迟到 API、替换、跳转、预览移除、宽栏恢复、窄窗播客，`layout` 测宽栏、搜索与遮挡。另在实机确认模式按钮、收藏、音量、Connect、长标题、hover 和键盘能操作。没有对应真实设备时不要宣称验证了跨设备播放。
