# 踩坑与修复日志（v1–v14 实测）

按主题归档。复刻或改版时先扫一遍，能省大量返工。

## A. 数据源

| 坑 | 表现 / 根因 | 正确做法 |
|---|---|---|
| 华为健康只有极少数 GPS | 全库仅 2 条运动轨迹（另 1 条 2024 骑行）；`tp:"lbs"` 为 GCJ-02 | 只用作轨迹/海拔交叉核对；GCJ-02→WGS-84 后再上图 |
| 时区异常误判 | 部分照片 `tz=+0500/+0300`；+0300 那批实际在俄罗斯（真实） | 用照片内容/同组行程/国家交叉验证，不单纯按 tz 异常剔除 |
| `P 图` 导致 EXIF 时间晚几天 | 修图/导出后才入库 | 拍摄时间以 `DateTimeOriginal` 为准，元数据里的导出时间不能当拍摄时间；存在"晚几天归档"属正常 |
| iCloud `startRank` 类型 | 传字符串返回错误 | `filterValue.value` 必须是 JSON number；`resultsLimit:200`，按返回推进 |
| iCloud lookup 拿不到缩略图 | 用 asset `rec` 查询只返回 asset 字段，无 `resJPEGThumbRes` | 用 master 记录名（`photos_meta.ndjson` 的 `fn→m`）查询；返回 `resJPEGThumbRes.value.downloadURL`，`${f}` 替换 `encodeURIComponent(fn)` |
| 同名照片跨年 | `IMG_xxxx` 每年可能重复；fn→m 映射错配 | 按 `fn` + 资产日期窗口/最近日期匹配 |
| 下载缩略图被 CORS 拦 | 页面 `page.fetch` 抓 `cvws.icloud-content.com.cn` 失败 | Node `https` / Python `urllib` + 浏览器 UA 直接下；校验 JPEG 头 |
| 夸克 `l_shot_at` 不是拍摄时间 | 修图/导出文件夹的清单时间是导出/修改时间，可差数天（`DSC_5773` 清单 2/24，EXIF 2/14） | 下载原图读 EXIF `DateTimeOriginal` (+`OffsetTimeOriginal`)；未修文件夹才可参考清单时间 |
| 夸克网盘原图无 GPS | 594 张 Nikon 原片中仅 137 张有地址，且全落在已有 6 个小时段 | 用 EXIF 时间 + 事件文件夹归位，坐标取同事件实测/站点坐标并标注；不要伪造 GPS |
| 夸克 CLI 输出怪 | 打印 GBK/`拒绝访问`、login 后台超时 exit 1 | 仅取 `{"type":"result"}` 行；输出可 UTF-8/GBK 解码；超时属正常 |
| 选片/删片后索引错位 | 删掉 1 张后 `CLOSEUPS.photo`、`photoStack`、城市 `photos`、CSV 全错位 | 一次性重算统一索引与所有引用；删片后 CSV 后续索引 -1 |
| 用户指定删除的照片又混入 | 扩充 10 分钟照片时 iCloud 候选里又出现 `IMG_6159` | 维护排除名单，候选过滤时按 `fn` 排除 |

## B. 地形、森林与视觉

| 坑 | 表现 / 根因 | 正确做法 |
|---|---|---|
| 贴地足迹被山脊"顶穿" | 飘带高度等于采样点高程，山脊两侧邻点插值高于中心 | `groundSafe()` 取邻域最高 + 平滑 `smoothPtsY()` + 抬高 `TRAIL_LIFT`；N 点加密到 ~200 |
| 山体遮挡照片光点/标签 | 光点/标签 lift 不够 | 光点/标签用 `vec3Of`/安全高度抬升；城市照片点用 `cityVec3` 的邻域安全高度 |
| tree.js 选型 | `Casmo/tree.js` 依赖 three r187 / WebGPU / TSL，r128 不能用 | 用 `dgreenheck/tree-js`（`@dgreenheck/ez-tree` v1.1.0，MIT）；esbuild 打包 IIFE，`three` alias 指向 `globalThis.THREE` shim，**不引入第二份 Three.js** |
| tree.js 直接加载报错/太重 | 直接拿库的 Mesh/材质/风摆 shader 不兼容或过重 | 只调用 `Tree.options.copy(patch)` + `createGeometry({billboard:'single'})` 取几何；高度归一化、顶点色混雪、白桦树皮纹；叶片用 CanvasTexture；自带 Lambert 材质 |
| `tree_v8.js` 报 `hash is not defined` | 手写参数脚本引用了未定义 hash | 定义 `treeHash(n)` 或带入 `hash`；修改后先 `node --check` 并在浏览器看 `window.__treeStats` |
| 关闭城市后主图树消失 | `disposeCityScene` 释放了共享树几何/材质 | 城市树 InstancedMesh `userData.sharedTree=true`，dispose 时跳过 |
| 移动端树太多卡顿 | 4200 棵 + 高 DPR | 触屏/≤700px 保留 56% 并放大 1.15×；DPR 上限 1.5；验证采样 |
| 城市树/建筑/水点遮挡 | 高度/材质粗糙 | 树缩放常量/城市场景 `span` 比例；蓝点/光点深度测试；湖面/冰面色调与雾协调 |
| 初始全景站点出画 | 1280/1024/手机竖屏下站点超界或被图例挡 | `overviewGoal()` 反解目标点，把起点落在图例上方/右侧；逐级增大 radius 直到所有 `stopVec` 在安全框内；竖屏用专属机位 |
| 明信片太小/被面板压 | 旧版 190px 基数；`fitCard` 候选少 | 基数 256px、图 240×150；`fitCard` 8 个候选位；实测各时段 inView 且不压面板 |

## C. 模板与交互

| 坑 | 表现 / 根因 | 正确做法 |
|---|---|---|
| boot 后 tick 不启动 | 默认跟随初始化调 `markerPosAt(0)` 少传 phase，内部 `ph.k` 抛错 | 传 `markerPosAt(0, DATA.phases[0])` |
| 画廊初始化后整页不渲染 | `buildStack('photoStack', [photoObj,...])` 把对象当索引 | 传索引字符串/数字，函数内用 `PHOTO(i)`；对象也容错 |
| 城市按钮/图例偶发不显示 | `#legendBtn,#clegendBtn{display:none}` 覆盖了后续 `display:flex` 规则 | 明确优先级/`.mopen` 状态；`body.gallery-open` 时隐藏图例按钮，关闭画廊恢复 |
| 手机城市「← 返回大地图」点不动 | `#cbar{pointer-events:none}`，首行继承 none，点击穿透到 `#cgl` | `#cbar .row:first-child{pointer-events:auto}`；用 `elementFromPoint` 命中 `#cback` 验证 |
| 城市画廊被画布盖住 / 点击穿透 | `#cityview` 层叠高于 `#gallery` | `body.city-open #gallery{z-index:47}`；并验证 `elementFromPoint` 命中 gallery |
| 进入城市画廊不出现 | `onCityOpened` 里沿用"先关了画廊"逻辑 | `openCity` 末尾 `onCityOpened` → `openGallery('city')`；`onCityClosed` 先关城市墙再 `openGallery('main')` |
| 城市照片 `DATA.photos[gi]` undefined | 扩充照片索引 ≥ 主照片数 | 全部城市分支改 `PHOTO(gi)`：buildCityScene、applyCityTime、openCity、cityPhotoIdxAt、cEnd、renderGallery/jumpToGalleryPhoto、buildStack、City.photoU、selectPhoto/closeCard |
| 查看器序号是全局大数 | 直接用了统一索引 | 城市打开时按 `City.photos.indexOf(idx)` 显示相对序号（`03 / 60`）；关闭城市后按主索引 |
| 明信片避让不随画廊变大/缩小 | `openGallery`/resize 先 `refreshUiRects` 后 `positionGallery`，`uiRects` 存旧矩形 | 永远先 `positionGallery()` 再 `refreshUiRects()/refreshCityUiRects()`；boot loader 隐藏 220ms 后再定位一次 |
| 默认进入图片墙压图例/压视角按钮 | 居中 820px，左下 `#legend` 到 258px；横屏高 154px 压 `#views` | 重叠时贴图例右侧 +12px、自适应宽度；短屏画廊高度压到 ~87px；城市横屏开画廊隐藏 `#ctitle`；≤520 高度明信片基数 0.78 |
| 手机横屏城市明信片压画廊 | 卡片 261×217 高于可用垂直空间 | 高度 ≤520 统一 `postcardBaseScale=0.78`；`fitCard` 正常避让 |
| 城市回放"卡住"在照片前 | 节奏写成 `rate = remain/dwell` 指数逼近，永远到不了下一张 | 用 `City.photoAt`：切换后不足 dwell 时把 `step` 封顶在下一张前，dwell 过后再越过（每张显示约 0.8s / 倍速） |
| 手机触屏手势错乱 | 早期单指=旋转、双指=平移/缩放混在一起；鼠标模式开关在触屏可见 | 触屏单指 `pan`；双指同向拖旋转、开合缩放；`pointerType` 判定；`(hover:none) and (pointer:coarse)` 隐藏 `#navmode/#cnavmode` |
| 触屏手势后轻点选不中照片 | `endPointer` 只在 `dragMode==='rotate'` 时处理 tap | tap 条件改为 `(dragMode==='rotate' || dragMode==='pan') && !pinchUsed` |
| 默认进入相机拍不到照片 | 2/19 19:24 点在延吉、跟随小人在途中距离远，明信片按离屏规则隐藏 | 属相机可见性规则；全景/走近后显示；不要为此伪造坐标；在说明中注明即可 |
| 纯模式 H 与步速/画廊互相打架 | 快捷键与面板状态未联动 | `setPureMode` 时关闭/隐藏相应面板；Esc 逐级处理退出纯模式/关近景/关画廊/关步速面板；双击画布/触屏双击退出 |

## D. 验证与工程

| 坑 | 表现 / 根因 | 正确做法 |
|---|---|---|
| `reload()` 后视口/触摸失效 | CDP Emulation 覆盖被导航重置为 2560×1290 | reload 后重设 `setDeviceMetricsOverride` + `setTouchEmulationEnabled` 再 `resize` |
| `waitForFunction` 参数无效 | API 只吃 `(fn, arg, opts)` 一个 arg | 多参数打包成对象传 |
| 手机触点被浮层截走 | 中央有 `.scene-tag`、近景按钮、明信片 | 先 `elementFromPoint` 探点，选 `#gl/#cgl` 命中坐标 |
| 默认进入没触发 resize 仍出 bug | 真实浏览器不会为初始布局派发 resize | boot 后主动定位 + load/loader 隐藏后重定位；所有定位不依赖 resize 触发 |
| 断点/截图看不清小字 | 1440 截图缩略图预览分辨率低 | 关键截图用 2× 或裁剪后查看；同时输出 JSON 数值断言 |
| 测试静默通过 | `waitForFunction(...).catch(()=>{})` 后直接继续 | 每个关键断言后 `evaluate` 校验值并写 JSON/日志；错误收集 `window.__errs` 长度必须 0 |
| 大文件包体膨胀 | 嵌原图/未压缩 PNG/未抽稀格点 | 缩略图 460px JPEG q76–82；贴图 JPEG；迷雾只存 RDP 折线；数据 minified；`validate_build.py` 报体积 |
| 手机城市按钮需横向滑动才看见（v15） | ≤640px 时 `#views .row` 与 `#cityrow` 是 `flex-wrap:nowrap; overflow-x:auto`，5 个城市按钮被挤出首屏 | 城市按钮拆到 `#mainCityRow` 独立行；≤640px 两处都改 `flex-wrap:wrap; overflow:visible`，字号 10.5px/padding 5px 8px；`#cbar` 下移避开标题；实测 390×844 与 844×390 全部 `inView` 且 `scrollWidth==clientWidth` |
| 横屏视图面板变高后贴住画廊（v15） | 新增城市行使 844×390 的 `#views` 高 181px，底边刚好等于画廊顶边 | `@media (max-height:520px)` 隐藏 `#views .vlabel`、按钮压到 `4px 9px/11px`，视图面板降到 116px；主图明信片基数在短屏取 0.72 才能避开面板与画廊 |
| 手指引导遮挡卡片文字/越界（v15） | 手放在明信片内右下角会盖住地点/机型；气泡在屏幕右缘会被裁掉 | 手锚定在明信片右下角外侧（`x+W-16, y+H-20`），气泡空间不足自动 `.flip` 到左侧；`guidePlace` clamp 到视口内；城市按钮手放在按钮右下角不叠相邻行 |

## E. r186 升级与画质管线（2026-12）

| 坑 | 表现 / 根因 | 正确做法 |
|---|---|---|
| r186 addons 是 ESM，页面却是全局 `THREE` | 直接 `<script src>` 会多引一份 three，或与全局实例不兼容 | esbuild 打包 addons，`--alias:three=<shim>`；shim 由 `import * as THREE from 'three'` 枚举导出名生成 `export const X = globalThis.THREE.X`，产物 IIFE 挂 `TPOST`；产物 29 KB，不重复引入 three |
| r155+ 物理正确灯光默认开启 | 同一套光照参数在 r186 下整体变暗、对比变"平" | `const LIGHT_GAIN = Math.PI * 1.18;` 乘到主图/城市/近景所有 Hemisphere/Directional 强度，观感对齐 r128 |
| `renderer.outputEncoding` / `tex.encoding` 在 r186 无效 | 颜色发灰、贴图偏亮 | 改 `renderer.outputColorSpace = THREE.SRGBColorSpace`、`tex.colorSpace = THREE.SRGBColorSpace`；`validate_build.py` 会拦截遗留 `outputEncoding` |
| `THREE.Clock` 在 r186 已弃用 | 控制台告警，后续版本移除 | 用 `performance.now()` 轻量计时器，保留 `getDelta()` / `elapsedTime` 语义 |
| 树和建筑整批消失 | r186 `InstancedMesh` 默认 `frustumCulled=true`，包围球按单个实例算，镜头一转整批被剔 | 所有树/建筑 `InstancedMesh` 设 `inst.frustumCulled = false` |
| 后处理上线后画面发灰/过曝 | `RenderPass` 渲染到 RT 时 three 不做 tone mapping，`OutputPass` 才做；缺 OutputPass 或重复转换都会偏色 | 固定链路 `RenderPass → UnrealBloomPass → OutputPass`，色调映射只设 `renderer.toneMapping = ACESFilmicToneMapping` |
| Bloom 把雪面/雾面糊成白雾 | 线性空间下雪面亮度 ~0.9，阈值 0.7 时大面积泛白 | `threshold 0.82 / strength 0.32 / radius 0.4`；首轮 `0.55` 明显过曝，必须实拍对比降下来 |
| 后处理后边缘锯齿变明显 | 画布 MSAA 只作用于默认帧缓冲，离屏 RT 没有 | WebGL2 + 桌面给 `composer.renderTarget1/2.samples = 4`；触屏关闭以省带宽 |
| 明信片压住像素小人 | 原锚点是照片光点，与人物的脚重合，卡片底边正好落在头顶 | 用 `marker` 投影 + `y - 85*ws*0.93 + 5` 取头顶，卡片底边再抬 `26*s`（城市 `24*s`），引导线从头顶引出；实测 `walkerTop - postcardBottom ≥ 8px` |
| 明信片与小人仍差 ~10px | `.postcard` 若改过 `transform-origin`（默认居中），`scale()` 会让视觉位置相对布局坐标下移 | 模板保持 `transform-origin:0 0`，`PC.x/PC.y` 与 `fitCard` 才和视觉位置一致 |
