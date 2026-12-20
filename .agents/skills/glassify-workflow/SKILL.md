---
name: glassify-workflow
description: Glassify 开发、安装、验证与发布流程。用于 Spicetify 找不到主题、apply 不生效、工作树选错、Spotify 实体测试、Playwright 定向回归、截图、双语文档、分支与安全交付。区分验证、应用、提交和推送。
---

# Glassify 工作流

## 1. 确定哪份代码会生效

在目标仓库执行。先看请求：问问题只读；试用不等于发布；推送、切工作树、重启客户端或覆盖本地定制都要在请求范围内。

```sh
git worktree list
git status -sb
spicetify config current_theme
spicetify config color_scheme
spicetify path -s folder
```

- 产品 `main`；`blurred` / `blur-all` 仅测试。Main 已支持三种玻璃模式，不为换效果切分支。`solarized` 已并入，名字相近的目录可能停在旧 detached HEAD。当前目录不是 main 时使用 `git worktree list` 给出的路径；不要强切别人的工作树。
- `spicetify path -s folder` 和仓库 `Glassify/` 分别用 `cd ... && pwd -P` 比实际路径。`Glassify-main` 可以是指向 main 的链接；`Glassify` 不保证是它。安装名等于 **Themes 下的目录名**；`Glass-dark` 是 `color.ini` 中的基础色，不是目录或菜单标签。Ghostty 只提供配色源，绝不是安装目录。
- 配置不确定时用 `spicetify path userdata` 看目标 `Themes/`。内层目录必须直接包含 `theme.js`、`user.css`、`color.ini`，避免 `Glassify/Glassify/`。若为复制安装先比较差异、保护本地修改与 `assets/`，不要覆盖链接源或编辑打包后的 xpui 文件。

## 2. 选最短验证路径

| 工作 | 技能 | 测试组 |
| --- | --- | --- |
| 布局、资料库、搜索、头图、播放器、Canvas | `glassify-module` | `layout` / `artwork` / `player` / `canvas` |
| 加字体、按区域还原、混排 | `spicetify-font` | `font`；语言逻辑加 `lyrics` |
| 取色、全屏和翻译 | `glassify-lyrics` | `lyrics`；改播放器光晕加 `player` |
| 主题导入 / 校验 | `glassify-theme` | `theme` 和离线色表校验 |
| 原生菜单、玻璃、初始化 | `glassify-appearance` | `menu` / `startup`；涉及裁剪加 `canvas` |
| 性能对比、监听器生命周期 | `glassify-performance` | 只选被影响模块，另做同条件测量 |

从有 `.agents/skills` 的仓库根调用 [test.sh](scripts/test.sh)，可组合去重。只用已有依赖，不安装、不应用主题。脚本优先使用目标 `tests/node_modules`，若缺失可从同一仓库主工作树取锁定版本，运行的仍是目标工作树的用例。`--list` 仅列出，不算通过。

```sh
sh .agents/skills/glassify-workflow/scripts/test.sh canvas --list
sh .agents/skills/glassify-workflow/scripts/test.sh font lyrics
```

测试入口 `tests/package.json`，Node.js ≥20。新检出且要跑测试时，在 `tests/` 安装 `npm ci`，若缺 Chromium 再 `npx playwright install chromium`。也可在 `tests/` 直接 `npm test -- --grep 'wide library|compact color'`。发布主题本身不需要 Node 依赖。改公共路径时查 `tests/theme.spec.js` 对其他消费者的断言；不要用全量重跑代替定位，不能把菜单夹具当实际 Spotify。

## 3. 本机应用与实机验证

- 已装正确主题只需同步必要文件。首次安装按 `README.zh-CN.md`：将内层主题放入 `Themes`，用实际文件夹名设置 `current_theme`，确认 `inject_css 1 replace_colors 1 inject_theme_js 1`。缺备份且客户端明确提示时才 `spicetify backup apply`。基础色不存在才考虑 `spicetify config color_scheme Glass-dark`，不随意清偏好。
- `spicetify apply -n` 更新磁盘而不重启；**不证明当前进程已加载**。`spicetify apply` 可能中断播放。先记录播放/暂停、当前选择、视图、临时修改的音量与进度。用户要不中断时等自然重启；要实体测试时用真实菜单和控件。不要替用户切歌、改播放设备或上报私有内容。
- 菜单缺失：核对安装路径、注入开关、实际加载的 theme.js、脚本错误、`Spicetify.Menu` 和 `registerMenu`。能勾但界面没变：核对 base 与选择、`document.documentElement` 的 `data-glass-*`、inline 和 computed 的 `--spice-main` / `--spice-rgb-main`。仅播放器未挂载另查 `start` 的 API 守卫。
- DOM 排查优先 Spotify DevTools 或已获授权的本地界面工具。检查实际可见节点、祖先、Computed、伪元素、边界和点击命中。若必须临时启用调试，只绑定本机、使用临时端口，结束后恢复普通启动。只读所需的 `glassify:*` 键，不导出整个存储；不要注入假菜单、写入状态或截图伪造成功。
- 至少做一次真实交互：按钮可点、键盘可达、切换后实效、有无布局变化、切回/重开正确。截图裁切不完整时看完整应用窗口。实机不可用则明确浏览器覆盖和未验证项。只恢复为验证而临时改变的状态，不覆盖用户随后主动做的选择。

## 4. 文档和交付

- 中英文同步。`README.md`、`README.zh-CN.md` 保持主图 → main 手动安装 → Agent prompt → 图例与链接；不要重新堆 CLI 色表、测试分支安装或历史性能数字。用户提供的新主图用原图，旧图若仍有说明价值移到图库；旧版菜单标为历史。`Screenshots/` 文件名大小写、链接、图片顺序与说明要一起核对。
- `GUIDE*.md` 放操作与排错；`INSTALL.md` 放字体和配色定制、New York 本机例外；`PALETTES.md` 放配色表、排行证据和基础色。仍有用的长说明移入合适文件并保留反向链接。不要分发本机字体、临时截图、存储、调试端口或测试产物。
- 只交付本次改动。用户要求“先试再决定”时等选择，不把旧对话的推送当本轮授权。明确要求推送才提交指定分支并正常 push，报告目标和结果，拒绝时先查分歧，不强推。区分「测试通过」「写入磁盘」「实机已加载」「远程已更新」。

## 历史定位（不是当前默认）

- `39feefd` 原始 Glassify；`4edcf29`、`2acb0ab`、`cc21f4d` 导航合并与焦点试验；`12ff052`、`44582ab`、`729ba8a` 低开销播放、观察器、浏览器回归与主推版本。旧 `low-cost` 不是现用分支。
- `881c8bd` 播客与搜索，`3b58da8` 收缩标题；`94bb534`、`b59ef0c` 旧基准。`1bf6711` 全屏独立挂载。`1b2743b` 合并 Solarized 历史，`a50cfb8` 统一色板/歌词底色，`de36998` 头图，`141b3c6` 修切换失效和直角接缝。
- `ac41a35`、`039cf46` 是 Apple 字体试验，不能据此推断今天的默认。`b305438` 原生 Appearance 效果与分区字体，`911f865` Top 50 与移除全局 UI 识别，`09f01f5` 深浅分组、连续试选与文档拆分。`7b60818` NIKI 主图，`b75a439` 当前句强调色。需要追溯时用相应提交与当前调用方做窄范围对照。
