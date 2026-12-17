# 模板架构与改造指南

`assets/trip3d_template.html` 是东北线 v14 的完整模板（约 208 KB，含 7 个占位符）。它由一个内联 `<style>`、DOM 结构和底部大 `<script>` 组成。**不要在模板里写死新行程**；按本页替换配置即可。

## 占位符（各出现一次，由 `build_trip3d.py` 注入）

| 占位符 | 注入内容 | 位置/说明 |
|---|---|---|
| `/*__THREE_JS__*/` | `assets/lib/three.r186.min.js`（r186） | `<script>` 内联，暴露全局 `THREE` |
| `/*__POSTPROCESS_JS__*/` | `assets/lib/postprocess.r186.iife.js` | `<script>` 内联，暴露全局 `TPOST`；`three` 走 `globalThis.THREE` shim |
| `/*__EZ_TREE_JS__*/` | `assets/lib/ez-tree.iife.js`（tree.js，全局 `EZTree`） | 紧邻许可注释（`Procedural trees: tree.js …`，保留） |
| `/*__TREE_V8__*/` | `assets/lib/tree_v8.js`（`buildTreeSet`） | 提供 `TREE_SET` |
| `__TRIP_DATA__` | `trip3d_data.json` 压缩字符串 | `const DATA = __TRIP_DATA__;` |
| `__TEX_DATA__` | 主地形贴图 `data:image/jpeg;base64,...` | `const TEX_DATA = "__TEX_DATA__";` |
| `__TREES__` | `trees.json`（`[[lon,lat],...]`） | `const TREES = __TREES__;` |

## DOM 结构（主要控件）

- 画布/叠加层：`.sky`、`#gl`、`#walker`、`#vignette`、`#arrival`（入场小人 + `#arrivalSkip`）、`#pureHint`、`#leaders`、`#postcard`、`#labels`。
- 浮空面板：`#title`（eyebrow / `h1` / `.sub`）、`#views`（`#viewRow` 视角/功能按钮：全景、跟随、近景、步速、纯净；`#mainCityRow` 城市按钮；另有 `.citylabel` 与 `#handGuides` 引导层）、`#navmode`（桌面旋转/平移切换）、`#playbar`（`#playbtn`、`#phaseName`、`#clock`、`#elev`、`#ticks`、`#prog`、`#speed`、`#galleryToggle` 含 `#photoStack`、`#galleryCount`）、`#gallery`（`#galleryTitle`、`#gallerySub`、`#galleryLeft/Right/Close`、`#galleryList`）、`#legend`、`#legendBtn`、`#paceLegend`、`#pacePanel`。
- 城市层：`#cityview` → `#cgl`、`#cwalker`、`#cvignette`、`#cleaders`、`#clabels`、`#ctitle`、`#cbar`（`#cback`、`#cityrow`、`#cnavmode`）、`#clegend`、`#clegendBtn`、`#cplaybar`（含 `#celev`、`#cprog`、`#cspeed`、`#cgalleryToggle`、`#cphotoStack`、`#cgalleryCount`）、`#cpostcard`。
- 查看/近景：`#pcard`（`#pimg`、`#ptime`、`#pwhere`、`#pmetaL/R`）、`#detailView`（`#dvTabs`、`#dvTitle`、`#dvImg`、`#dgl`、`#dvLocate`、`#dvClose`）、`#loader`。

## JS 模块地图（按 `/* ==== ... ==== */` 与中文段注释搜索）

| 模块（搜关键字） | 关键内容 |
|---|---|
| 初始化（`const DATA =`） | `DATA.cityPhotos`、`PHOTO(i)`、`TEX_DATA`、`TREES`、`IS_TOUCH`、`DPR_CAP`、`postcardBaseScale()`（当前：高度 ≤520 → `0.78`，宽 ≤640 → `0.92`，否则 `1`） |
| basic geo（`basic geo`） | 半正矢、`hKm`、`xToLon`/坐标换算、`STOP_NAMES` |
| 足迹飘带（`buildRibbonGeo`） | 贴地四层飘带：`#533824` / `#fff2ca` / `#ffb94b` / `#fb7128`；`groundSafe()` 邻域安全高度、`smoothPtsY()` |
| three setup / terrain | r186 renderer（`outputColorSpace`）、`LIGHT_GAIN` 灯光增益、`FX_ON` + `composer`（ACES + Bloom + OutputPass）、雾、贴图地形（`TEX_DATA`）、飞雪/天空 |
| 3D trees | `TREE_SET = buildTreeSet()`；主图/城市 `InstancedMesh`；移动端降密度 + 放大；`userData.sharedTree` |
| city buildings / route | 到访城市建筑簇；`TRAIL` 四层 Mesh，已走层 `TRAIL.walkedGeo.setDrawRange(0, seg*6)`；起终点标记 |
| glow textures / blue dots | 径向光晕贴图；静态蓝点 Sprite（无粒子扩散） |
| photos / timing | `photoSprites`、`STOP_WIN`、`BASE_MS`、`dtToT()`、`PC`、`fitCard()`、`updatePostcard()`、`currentPostcardIdx()`、`fillPostcard()` |
| orbit camera / pointer controls | `VIEWS`、`overviewGoal()`、`goal/orbit`；鼠标旋转/平移/滚轮；触屏单指 `pan` / 双指 `two`（同向拖转 θ/φ、开合缩放） |
| photo card / labels / playback | `selectPhoto`/`closeCard`/`photoSpriteFor`、`placeCard`、`fillPostcard`、`END_T`、`jumpToStop`、`curT`、`playing`；`fitCard` 用到 `uiRects` |
| frame loop | `tick()`：渲染、`updatePostcard`、`updateWalkerMain`、`drawMainElev`、城市渲染、近景等 |
| city mini-map engine | `City` 状态、`cityXZ`、`cityHeightM`、`buildCityScene(key)`、`openCity/closeCity`、`cityPhotoIdxAt`、`applyCityTime`、`updateCityPostcard`、`updateCity`、城市指针控制（与主图同一套手势）、`cEnd` |
| v7 模块（`hike-3d-map v7 补齐`） | `drawWalker`/`WALK`、`startArrivalOnce`、步速 `PACE_TIERS`/`paceMesh`、`setPureMode`、`drawMainElev`/`drawCityElev`、画廊 `renderGallery/openGallery/closeGallery/refreshGallerySel/positionGallery/jumpToGalleryPhoto`、`CLOSEUPS`/`openDetail/closeDetail`/`buildDetailScene` |
| boot | `handleViewportResize()`、默认跟随初始化（`follow=true`，停在 `markerPosAt(0, DATA.phases[0])`）、`openGallery('main')`、`tick()`、`waitBootReady → startArrivalOnce` |

### 当前关键常量/函数（改造前先读）

- `BASE_MS`、`END_T`、`#prog max`、`updatePostcard` 中 `PC.w/h` 默认 `256×208`。
- `postcardBaseScale()`；`updatePostcard` 的 `s = max(0.68, min(1.06, 360/dist)) * postcardBaseScale()`；城市 `s = max(0.74, min(1.02, 1.35*span/dist)) * postcardBaseScale()`。
- `positionGallery()`：按当前 `#playbar` / `#cplaybar` 顶边 `+10px`；宽度 >640 检测与可见 `#legend`/`#clegend` 重叠 → 贴图例右侧、宽度 `min(820, 可用)`；≤640 交给 CSS 全宽。
- CSS 短屏规则：`@media (max-height:520px)` 压缩画廊；`@media (max-width:860px) and (max-height:520px)` 中 `body.city-open.gallery-open #ctitle{display:none}`；`@media (hover:none) and (pointer:coarse)` 隐藏 `#navmode,#cnavmode`。
- 选择/索引：`PHOTO(i)`、`photoSpriteFor(idx)`、`selectPhoto(idx)`（城市时按 `City.photos.indexOf(idx)` 展示相对序号）、`onMainPostcardChange/onCityPostcardChange`、`refreshGallerySel` 的 `galleryFocusGi` 居中跟随。
- 城市回放：`openCity` 设 `City.photoAt = nowSec()`；`applyCityTime` 在 `idx` 变化时重置 `City.photoAt`；`updateCity` 每张至少停留 `0.8/spd s` 再越过下一张照片。
- `drawWalker`：26×34 网格 / 130×170 画布，姿态 `idle/wave/walk/photo/sit`；配色与部件集中在函数顶部 `C` 对象（白毛帽、墨镜、双辫、红毛衣、红围巾、红包、百褶裙、打底裤雪花纹、短靴）——换装改 `C` 与绘制段。
- 近景：`CLOSEUPS` 4 项 + `closeupsForStop/city`；`openDetail(id, list, ctx)`，`buildDetailScene(item)` 按 `item.type`（`wall/forest/ridge/ice`）搭低多面体场景；新增近景类型需在 `buildDetailScene` 增加分支并检查 `dvTabs` 切换与「在地图上定位到这一刻」。
- 树：`TREE_SET` 由 `assets/lib/tree_v8.js` 生成；主图 4200 → 移动端按 hash 保留 56%；城市 1500；`disposeCityScene()` 遇到 `o.userData.sharedTree` 跳过释放。

## 新行程必须替换的静态内容（搜索词）

| 搜索关键词 | 替换为 |
|---|---|
| `<title>东北线 · 3D 足迹地图 · 2026.02.12 — 02.22</title>` | 新行程标题 |
| `FOOTPRINT · 2026 东北线` / `<h1>雪国十一日<small>2026.02.12 — 02.22</small></h1>` / `.sub` 内路线 | 新行程名、日期、站序 |
| `正在点亮雪国版图` / `加载 真实高程 · 世界迷雾足迹 · 58 张实拍…` / `雪国版图已点亮` | 新文案与主照片数 |
| `const BASE_MS = Date.UTC(2026, 1, 12, 6, 30, 0);` | 新起点（UTC = 当地 +08 时间 − 8h） |
| `const END_T = 241.5;` 与 `id="prog" ... max="241.5"` | 新总小时数 |
| `const CITY_BTNS = [['mutianyu', '慕田峪 · 长城'], ...]` | 新城市按钮（key 对应 `cities3d`；渲染进 `#mainCityRow`，全部换行显示、不横向滚动；不要的城市删除后检查 390px 换行） |
| `const CLOSEUPS = [` 4 段的 `title/place/badge/desc/photo` | 新行程实拍近景；无对应实拍就删掉或换成有依据的点位 |
| 图例 `到访过的河湖（松花江 · 长白山天池）` / `雪国<br>明信片` | 新地名/印章字样（pcstamp 有两处） |
| `58 张`（标题/loader/注释/`galleryCount` 文案由 JS 动态填数） | 主照片数；城市 `dates` 在数据中 |
| CSS/JS 中关于「东北线/长白山/哈尔滨…」的注释与默认 `overviewGoal` 的坐标 | 模板 `overviewGoal` 已按 `stopVec[0]` 反解，一般无需改；其余注释可保留 |

> 如果新行程不是 5 城：`#mainCityRow` 的按钮由 `CITY_BTNS` 动态生成、城市页胶囊由 `CITIES3D.order` 生成；CSS 在 ≤640px 对 `#views .row` 与 `#cityrow` 使用 `flex-wrap:wrap`（不横向滚动），城市很多时请在 390px 与 844px 视口复测换行与命中。

### 点击引导（小手指向按钮 / 明信片）

- 模块位置：boot 之前的 `点击引导：小手指向城市按钮 / 明信片`（`HAND_SVG`、`GUIDE`、`initHandGuides()`、`guideCreateEl()`、`guidePlace()`、`updateHandGuides()`），boot 中调用 `initHandGuides()`，主图 `tick()` 与 `updateCity()` 每帧调用 `updateHandGuides()`。
- 首页前两个走过的小地图（`CITIES3D.order.slice(0,2)` 对应 `#mainCityRow` 按钮）：在按钮右下角显示指向手（`city-guide`），按钮加 `.guide-target` 脉冲光环；`openCity(key)` 会记录 `GUIDE.cityClicked[key]`，该按钮提示消失，返回首页后未点击的另一个仍显示。
- 主地图前三张明信片（`PC.idx` 0–2）：`PC.shown` 时在明信片右下角外侧显示指向手 + 气泡 `点击看大图`（`.main-pc-guide`），点手或气泡等同 `selectPhoto(PC.idx)`；`selectPhoto` 记录 `GUIDE.pcOpened[idx]`，打开过的那张不再提示。
- 前两个走过的小地图内前三张明信片（`City.key` 属于前两个城市且 `City.pidx` 0–2）：同理显示 `.cpc-guide`，由 `GUIDE.cityPcOpened[City.key + ':' + pidx]` 控制；点它调用 `selectPhoto(City.photos[City.pidx])`。
- 定位：`guidePlace(el, x, y, handW, show)` 负责视口 clamp；气泡在右侧空间不足时加 `.flip` 翻到左侧。CSS 在 `body.arriving / body.pure / body.city-open / body.detail-open` 下隐藏对应引导；`pcard` 查看器打开时 JS 也会关闭引导。
- 新增带引导的按钮/卡片时：创建 `.hand-guide` 元素、在 `updateHandGuides()` 计算锚点与显隐，并确保点击引导触发与目标相同的动作；不要阻挡目标本身点击（引导层 `pointer-events:none`，仅手/气泡可点）。

## 扩展/修改时的具体约定

1. **新增照片相关功能**：任何按全局索引取照片的地方都用 `PHOTO(i)`；不要再用 `DATA.photos[i]` 处理城市列表。删除照片后用脚本一次性重排 `photos`、`cityPhotos`、`cities3d.list[*].photos`、`CLOSEUPS[*].photo`、`photoStack`。
2. **图片墙**：`openGallery(ctx)` 修改了 `body.gallery-open` 与 `galleryCtx`；`renderGallery` 会重建 `#galleryList` 并 `positionGallery()`；`positionGallery` 在 `openGallery`、`handleViewportResize`、`onViewportResizeV7` 中会被调用。**永远先 `positionGallery()` 再 `refreshUiRects()/refreshCityUiRects()`**，否则 `fitCard` 的 `uiRects` 是旧矩形。新增浮空面板时把它加进 `refreshUiRects()` 与 `refreshCityUiRects()` 的 id 列表，并确保 `positionGallery` 的 CSS/JS 不与之争抢。
3. **默认状态**：boot 中 `follow=true`、`btnFollow.on`、其他视图按钮取消 `.on`；目标点用 `markerPosAt(0, DATA.phases[0])`（**必须传 phase 参数**，否则 `ph.k` 抛错导致 tick 不启动）。boot 末尾 `openGallery('main')`；loader 隐藏后 220 ms 再 `startArrivalOnce()` 并重新定位画廊。
4. **触屏手势**：pointerdown 记录 `isTouch = pointerType === 'touch' || 'pen'`；单指 `dragMode = isTouch ? 'pan' : ...`；双指 `dragMode='two'`、保留 `pinchDist/pinchMid`；两指同向位移改 `goal.theta -= mdx*0.0052; goal.phi = clamp(goal.phi - mdy*0.0042, 0.14, 1.46)`（城市 0.16–1.44）；两指距离变化 `goal.radius *= pinchDist/nd`。松手剩一指按该指类型恢复。轻点选片条件为 `(dragMode === 'rotate' || dragMode === 'pan') && !pinchUsed`。
5. **城市**：`onCityOpened` 末尾 `openGallery('city')`；`onCityClosed` 关闭城市墙后 `openGallery('main')`；`body.city-open #gallery{z-index:47}` 让画廊盖住城市画布（否则被 `#cityview` 的 canvas 挡住）。`ensureCityProfile` 的 `City.photoU` 必须用 `PHOTO`。
6. **纯净模式**：`body.pure` 隐藏标题/视角/播放条/画廊/明信片/近景入口等，保留地形、足迹、光点、小人；`H` 切换，`Esc`/双击/触屏双击退出；点击画布走 `handlePureTap`，不弹明信片。
7. **树**：只用 tree.js 的 `Tree.options.copy(params)` + `createGeometry({billboard:'single'})` 取几何，不引入它的材质/风摆 shader；对高度归一化、枝干顶点色混雪、叶片 CanvasTexture；打包用 esbuild 把 `three` 别名指向 `globalThis.THREE` 的 shim，避免引入第二份 Three.js。若新增树变体，更新 `tree_v8.js` 的 `TREE_PATCHES` 与 `buildTreeSet()`；保持 `TREE_SET.variants`/`mainPine/mainAspen/cityPine/cityAspen` 命名。
8. **打包**：改模板后先跑 `validate_build.py`；若增加 JS 文件需同步修改 `build_trip3d.py` 的注入逻辑并确保不含 `</script`；最终文件保持完全离线。

## 常见故障定位

- 页面能开但 `tick` 不跑：看控制台首个报错（常见：boot 中 `markerPosAt` 缺 phase；`buildStack` 传了对象而非索引；图层初始化用了未定义变量）。
- 手机返回按钮点不动：检查 `#cbar` 的 `pointer-events` 是否被子元素继承为 none（模板已给首行 `pointer-events:auto`）。
- 城市画廊被城市画布盖住：`body.city-open #gallery` 的 `z-index` 或 `galleryCtx` 是否仍为 main。
- 明信片压面板/图例：`fitCard` 的 `uiRects` 是否在 `positionGallery` 之后刷新；面板是否未加入 `refreshUiRects`。
- 小人/照片坐标错位：`markerPosAt` 参数、`PHOTO(idx)` 与 `City.spritesByGlobal` 的 key。
