---
name: glassify-performance
description: 诊断 Glassify 专属的性能问题，定位玻璃效果、菜单、歌词、动态配色、收缩播放栏和 Canvas 的开销。用于对比 Spotify 原生与 Glassify Standard、Blur、Blur All 的 CPU、内存、滚动及失焦表现。
---

# 性能诊断

先分清是要求解释、测量还是修改。只问“是否有开销”就给代码路径、频率和未知量，不自行关效果、改字体、切换客户端或把旧基准当今天的实测。

通用 CSS 渲染、强制布局和订阅生命周期审计见 `spicetify-perf`。以下路径针对 Glassify。

## 症状 → 首查路径

| 症状 | 看哪里 | 保留的约束 |
| --- | --- | --- |
| 滚动歌单 CPU 高 | `watchSlot`、`watchLyricLanguage`、`@container scroll-state` | 界面只用 Spotify `lang`，不要恢复全页文字扫描。歌词检测局限于各根，逐词整行合并；不随高亮 class 重扫。 |
| 菜单打开卡或消失 | `createFontsMenu` 的 `faces`、`Choice`、原生 `[role=menu]` | 迟加载本地切体、复用原生菜单、只改两个勾。不要给每项预览字体、用多层包装虚拟化或截断列表。 |
| 歌词切歌后占用升高 | `watchLyricLanguage`、`watchLyricBrowsing`、`--lyrics-color-*` | 歌词颜色由 CSS 覆盖。检查更换歌词根时的解绑，以及普通、侧栏和全屏共存时各自的触发频率。 |
| 动态配色随切歌出现卡顿或内存增长 | `albumSeed`、`seedCache`、`applyDynamic`、`writeTokens` | 对比动态与静态主题。分开测取色等待、根变量更新后的样式重算和缓存增长；检查快速切歌时旧请求是否覆盖新结果。 |
| 静止播放仍持续绘制 | `attachTooltip`, `--progress-timing`, `data-glass-hidden` | 进度跟原生 range；hover 才格式化时间；跳转不补间，不再起定时拉取 Player 或独立 rAF。 |
| 收缩比完整条贵 | `watchCaption`、`watchPreview`、`[data-player-mode="compact"]::before` | 只在 compact 装观察器，切出要断；静态光晕、组级阴影，不给每个图标或文字叠多层滤镜。 |
| 失焦或遮住后仍耗电 | `syncWindowFocus`、`applyEffect`、`watchCanvas` | blur 不等于 hidden。Blur All 失焦留玻璃是约定；只暂停离屏且符合条件的 Canvas，不控制播客/画中画。 |
| 拖右栏卡顿、内存持续上涨 | `watchArtwork`, `watchCover`, `maximizePanel`, `ResizeObserver` 的 cleanup | 只在头部/操作栏尺寸变化时更新变量，旧图片解绑 load/error；原生 max 初始化一次。可见帧不要重复写几何再强读。 |

排查替换节点：`watchSlot` 等待匹配时可能看子树；命中后仅看祖先链。核对 `direct` 与真实层级、父节点替换、清理函数调用次数、事件引用是否相同；检查 `routes.listen` 的 unsubscribe、Mutation/Resize/IntersectionObserver、scroll/visibility、songchange 与 timer。别为“优化”加轮询、强制 GC 或永久合成层。

## 如何比较

1. 比较玻璃强度用同一 `main` 的 **Effects**，不是三个不同年代的分支。比较原生必须另取相同版本、确认无主题与扩展干扰的 Spotify 对照。Standard 仍有主题，不能叫 stock；原生与主题差值可能包含 Spicetify 自身。不要为了基准在用户常用安装上擅自 `restore`。
2. 同一设备、版本、窗口 CSS 尺寸/缩放、曲目与媒体种类、位置、音量、主题、前后台、资料库宽度和缓存条件。先预热，交错 A/B 顺序，一次只改变一个变量。CPU、内存和卡顿分开看；没有数据只报静态判断。不要用 mock HTML 推断真实视频解码或合成成本。
3. 选与改动有关的短场景：前台静止播放、切其他应用但仍可见、最小化、搜索展开、往返滚动、菜单首次/再次展开、普通/全屏歌词共存、Canvas 可见/离屏。记下样本数、时长和中位数；对照前后恢复临时更改。若用户要求不改行为，只做观察。
4. 历史基准口径可从 `b59ef0c:README.md` 查：1056×672 CSS px 首页、左窄栏、右收起、无视频、同曲静音，30 条最近搜索，滚动每秒下上各 780px。完整/收缩对比表用两轮各两个一秒样本；另一次 stock 比较轮数不同，不混算。旧的 25% 是当时的前台 CPU 目标而非保证值。

## 证据和解释

- macOS 活动监视器或 `ps -axo pid=,ppid=,%cpu=,rss=,comm=`：按主应用与 Helper 的实际路径核对进程树，只汇总 Spotify 主进程和相关 renderer/GPU/helper，不用包含脚本本身的模糊 grep。CPU 100% 约为一个核心；瞬时 `ps` 不是精确区间采样。相减用百分点。
- 总 RSS 是进程驻留量之和，可能双计共享页，不是主题独占内存。要定位增长，分进程看 physical footprint、JS heap、DOM/Detached nodes、媒体缓冲和 GPU。多轮往返同一页面，待稳定后看是否有持续增长和保留链，再判断泄漏。
- 卡顿用 Performance trace 看事件到绘制、样式/布局、paint、合成、长任务与丢帧。rAF 回调次数不等于显示帧率，JS 微基准也不等于整体 CPU。不要比较不同播放状态下的单次峰值。
- 输出：`场景 | 基线 | 修改后 | 差值 | 样本/限制`，另列不变的交互和实际验证。用 `glassify-workflow` 的定向测试覆盖修改路径；性能收益不能以画布溢出、按钮失效、字形跳变或遮挡为代价。
