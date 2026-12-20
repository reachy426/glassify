---
name: glassify-appearance
description: 修改或排查 Glassify 的头像 Appearance 菜单、Themes/Effects/Fonts、Follow System、深浅切换、失焦压暗、Standard/Blur/Blur All、持久化和原生长子菜单。适用于菜单空白、点选收起、打勾颜色不变或打开卡顿。
---

# 原生 Appearance

`Glassify/theme.js` 的 `setupAppearance()` 先于 `start()` 执行。主题与效果先应用，`registerMenu` 再等 `Spicetify.Menu`（300ms，最多重试 100 次）。`createFontsMenu` 仅在菜单就绪时恢复字体。不要把主题初始化绑到 Player、网络请求或重新加载 Spotify。

## 从用户动作追到生效值

| 原生路径（菜单项用英文） | 存储、根状态与优先级 |
| --- | --- |
| Appearance → Themes → Follow System / Light / Dark | `Spicetify.Config.color_scheme` 小写作 base，缺省 `glass-dark`。该 base 用 `glassify:appearance`，其他用 `glassify:appearance:<base>`。值为 `system` 或 `palettes` 的键，不是标签。旧 `light` / `dark` 分别读为 `grok day` / `glass-dark`。 |
| Appearance → Effects → Standard / Blur / Blur All | `glassify:effect`，三种值 `standard/blur/blur-all`，无效值回 Standard。`applyEffect` 设置或移除 `data-glass-effect`，即刻 `syncWindowFocus()`，不依赖下一次 focus 事件。 |
| Appearance → Fonts → 分区 → Reset to Default / 具体字体 | `glassify:font:<id>` 存标签，重置只移除本分区。`--glass-font-<id>` 等映射见 `spicetify-font`。不是按 base 分开。 |

主题决策：先取有效偏好；否则已知非 Glass-dark 基础配色用自身，Glass-dark 或未知 base 回 `system`。`system` 监听 `prefers-color-scheme: light`，浅 Grok Day、深 Glass Dark；手选后移除 change 监听。`Follow System` 的勾表示模式，不给实际解析出的子项额外打勾。**选 Glass Dark 是固定深色，安装 Glass-dark 不是锁深色**。切 CLI 基础色不是全局重置。

`applyAppearance` 选到 base 时移除成对的 inline `--spice-*`/`--spice-rgb-*`，否则从 bundle 覆盖。`data-glass-palette` 仅对非 Glass Dark 存在，`data-glass-light` 独立按主色亮度。无配置端点、晚加载 styles、持久化和重复选择都要能工作。添加色板优先 `glassify-theme`。

## 新增/修复菜单项

1. 沿用唯一 `new Menu.SubMenu("Appearance", [...]).register()`，按现有子树挂项。主题分组由 `isLightPalette` 和插入顺序决定，别另建硬编码 Light/Dark 名单。设置项英文名与 CSS 的 `aria-label` 选择器、`tests/theme.spec.js` 的 `installMenu`/`loadAppearance` 同步。
2. 使用 `Choice extends Menu.Item`。`_render(context)` 克隆原生 React 元素，仅传 `autoClose:false`，保持原生事件、勾和焦点；不拦截全局外部点击。Spotify/Spicetify 升级后优先核实 `Menu.Item._render` 仍返回可克隆元素。不要全局改 Menu.Item、触发点击后重新打开菜单。
3. 叶节点必须是父 `SubMenu` 的**直接子项**。历史空白小白块是自定义滚动容器破坏原生测量/导航。长表只在 `user.css` 的 `[role="menu"]:is(...)` 目标上设 `max-height:min(65vh,32rem)`、`overflow-y:auto` 等；不要包 div、虚拟列表、截断尾部或把外层级联菜单裁掉。
4. 切换回调中重复点击直接返回；变更时只更新旧/新项的 `setState`、本项存储与视觉。不要每次选择重新注册整棵树、预加载所有 FontFace 或清其他偏好。首选项分隔线沿用 `divider`。

## 玻璃与压暗独立

| 模式 | 聚焦 | 失焦 |
| --- | --- | --- |
| Standard（无 effect 属性） | 完整播放器玻璃，导航/侧栏透明；搜索用静态底色 | `data-glass-inactive`，完整条去玻璃，深色压暗 |
| Blur | 完整播放器与导航、侧栏、搜索、菜单等玻璃 | 同 Standard |
| Blur All | 同 Blur | 不设 inactive，玻璃保留，不额外叠加失焦压暗 |

- `document.hasFocus()` 决定失焦，`document.hidden` 决定不可见，两者不是同一状态。Compact 自身不是完整玻璃条。`--content-dim` 深色窄栏 15%、宽栏 25%、失焦 50%；浅色置零仍有宽栏渐变和搜索独立底色。Blur All 不取消原本的资料库遮罩。
- 导航玻璃由 `:root[data-glass-effect]:not([data-glass-inactive])` 下 `.Root__top-container::before` 的单个裁剪层承担。`--library-width/--peek-width/--nav-clearance` 控轮廓，polygon 后接 shape 版本；Cinema 排除。避免逐卡片滤镜和给 Canvas 本体叠 blur。玻璃填色深/浅 40% / 80%。
- 搜索有独立 `::after`，Standard 的分区遮罩和玻璃模式的全屏滤镜不是同层。`--panel-surface` 调右栏背板，不整体压暗文字与视频。调整搜索、弹层与窄账户托盘时核实 `aria-expanded`、`--account-switcher-tray-width`、更新区有无内容和窄窗边界。

## 验收

`sh .agents/skills/glassify-workflow/scripts/test.sh menu`。`installMenu` 只模拟构造、回调和勾选，并不渲染 Spotify React 子菜单；测试通过不能证明能点开。实机从头像进入，分别打开 Light/Dark、Effects、四语界面和歌词、标题和时间，滚至繁体列表底部。连续选两次、重复同项、换分组、点外部关闭、重开查勾选；切失焦/回焦、系统深浅、重启检查偏好。本机试验先记录原设置，验证完按用户要求保留或还原。
