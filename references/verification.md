# 验收：静态校验 + 真实浏览器实测

交付前必须同时通过本页的静态检查、数据/索引检查与真实浏览器实测。仅凭"能打开"或静态检查不算通过。

## 1. 静态校验

```bash
python scripts/validate_build.py map.html
```

要求 `RESULT: PASS`（0 errors）。它检查：

- 7 个占位符无残留；无外部 `<script src>` / `<link href=http…>`；tree.js MIT 注释存在。
- 后处理管线存在（`TPOST.EffectComposer`、`ACESFilmicToneMapping`）；无遗留 `outputEncoding`；不出现 `new THREE.Clock(`。
- 能抽出 `const DATA = {...};`，顶层必需字段齐全，`photos`/`cityPhotos` 字段完整，`thumb` 为 data URI。
- `photos` 按 `dt` 升序；`stop` 都在 `stops`；无非法日期。
- `phases` 首段 `t0=0`、时间递增、连续；`END_T` 与 `#prog max` 等于 `phases` 总时长（不一致会 FAIL，改模板）。
- `cities3d.order` 与 `list` 键一致；城市 `photos` 是统一索引（`< len(photos)+len(cityPhotos)`）、按时间升序、10 分钟桶无重复。
- 警告（WARN）也尽量清零：主地图 `stop+hour` 重复桶、缺少城市字段、tree 许可注释缺失等。

## 2. 浏览器实测环境（ego-browser）

```bash
ego-browser nodejs < verify.mjs
```

脚本骨架（在 `createTaskSpace` / `useTaskSpace` 的 page 上操作）：

```js
// 必须：新文档注入错误采集（在任何 goto/reload 前）
await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
  window.__errs=[];
  window.addEventListener('error',function(e){window.__errs.push('error:'+(e.message||'')+' @'+(e.lineno||''))},true);
  window.addEventListener('unhandledrejection',function(e){window.__errs.push('rej:'+(e.reason&&e.reason.message||e.reason))});
  (function(){var oe=console.error;console.error=function(){window.__errs.push('console.error:'+Array.prototype.slice.call(arguments).map(String).join(' '));return oe.apply(console,arguments);};})();
` });
await page.cdp("Emulation.setDeviceMetricsOverride", { width:1440, height:900, deviceScaleFactor:1, mobile:false });
await page.cdp("Emulation.setTouchEmulationEnabled", { enabled:false, maxTouchPoints:5 });
await page.goto(encodeURI("file:///F:/path/to/map.html"));
await page.waitForFunction(() => innerWidth === 1440 && innerHeight === 900, undefined, { timeout: 8000 });
await page.waitForFunction(() => document.getElementById('loader') && document.getElementById('loader').classList.contains('hide'), undefined, { timeout: 25000 });
await page.waitForTimeout(450);
await page.keyboard.press('Escape');   // 跳过入场动画（等效点击 #arrivalSkip）
await page.waitForTimeout(1500);
```

### 必知的 6 个坑

1. **reload/goto 会重置视口**：`Emulation.setDeviceMetricsOverride/Touch` 在导航后可能回到默认 2560×1290。每次 `reload()` 后重新调用 metrics + touch，再 `waitForFunction(innerWidth===w && innerHeight===h)` 并 `page.evaluate(() => dispatchEvent(new Event('resize')))`。手机测试先在 390×844 设一次、reload、再设一次。
2. **`page.waitForFunction` 只接收一个参数**：需要多值时传对象：`waitForFunction((d) => innerWidth===d.w && innerHeight===d.h, {w,h}, {timeout:8000})`；不要写 `(fn, w, h, opts)`。
3. **触摸坐标要落在画布空白处**：默认跟随/移动端会有 `.scene-tag`、浮空按钮盖在屏幕中央；先用 `document.elementFromPoint(x,y)` 确认返回 `#gl`（主图）或 `#cgl`（城市）再 `Input.dispatchTouchEvent`。示例可用点：390×844 主图 `(80,300)/(100,560)/(290,560)`；手势脚本见下节。
4. **`page.fetch` 被 CORS 拦**（如下载 iCloud 缩略图）→ 用 Node `https` / Python `urllib`；页面内只做同源 CloudKit `page.fetch`。
5. **`page.waitForFunction` 超时会抛异常**：对非确定性 UI 用 `.catch(()=>{})` 后立即 `evaluate` 记录状态；不要静默忽略后当作通过。
6. **测试结束关闭任务空间**：`const t = await useTaskSpace(name); await t.finish({keep:[]});`，避免残留浏览器页占用。

## 3. 视口矩阵：默认进入图片墙位置

对每个视口，刷新后等待入场结束（Escape），测量：

- `#gallery` 未隐藏（`hidden=false`）且在视口内；
- `gallery` 矩形与 `title/views/navmode/playbar/legend/legendBtn`（城市为 `ctitle/cbar/cnavmode/cplaybar/clegend`）**均不相交**；
- `uiRects` 中存有与当前 `#gallery` 实测一致的矩形（验证 `positionGallery` 先于 `refreshUiRects`）；
- `#galleryList li` 数量 = 主照片数（58 示例）；
- `window.__errs.length === 0`。

| 视口 | 期望（示例 58 张主图） |
|---|---|
| 1920×1080 | 画廊 `[550,798,820,166]` 居中，位于播放条上方 |
| 1440×900 | `[310,618,820,166]`，不压左下图例（图例 right≈258） |
| 1366×768 | `[273,486,820,166]` |
| 1280×800 | 与图例重叠 → 自动贴图例右侧：`[270,518,820,166]` |
| 1024×768 | `[270,486,740,166]`（右侧 14px 边距） |
| 900×640 | `[270,358,616,166]` |
| 390×844（DPR2，触屏） | `[8,593,374,154]` 全宽，不压标题/视角/播放条 |
| 844×390（DPR2，触屏横屏） | 紧凑画廊高 ~87px，主图 `[8,201,828,87]`；城市 `[8,197,828,87]`；横屏明信片基数 0.72（主图约 153×127、城市约 188×156），不压画廊/标题/视角按钮 |

> 像素值随照片数/内容长度略有 ±5px 浮动；验收看"无 hits、inView、在播放条上方、uiRects 同步"这些不变量，而非死记坐标。

## 4. 功能验收清单

### 4.0 城市按钮全显 & 小手指引（v15）

- 主图 `#mainCityRow .vbtn` 数量 = `CITY_BTNS.length`（5）；每个按钮 `inView=true` 且位于首屏，`#mainCityRow.scrollWidth <= clientWidth`（无横向滚动）；390×844 / 844×390 同样全部可见。
- 默认进入（跳过入场后）：`.city-guide.on` 恰好 2 个，分别对齐 `CITIES3D.order[0..1]` 的按钮；对应按钮带 `.guide-target`。`body.arriving` 或 `body.pure` 时引导应为 `display:none`。
- 点击第一个城市引导 → `City.open` 且 `GUIDE.cityClicked[key]=true`；返回主图后该按钮引导与光环消失，第二个未点击城市仍显示。
- 主图设置 `#prog` 到前三张照片 `t+0.02`：`PC.idx` 0/1/2 时 `.main-pc-guide.on` 且气泡 `点击看大图` 在视口内、不遮面板；第 4 张（idx≥3）不再显示。点手/气泡 → 打开 `#pcard` 且该 idx 之后不再提示。
- 前两个走过的城市小地图（`City.key in CITIES3D.order[0..1]`）：`City.pidx` 0–2 且 `#cpostcard.show` 时 `.cpc-guide.on` 显示在明信片右下角；点它打开查看器并记录 `GUIDE.cityPcOpened[City.key:pidx]`；`pidx≥3` 后不显示。
- 回归：横屏 844×390 主图明信片（随播放出现）与城市明信片都不压 `title/views/title/cbar/gallery/playbar`。

### 4.1 默认状态与入场

- `follow === true`、`#btnFollow.on`、`overview` 按钮非 `.on`、`document.body.classList.contains('following') === true`。
- `#gallery` 默认打开且 `galleryCtx === 'main'`。
- 入场：`#arrival` 在视口内（横竖屏），`#arrivalSkip` 可点击 / Esc 可跳过；跳过或结束后 `ARRIVAL.done === true`，`#walker.on` 且小人在视口内。
- 默认在起点暂停（`playing === false`，`curT === 0`）；点 `#playbtn` 后 `curT` 增长且目标跟随 marker（`orbit.target.distanceTo(marker.position)` 很小）。

### 4.2 主地图：明信片 / 画廊 / 纯净 / 海拔 / 近景

- 把 `#prog` 设到若干照片 `t + 0.02`（用 `DATA.photos.find(p => p.fn === '...')` 取 `t`），断言：
  - `#postcard` 有 `.show`；`PC.idx` 对应照片；`#pcmodel`/`#pctime`/`#pcwhere`/`#pcidx` 与数据一致；
  - 明信片在视口内且不与 `title/views/navmode/playbar/gallery/legend` 相交（`fitCard` 避让有效）；
  - 画廊 `button[aria-pressed=true]` 等于 `PC.idx` 且滚动可视区域居中（±几个 px）。
- 点画廊某一张（`#galleryList button[data-gi=N]`）：`curT` 跳到该照片 `t+`，明信片/焦点更新；点 `#postcard` 打开 `#pcard` 查看器（`pmetaL` 机型、`pmetaR` 序号）；`#pclose` 关闭。
- 纯模式：按 `H` → `pureMode=true`，`#title/#views/#playbar/#gallery/#postcard` 均 `display:none`，地形/足迹仍渲染；`Esc` 或画布双击恢复，恢复后画廊仍为 N 项。
- 播放：点播放 1–2 秒，`curT` 增加、焦点随照片变化；暂停正常。
- 明信片站位（r186）：`#postcard` 与 `#walker` 的 `getBoundingClientRect()` 断言 `walkerTop - postcardBottom ≥ 8` 且两矩形不重叠（城市页对应 `#cpostcard` / `#cwalker`）。
- 画质（r186）：默认版有 Bloom 辉光且雪面不过曝；`?fx=0` 后处理关闭、画面无白雾；两种模式控制台均 0 报错。
- `#elev` 画布宽高 > 0；时间轴拖动后重绘。
- 近景：进入跟随（`#btnFollow`），`#detailBtn` 可见（无近景数据的行程应隐藏）；点开 `#detailView`，切换 `#dvTabs`、拖拽/滚轮缩放 `#dgl`、`#dvLocate` 定位，关闭后无报错；近景对照图 `#dvImg.src` 等于 `CLOSEUPS[item.photo]` 的 `thumb`。

### 4.3 城市小地图（核心：10 分钟 1 张）

逐个城市 key 点击 `#mainCityRow [data-city=key]`，等待 `City.open && City.key === key`，断言：

- `City.photos.length === City.photoSprites.length === City.photoU.length === #galleryList li 数 === cgalleryCount`；
- `City.photos` 全部在统一索引范围；无重复 10 分钟桶；`dt` 升序；
- 标题 `#ctitle` 的日期/张数、`#gallerySub` 含 `每 10 分钟 1 张`、`#cgalleryCount` 与 `City.photos.length` 一致；
- `#gallery` 自动打开（`galleryCtx === 'city'`）、不压 `ctitle/cbar/cnavmode/cplaybar/clegend`、位于 `cplaybar` 上方；桌面横屏城市会隐藏 `#ctitle` 避免压明信片；
- 从画廊点一张**扩充照片**（`data-gi >= DATA.photos.length`）：
  - `City.cur` ≈ 该照片 `t - City.win.t0 + 0.02`，`City.pidx` 为 `City.photos.indexOf(gi)`；
  - 明信片显示、`#cpmodel` 与该照片 `model` 一致、`#cpcidx` 为相对序号（如 `03 / 60`）；
  - `button[aria-pressed=true]` = gi 且可见；
  - 点 `#cpostcard` 打开查看器 `#pcard`，`pmetaR` 为 `途经照片 · 3 / 60`（相对该城市，而不是 61/101）。
- 回放节奏：`City.playing = true` 后采样（每 0.2–0.3s）约 3–9 秒：
  - `City.cur` 持续增长；`City.pidx` 依次变化；画廊焦点 `aria-pressed` 跟随；
  - 同一张照片至少停留约 ≥0.5s（1× 下理论 0.8s，采样误差允许）；`#cpostcard` 有 `.show`；0 报错。
- `#cback` 返回：`City.open=false`、`galleryCtx==='main'`、`#gallery` 打开且恢复 N 项主图照片。
- 手机竖屏 390×844 与横屏 844×390 至少各测 1–2 城 + 新增照片点击；横屏城市明信片不与画廊相交。

### 4.4 触屏手势（390×844 触摸模拟）

先确认 `matchMedia('(pointer:coarse)').matches`（CDP touch 模拟下）；`#navmode` 隐藏。用 `Input.dispatchTouchEvent`：

```js
const touch = (type, pts) => page.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(p => ({ x:p[0], y:p[1], id:p[2] })) });
// 单指拖 6 步：
await touch("touchStart", [[80,300,1]]);
for (let i=1;i<=6;i++) await touch("touchMove", [[80+i*8, 300+i*4, 1]]);
await touch("touchEnd", []);
```

| 手势 | 断言（主图与城市均测） |
|---|---|
| 单指拖 | `goal.target` 移动 > 5；`theta/phi/radius` 基本不变；`follow` 退出为 false |
| 双指同向拖（如 `[100,560,1],[290,560,2]` 各 +42,+18） | `dTheta ≈ -0.219`、`dPhi ≈ -0.076`；`dTarget ≈ 0`、`dRadius ≈ 0` |
| 双指开合（如 90→174 px） | `radius` 按比例缩小（430→~222）；`theta/target` 不变 |
| 单指轻点画布光点（在视口内） | 无拖动位移时能选中照片/关闭明信片；轻点空白不改目标点 |

鼠标（桌面）：左键拖 = 旋转（`dTheta/dPhi` 变，`dTarget=0`）；Shift+拖 = 平移（`dTarget>0`，`dTheta≈0`）；滚轮缩放；`#navmode` 可见可切换。

### 4.5 纯净模式与近景（回归）

- `H` / `Esc` / 画布双击（含触屏双击）切换纯净模式，UI 隐藏但画布继续渲染，`window.__errs=[]`。
- 近景弹层内 `#dgl` 画布尺寸 > 0；拖拽/滚轮改变 `DETAIL.goal.theta/radius`；标签切换 `DETAIL.cur.id`；`#dvLocate` 关闭弹层并定位（城市内定位 `City.cur`；主图定位 `curT` 且 `follow=true`）。

## 5. 截图人工核对（必须）

用 `page.screenshot({ path })` 保存并实际查看（`ViewImage`）：

1. 桌面 1440×900 默认主图（入场前/后各一张，带前两个城市按钮的手指引导）+ 全景 + 第一张明信片引导；
2. 桌面城市（长白山 / 哈尔滨各一张，最好已点开扩充照片）；
3. 手机 390×844 默认主图 / 城市；
4. 手机 844×390 横屏城市；
5. 纯模式 / 近景（至少一张）。

检查视觉：标题/图例/画廊不互相压；明信片不压浮层；足迹四层颜色和起终点正确；小人造型与姿态、树/雪/河海分布自然；城市地图照片光点不过密遮挡；文字无溢出换行。

## 6. 常见失败排查

| 现象 | 原因/修复 |
|---|---|
| 页面一直停在 loader / 白屏，控制台有 `TypeError` | 先看 `window.__errs` 首个报错；常见 `markerPosAt` 缺 phase、`buildStack` 传入对象、新加代码用了 TDZ 常量 |
| 默认进入图片墙压图例/视角按钮 | `positionGallery` 未在 `refreshUiRects` 前执行，或宽度 ≤640/短横屏 CSS 未生效 |
| 明信片压画廊/图例 | `uiRects` 未同步（先 `positionGallery` 再 `refresh`）；或屏太矮未走短屏缩放补丁 |
| 城市地图画廊点不动/被挡住 | `body.city-open #gallery` z-index；`cback` 命中被 `#cbar` 的 `pointer-events` 继承 none（需首行 `pointer-events:auto`） |
| 点击城市新增照片报 `Cannot read properties of undefined` | 漏改某处 `DATA.photos[idx]` → 应为 `PHOTO(idx)`；检查 `photoSprites`/`City.spritesByGlobal` |
| 城市回放停在某张不再前进 | 节奏控制写成渐近式 `rate = remain/0.8`；必须用 `City.photoAt` 等待后越过（见 `template-guide.md`） |
| 手机上双指手势没反应 | `reload` 后没重设 metrics/touch；或触点落在 `.scene-tag`/按钮而非 `#gl/#cgl` |
| `validate_build.py` FAIL `END_T ... != duration` | 模板 `BASE_MS/END_T/#prog max` 仍是旧行程；三处同步改 |
| 10 分钟桶重复 / 索引越界 | 删除/替换照片后忘了重排城市 `photos` 或 `cityPhotos` 统一索引 |

## 7. 交付打包

- 保留 `*.bak`（模板、数据、旧 HTML）；验证脚本/截图放项目 `tmp/verify.../`，不要放进技能包。
- 结果同时提供：页面路径、验证结论（数字 + 0 报错 + 视口列表）、备份路径、已知限制（无 GPS 归位、未纳入的素材、未做项）。
- 更新验证报告/项目记忆；结束浏览器任务空间。
