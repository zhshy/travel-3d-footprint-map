---
name: travel-3d-footprint-map
description: 制作、扩充或验证单文件离线可交互的 3D 旅行足迹地图（Three.js r186 + ACES 色调映射 + Bloom 后处理）：从照片 GPS/EXIF、世界迷雾瓦片、真实 DEM 与城市小地图生成可回放的行程页，包含 hike-3d-map 风格四层贴地足迹飘带、随拍摄时间切换且挂在小人头顶的明信片与横向影像画廊、海拔剖面时间轴、纯净欣赏、像素小人、跟随近景、触屏手势、tree.js 雪松/白桦森林。Use when the user asks to 制作/复刻/生成/修改/验证 3D 旅行足迹地图、照片足迹地图、真实地形行程回放页、hike-3d-map 风格地图、旅行回忆 3D 地图、城市小地图、明信片地图。
agent_created: true
---

# 3D 旅行足迹地图（单文件离线版）

## 这个技能产出什么

一个 **5–9 MB 的单文件 HTML**，`file://` 直接打开、零外部请求、0 JS 报错，包含：

- **真实地形主场景**：Three.js r186 + 真实 DEM（AWS Terrarium）+ 贴图 + 程序化森林（tree.js）；可旋转/缩放/平移。
- **画质管线（P0）**：ACES 色调映射 + `EffectComposer → RenderPass → UnrealBloomPass → OutputPass`；金色飘带/端点有适度辉光，雪面不过曝；`?fx=0` 可关闭后处理做对比（色调映射保留）。
- **四层贴地足迹飘带**（hike-3d-map 风格）：`#533824` 深棕外边 → `#fff2ca` 米白描边 → `#ffb94b` 琥珀金 → `#fb7128` 橙红已走（`drawRange` 随回放推进）；起终点圆点/方点；未经过的河湖/城市蓝点。
- **照片系统**：暗金呼吸光点 → 单张明信片（放大版，约 256px 基础宽，**挂在小人头顶上方**）；主地图「每小时 1 张」、城市小地图「每 10 分钟 1 张」；横向影像画廊默认打开，明信片切换时焦点居中跟随；画廊/明信片自动避让浮层。
- **回放与跟随**：时间轴、播放/倍速、跟随小人（默认进入即跟随，停在起点）、海拔剖面时间轴（DEM 采样 + 照片点 + 步速分段条）、5 个城市小地图（每城真实 DEM/贴图/森林/路线/照片点）。
- **交互增强**：步速分段与最长停留、纯净欣赏（H/Esc/双击）、跟随近景（立体示意 + 实拍对照 + 定位）、像素小人（入场探头挥手/行走/举相机/坐下/停留，造型可配置）、触屏单指平移 / 双指转动+缩放、桌面鼠标拖拽旋转 / Shift 平移 / 滚轮缩放。

参考成品：`F:/huawei-health-data-分析/东北线_3D足迹地图.html`（2026-02-12～22 东北线，6 站、58 张主选片 + 43 张城市扩充片、5 个城市小地图、7.15 MB）。

## 工作流（按顺序执行，过 gate 再进入下一步）

0. **定范围**：确定行程起点/终点时刻（含时区，统一 +08:00）、站点顺序与停留时段、移动段、需要做小地图的城市、可用素材来源。生成 `stops`、`phases`。
1. **备数据**：按 `references/data-sources.md` 取：
   - 照片元数据（iCloud 照片 GPS / 夸克网盘 Nikon EXIF / 相册）；
   - 世界迷雾瓦片（可选，决定足迹与路线）；
   - DEM（`scripts/build_dem_grid.py`）、地形贴图、树点、河湖/城市/标签；
   - 城市范围与路线。
2. **选照片**：主地图按 `站点×小时` 最多 1 张（优先 Nikon/更新 iPhone）；城市小地图按 `城市范围×10 分钟` 补片到 `DATA.cityPhotos`；缩略图长边 460px JPEG 内嵌；**绝不伪造 GPS**，无 GPS 的用事件/站点坐标并在清单里注明。可先用 `scripts/select_photos.py` 做桶选片。
3. **建城市 3D 数据**：每城 bbox、z11 DEM、贴图、1500 树点、迷雾路线、地标标签、`photos` 索引（统一索引进 `PHOTO(i)`）、`dates` 文案。详见 `references/workflow.md` 第 5 步。
4. **组数据**：生成 `trip3d_data.json`，字段规范见 `references/data-schema.md`。
5. **改模板**：复制 `assets/trip3d_template.html`，按新行程替换静态文案、`BASE_MS`/`END_T`/`#prog max`、`CITY_BTNS`、`CLOSEUPS`、图例等（清单见 `references/template-guide.md`）。
6. **合成单文件**：
   ```bash
   python scripts/build_trip3d.py --data trip3d_data.json --out map.html \
       --trees trees.json --tex terrain_tex.jpg --title "行程名 · 3D 足迹地图"
   python scripts/validate_build.py map.html
   ```
   `validate_build.py` 必须 PASS；失败时修数据/模板，不要绕过。
7. **真实浏览器验收**：按 `references/verification.md` 的多视口矩阵实测（默认图片墙位置、避让、手势、五城 10 分钟照片、明信片/查看器、画廊焦点、纯净模式、近景、0 JS 报错），并截图核对。不能只做静态检查。
8. **交付与记录**：输出 `map.html`、清单 CSV/验证报告；保留 `.bak` 版本；将本轮新增坑与修复追加到项目记忆/验证报告。

## 不可违反的约定

- **单文件离线**：Three.js r186、后处理 IIFE（`TPOST`）、tree.js IIFE、`tree_v8.js`、数据 JSON、地形贴图、缩略图全部内联；不得有外部 `<script src>` / CDN 请求；`</script` 不得出现在注入内容里。
- **时间与索引**：模板里 `BASE_MS = Date.UTC(年,月-1,日,时-8,分)`（+08:00 当地起点）；`END_T` 与 `<input id="prog" max>` 必须等于行程总小时数；`DATA.photos` 为主地图照片（扁平，0..N-1），`DATA.cityPhotos` 为城市额外照片（N..）；城市 `photos` 与画廊、查看器全部用统一索引 `PHOTO(i)`。任何增删照片后，重算 `cities3d.list[*].photos`、`CLOSEUPS[*].photo`、`photoStack` 与 CSV 索引。
- **规则**：主地图 `站点×小时桶` 最多 1 张；城市小地图 `10 分钟桶` 最多 1 张；`validate_build.py` 会查重复桶与索引越界。城市扩充照片若无 GPS，不能标精确坐标；夸克导出文件夹的清单时间≠拍摄时间，必须读 EXIF `DateTimeOriginal`。
- **默认进入状态**：默认跟随小人（`follow=true`，停在起点，点播放前进）；默认打开图片墙（58 项），进入城市小地图自动打开城市图片墙，返回恢复主图墙；默认状态必须实测不压图例、标题、视角按钮、播放条。
- **明信片站位**：主地图与城市小地图的明信片默认锚定在**小人头顶上方**（`anchorY = 头顶 - 26*s`，城市 `-24*s`），引导线从头顶引出，不得压住角色；小人不在场（未入场 / 城市小地图打开）时回退到照片光点上方 `ay - 20*s`。改动后必须用 `getBoundingClientRect()` 实测 `walkerTop - postcardBottom ≥ 8px` 且不重叠。
- **画质参数**：`renderer.toneMapping = ACESFilmicToneMapping`、`toneMappingExposure = 1.15`；Bloom `strength 0.32 / radius 0.4 / threshold 0.82`（r186 线性空间下阈值不能低于 0.8，否则雪面/雾面被糊成白雾）；桌面合成器 RT 开 4x MSAA，触屏 Bloom 用 0.4 分辨率；`?fx=0` 关闭后处理。
- **图片墙定位**：`positionGallery()` 按 `#playbar` / `#cplaybar` 顶边定位；`vw > 640` 且与可见 `#legend`/`#clegend` 重叠时贴图例右侧 +12px 并收窄；`openGallery` / resize 必须先 `positionGallery()` 再 `refreshUiRects()`/`refreshCityUiRects()`，否则明信片避让会用旧位置。宽度 ≤860 且高度 ≤520 的横屏走紧凑画廊；城市横屏开画廊时隐藏 `#ctitle`；高度 ≤520 时明信片基数 `0.78`。细节见 `references/template-guide.md`。
- **触屏手势**：主地图与城市小地图一致——单指拖动 = 平移（只改 `goal.target`），双指同向拖 = 转动（θ/φ），双指开合 = 缩放（radius）；鼠标保持左键旋转 / Shift 或右键平移 / 滚轮缩放。粗指针设备隐藏鼠标模式开关。
- **城市回放节奏**：城市照片 10 分钟密度后，每张至少停留约 0.8s（随 0.5×/1×/2× 缩放），在下一张照片前按 `City.photoAt` 等待再越过，避免全程 26s 回放里连闪。
- **首屏按钮与点击引导**：`#mainCityRow` 与城市页 `#cityrow` 在 ≤640px 必须 `flex-wrap:wrap`，全部城市按钮首屏可见、无横向滚动；首页前两个走过城市按钮、主图前三张明信片、前两个走过小地图的前三张明信片显示指向手 + 脉冲光环（`#handGuides` / `GUIDE` / `updateHandGuides()`），到达/纯净/查看器/城市切换时自动隐藏，点击引导等效点击目标。
- **视觉规范**：足迹四层色 `#533824 / #fff2ca / #ffb94b / #fb7128`；雪松/白桦由 tree.js 生成，雪覆感由法线朝上程度混色 + 程序化 Canvas 叶片贴图；城市蓝点/河湖蓝点静态、无粒子扩散。
- **许可**：tree.js 使用 `dgreenheck/tree-js`（MIT，`@dgreenheck/ez-tree` v1.1.0）；HTML 头部保留许可注释，`assets/lib/LICENSE.tree-js.txt` 随包附带。Three.js r186（MIT）与 r186 后处理 addons（MIT）同样随包内联。

## 捆绑资源

| 路径 | 作用 |
|---|---|
| `assets/trip3d_template.html` | 完整模板（东北线最终版，含全部交互模块与占位符，208 KB） |
| `assets/lib/three.r186.min.js` | Three.js r186 IIFE 构建（全局 `THREE`，离线内联，748 KB） |
| `assets/lib/postprocess.r186.iife.js` | r186 后处理 addons 打包（`EffectComposer / RenderPass / UnrealBloomPass / OutputPass`，全局 `TPOST`，29 KB；`three` 走 `globalThis.THREE` shim，不重复引入） |
| `assets/lib/ez-tree.iife.js` | tree.js 打包 IIFE（全局 `EZTree`，32 KB） |
| `assets/lib/tree_v8.js` | 雪松/白桦 7 变体参数、叶片贴图、`buildTreeSet()`（17 KB） |
| `assets/terrain_tex_placeholder.jpg` | 未提供贴图时的占位 |
| `scripts/build_trip3d.py` | 合成单文件 HTML（注入数据/库/贴图/树点，校验占位符与 `</script`） |
| `scripts/validate_build.py` | 静态验收：占位符、外链、`DATA` JSON、时间轴、索引、10 分钟桶 |
| `scripts/build_dem_grid.py` | AWS Terrarium DEM → `DATA.dem` 网格 JSON（z8 区域 / z11 城市） |
| `scripts/parse_fog_tiles.py` | 世界迷雾同步瓦片 → 已点亮格点 `[[lon,lat],...]` |
| `scripts/select_photos.py` | 按时间桶选片（60/10 分钟、机型优先、排除已用、严格最小间隔） |
| `references/workflow.md` | 从零制作完整流程、参数、照片与城市数据处理 |
| `references/data-sources.md` | iCloud CloudKit / 夸克网盘 / 华为健康 / 世界迷雾 / DEM / 地理数据取数细节与坑 |
| `references/data-schema.md` | `trip3d_data.json` 全字段规范与示例 |
| `references/template-guide.md` | 模板模块地图、常量、新行程替换清单、关键函数 |
| `references/verification.md` | ego-browser 实测方法、视口矩阵、验收清单 |
| `references/lessons.md` | v1–v14 踩坑与修复日志（优先阅读，避免重复踩坑） |

## 新行程最小改动清单

1. 收集新行程的 `stops`、`phases`、照片池（GPS/EXIF）、城市 bbox、DEM bbox。
2. 用 `build_dem_grid.py` 生成主图 `dem_grid.json` 与各城 DEM；烘焙 `terrain_tex.jpg`、`trees.json`；解析迷雾得到 `stop.fog` 与城市 `routes`。
3. 选片：主地图按小时；城市按 10 分钟补 `cityPhotos`；写 `trip3d_data.json`（`references/data-schema.md`）。
4. 复制模板并替换：`<title>`、`#title` 的 eyebrow/h1/sub、loader 文案、`BASE_MS`/`END_T`/`#prog max`、`CITY_BTNS`、`CLOSEUPS`、图例/近景标签中的行程文本；若城市不是 5 个，调整 `CITY_BTNS` 与 `CITIES3D.order`。
5. 用 `build_trip3d.py` 合成 → `validate_build.py` PASS → 按 `references/verification.md` 做桌面/城市/手机竖屏/横屏/手势/纯净/近景实测 → 截图核对 → 输出并记录。
