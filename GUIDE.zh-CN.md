# Glassify 使用指南

[返回主页](README.zh-CN.md) · [English](GUIDE.md) · [自定义字体和配色](INSTALL.md#添加字体和配色) · [更新与排查](#更新与排查)

## 外观设置

打开 **头像 → Appearance**。选项立即生效并保存，菜单保持展开。可以连续试选，比较完点击菜单外部关闭。

| 菜单 | 用法 |
| --- | --- |
| **Themes → Follow System** | 跟随系统：浅色用 Grok Day，深色用 Glass Dark。 |
| **Themes → Light / Dark** | 52 套浅色、58 套深色。[查看色值和排行](PALETTES.md) |
| **Dynamic Dark / Dynamic Light** | 位于 Themes 顶层。背景、面板与强调色由当前专辑色生成色阶，歌词为纵向渐变底色，随歌曲变化。 |
| **Pure White / OLED Black** | 纯白或纯黑背景。歌词和收缩控制栏不取专辑色，封面与 Canvas 保留原色。 |
| **Effects → Standard** | 默认仅完整播放栏使用玻璃，导航栏和侧栏透明。 |
| **Effects → Blur** | 导航栏、侧栏、搜索和菜单也使用玻璃，切换到其他应用后关闭。 |
| **Effects → Blur All** | 切换到其他应用后仍保留玻璃，不额外压暗页面。 |

配色与玻璃效果独立。Standard 和 Blur 在窗口失焦时会压暗深色界面，浅色界面不变。`blurred` 和 `blur-all` 是测试分支，使用上述效果不需要另行安装。

## 字体与歌词

在 **Appearance → Lyrics** 下选择 **Fullscreen Lyrics**（全屏歌词）或 **Sidebar Lyrics**（右栏歌词）设置行距。两处独立保存 **Default (0.6em)**、**Medium (0.3em)** 或 **Compact (0.25em)**，间奏保留原生留白。

在 **Appearance → Fonts** 中选择使用区域，再选择字体。**Reset to Default** 只重置该区域。

**All Sections** 一次替换全部十项字体选择，之后仍可单独修改各区域：

- **IBM Plex Sans**：简中、繁中、日文分别用 SC、TC、JP。行距更紧凑，字号不变。
- **Sarasa UI**：英文和数字使用 SC 的西文字形，简中、繁中、日文分别用 SC、TC、J。
- **Spotify Default**：恢复 Spotify 界面和歌词字体。歌词分区的 **Reset to Default** 则恢复 Glassify 的歌词字体。

- **Interface / Lyrics**：界面和歌词的英文、简体、繁体、日文可以分别设置。想让中日文字形风格接近，可以分别试用 Sarasa UI SC、TC、J。
- **Album & Playlist Titles / Times & Track Numbers**：分别控制专辑与歌单大标题、时间与曲目序号。
- 界面默认使用 Spotify 字体，按 Spotify 的语言标记选择对应字形。未标记的曲名继承界面语言，不扫描文字猜测语种。
- 歌词会识别假名和简繁用字。中文默认优先使用 Songti SC，日文优先使用 GenRyuMin2 JP，英文使用系统界面字体。
- 英文界面、标题和英文歌词可选 **Geist**。时间和曲目序号（**Times & Track Numbers**）还可选 **Geist Mono**。
- [IBM Plex](https://github.com/IBM/plex) 的 Sans SC、TC、JP 分别在简中、繁中、日文菜单中。其他字族（含 Mono 和 Math）可在英文界面、英文歌词、标题、时间和曲目序号中选择。
- 全屏歌词原文统一字号，字重 700。已唱歌词使用 Spotify 默认不透明度，当前句为 100%，未唱为 96%，手动滚动时保持不变。点击 **Sync** 恢复跟唱。

字体需安装在本机。选中后看不到变化时，先核对字体家族名和字重，再重启 Spotify。未列出的字体见[添加方法](INSTALL.md#添加字体和配色)。macOS 用户也可[启用 New York](INSTALL.md#new-york)。

### 全屏歌词中文翻译

可选的本机助手仅支持 macOS，需要 Node.js 20 以上（含 20）和 npm。默认在日、韩语原文下以原文字号的 25% 显示中文，跟随所选中文歌词字体，字重 500。逐句优先采用 Spotify 已显示的中文，再查本机存档，最后才按设置联网补译缺句。短句可能识别不准。普通歌词和右栏不变。

助手将成功的模型译文和原文指纹保存在 `~/Library/Application Support/Glassify/Translations/<曲目 ID>.json`，曲目 ID 不发给模型。重启后或关闭联网时仍能复用。**Test Translation…** 显示各来源的行数。删除某首歌的文件即可清除对应存档，重新补译可能产生费用。

联网时按原曲顺序合并缺句，以编号纯文本一次发送，重复句只译一次。每次最多 160 句或 6000 字符，超出时分段；之后才加载的歌词可能需要另发请求。时间标签不发送给模型，播放和高亮仍由 Spotify 控制。

1. 在仓库根目录运行 `cd companion`，首次运行 `npm ci --ignore-scripts`，再用 `npm start` 启动助手。保持前台运行，按 `Ctrl+C` 停止，不会自动重启。
2. 另开终端进入同一 `companion` 目录，运行 `npm run pair`。勾选 **Appearance → Lyrics → Chinese Translation**，按提示粘贴刚复制的配对令牌，不要粘贴 API 密钥。Spotify 需要能访问 `127.0.0.1:43827`。
3. 点击 **Open Translation Settings…** 打开 `~/Library/Application Support/Glassify/translation.jsonc`。修改语种或排版后保存，关掉再打开翻译开关即可重读。
4. **Test Translation…** 检查连接、开关、联网状态和全屏译文行数，不调用模型。`excludeLanguages` 中保留代码表示跳过，在行首加 `//` 表示允许翻译：韩文 `ko`、日文 `ja`、英文 `en`、法文 `fr`。默认跳过英文和法文。

**默认不联网补译。** 原文会传给本机助手。仅在有权将符合条件的原文发给指定服务、接受可能的费用并确认模型可用后，才将 `online.enabled` 改为 `true`。DeepSeek 预设（`deepseek-flash`）优先读取助手进程的环境变量 `DEEPSEEK_API_KEY`，其次查找 macOS 钥匙串。可在“钥匙串访问”中新建密码项目，名称填 `Glassify Lyrics`，账户填 `deepseek@https://api.deepseek.com`，密码填 API 密钥。不要把密钥写入设置文件。其他服务见[配置示例](companion/translation.example.jsonc)。

## 播放栏与资料库

点击播放键上方的圆点循环切换：**固定**（实心点）常驻显示；**自动隐藏**（空心环）在滚动时隐藏，停止后恢复；**收缩**（环中点）只显示控件和曲目信息。鼠标移到播放控件上，歌名会暂时换成音量条。拖动调节音量，也可用 Tab 聚焦后按方向键微调。窗口底边仍是播放进度条。

**收缩**时，将鼠标移到窗口右下角，或用 Tab 聚焦，即可显示 Spotify 当前提供的随机播放、歌词和收藏按钮。
全屏歌词下，随机播放移到左下角，与收藏左右对称；右侧原位置改为迷你播放器入口。

Spotify **Mini Player** 在方形封面顶部显示当前一句歌词，底部常显「歌手 - 歌名」和进度条。移入窗口显示播放控件。点击左侧扬声器可静音或恢复声音，在图标上滚动可调节音量。没有同步歌词时，会尝试跟随 Spotify 歌词面板高亮的原文。视频和矮条模式保留原生画面。无需启动翻译助手。

在迷你播放器设置中开启 **Queue**，播放队列会在方形封面下方展开。向下拉长窗口可显示更多曲目，列表可独立滚动，封面和按钮大小不变。

**《more than words》的三种歌词视图**（Spotify 桌面版，macOS）

迷你播放器：当前一句显示在封面顶部，进度条紧贴底边。

![迷你播放器中的日文歌词](Screenshots/mini-player-lyrics.webp)

艺人页：右栏高亮当前歌词，收缩播放栏位于底部中央。

![羊文学艺人页、右栏歌词和收缩播放栏](Screenshots/hitsujibungaku-sidebar.webp)

全屏歌词：开启中文翻译后，译文以小字显示在每句原文下方。

![全屏日文歌词和逐句中文翻译](Screenshots/hitsujibungaku-translation.webp)

| 后退键旁的侧栏按钮 | 操作 |
| --- | --- |
| 左击 | 显示或隐藏封面窄栏。 |
| 右击，或聚焦后按 Shift+Enter | 显示或隐藏完整资料库。展开时播放栏临时收缩，关闭后恢复手动选择。 |

进入歌单、专辑或艺人页时左栏自动隐藏。窗口宽度达到 960 CSS 像素时，最近搜索可分两列显示。

## 正在播放

拖动右侧面板边缘调整宽度，Canvas 铺满面板但不超出窗口。静音循环视频滚出视野、面板收起或窗口最小化时会暂停；重新可见且歌曲仍在播放时继续。大图模式下点击唱片图标显示封面，再点一次返回浏览。

## 更新与排查

- **更新主题**：用 `spicetify path -s folder` 找到当前主题目录。备份自定义内容后，从 [main 压缩包](https://github.com/reachy426/glassify/archive/refs/heads/main.zip) 一起更新 `color.ini`、`theme.js` 和 `user.css`，保留本机的 `assets`，再运行 `spicetify apply`。不想立即中断播放可用 `spicetify apply -n`，稍后重启。
- **首次提示需要备份**：将安装步骤中的最后一条命令换为 `spicetify backup apply`。
- **看不到 Appearance**：运行 `spicetify config current_theme`。输出应与 `Themes` 下的文件夹名相同，三个主题文件须直接放在该目录下。确认脚本注入已启用：`spicetify config inject_theme_js 1`，然后运行 `spicetify apply`。
- **提示找不到配色**：按[基础配色说明](PALETTES.md#base-palette)恢复，再在菜单中选择想用的配色。
