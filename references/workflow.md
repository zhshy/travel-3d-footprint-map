# 从零制作一套 3D 旅行足迹地图

本流程复刻「东北线 3D 足迹地图」v1–v14 的最终做法：真实 DEM + 世界迷雾 + 照片 + 城市小地图 + 单文件离线 HTML。所有脚本路径相对技能根目录。

## 0. 范围与素材清单

先列出并确认：

- **行程窗口**：起点日期时间（含时区）、终点、总小时数。示例：`2026-02-12 14:30` → `2026-02-22 16:00`（+08:00），共 `241.5 h`。
- **站点 `stops`**：按抵达顺序列 `id / name / sub / date / lon / lat / blurb / fog`。id 用简单英文（`mutianyu`、`changbai`、`harbin`、`yanji`、`beipo`、`shenyang`），站点坐标取住宿/核心活动点。
- **阶段 `phases`**：停留段 `{k:"stop", idx, t0, t1, label, sub}`，移动段 `{k:"move", a, b, t0, t1, label, sub}`。`t0/t1` 是相对行程起点的小时数。
- **城市小地图**：确定哪些城市做独立 z11 小地图（示例 5 城：慕田峪 / 长白山 / 哈尔滨 / 延边（延吉 + 北坡）/ 沈阳），每城 bbox 与包含的 stop id。
- **可用素材**：照片元数据（iCloud / 夸克 / 相册）、世界迷雾同步目录、华为健康导出、网络（DEM/地理数据/缩略图下载）。详细取数见 `data-sources.md`。

### 时间换算

固定 +08:00：

```python
TZ = datetime.timezone(datetime.timedelta(hours=8))
t0 = datetime.datetime(2026, 2, 12, 14, 30, tzinfo=TZ)
t = (datetime.datetime.strptime(dt, "%Y-%m-%d %H:%M").replace(tzinfo=TZ) - t0).total_seconds() / 3600
```

模板端对应：

```js
const BASE_MS = Date.UTC(2026, 1, 12, 6, 30, 0); // 当地 14:30 - 8h
function dtToT(dt){ /* Date.UTC(Y,M-1,D,H,M) - 8h - BASE_MS 后除以 3600e3 */ }
const END_T = 241.5; // 必须等于 phases 最大 t1
```

同时把 `<input id="prog" max="241.5">` 改成同一数值。

## 1. 站点与阶段数据

用行程单/机票/酒店/照片时间反推每段停留与移动，示例（2026 东北线）：

| 阶段 | t0–t1 (h) | 说明 |
|---|---|---|
| stop 慕田峪 | 0–2.5 | 02·12 14:30–17:00 |
| move 前往长白山 | 2.5–22.5 | 02·12 17:00 → 02·13 13:00 |
| stop 长白山 | 22.5–99.5 | 02·13 13:00 → 02·16 18:00 |
| move 前往哈尔滨 | 99.5–116.5 | → 02·17 11:00 |
| stop 哈尔滨 | 116.5–168.5 | 02·17 11:00 → 02·19 17:00 |
| move 前往延吉 | 168.5–188.5 | → 02·20 11:00 |
| stop 延吉 | 188.5–197.5 | 02·20 11:00–20:00 |
| move 前往长白山北坡 | 197.5–216.0 | → 02·21 14:30 |
| stop 长白山北坡 | 216.0–219.5 | 02·21 14:30–18:00 |
| move 前往沈阳 | 219.5–239.0 | → 02·22 13:30 |
| stop 沈阳 | 239.0–241.5 | 02·22 13:30–16:00 |

- 停留时段尽量覆盖该站全部照片时间，并给 `STOP_WIN.hideT`（下一站抵达时刻）留余量；照片晚于终点的要剔除或调整。
- 模板 `STOP_WIN` 由 `phases` 自动推导：`t0/t1` 与 `hideT = 下一个 stop 阶段的 t0`。
- 城市窗口在打开城市时由该城照片所属 stop 的 `STOP_WIN` 合并得到（多站城市取最早 t0、最晚 t1）。

## 2. 世界数据（主地图）

### 2.1 DEM 与地形贴图

1. 选定 bbox：沿路线外扩（示例 113.6–132.6°E，38.2–48.2°N，覆盖华北到东北、朝鲜半岛北侧）。AWS Terrarium z8 网格取约 340×240：
   ```bash
   python scripts/build_dem_grid.py --bbox 113.6,132.6,38.2,48.2 --gw 340 --gh 240 \
       --zoom 8 --out dem_grid.json --cache dem_cache_z8 --proxy http://127.0.0.1:7890
   ```
   输出 `{"lonMin","lonMax","latMin","latMax","gw","gh","heights":[... 行0=北 ...]}`，直接作为 `DATA.dem`。
2. 烘焙 `terrain_tex.jpg`（约 1400×1004，200 KB 左右）：由 DEM 计算坡度/山脊遮罩，叠加 fbm 噪声：
   - 高海拔雪峰白 `#eef3f6` → 雪原灰白；
   - 中低海拔雪覆针叶林墨绿 `#1e4a3f` / `#2a5a4a`；
   - 平原/海岸雪原 `#c9d8e4`；海面/境外深蓝黑 `#0b1826`；
   - 用 Land/城市 mask 叠加夜间蓝灰与灯光纹理，再做山体阴影（hillshade）。
   输出 JPEG 即可（模板把它转成 Three.js CanvasTexture 贴到 DEM 上）。
3. 树点 `trees.json`：`[[lon, lat], ...]`，示例主图 4200 个点，按植被/地形/避开水体与城市散布；城市每城 1500 点。模板按 hash 从 `TREE_SET` 选雪松 85% / 白桦 15%，自动缩放落点。

### 2.2 河湖、城市、标签、蓝点

- `rivers` / `lakes`：裁剪到 bbox 的 Natural Earth 10m 河湖（示例 35 条河、18 个湖），模板 `rivers` 用于 3D 河道/雪线，`lakes` 填充水面。
- `cities`：主要城市 `{n, x, y, p, r, v}`（`p` 人口，`v` 是否到访）；`labels`：峰/山口/雪原等地标 `{t, s, x, y, k}`（如「长白山 · 天池 2,189 m」，`s` 副标注，`k: "peak"`）。
- `water`：**未经过的河湖/城市**蓝点 `{x, y, s, k, n}`，`s` 为相对大小，模板以径向发光 Sprite 静态渲染（无粒子扩散）。经过的河湖（如松花江、长白山天池）不放进 `water`，改在河道/湖面显示。
- `stops[*].fog`：世界迷雾已点亮走廊 `[[lon,lat],...]`（见 §3），模板会把它画成主路线并生成贴地飘带；`route` 不单独存，直接按 stop 连接。
- `TRAIL` 会自动串联各 stop 的 `fog`，按 `phases` 的 stop/move 分段，绘制四层贴地飘带（`#533824/#fff2ca/#ffb94b/#fb7128`）。

## 3. 世界迷雾解析与路线提取

1. 把 Fog of World 同步目录（如 `F:/FogOfWorld-Sync`，539 个 12 字符文件）解析为区域已点亮格点：
   ```bash
   python scripts/parse_fog_tiles.py --src "F:/FogOfWorld-Sync" \
       --bbox 113.5,132.8,37.8,48.8 --out fog_cells_region.json --summary
   ```
   输出 `[[lon, lat], ...]`（示例 190 万格点 = 区域内所有点亮像素）。
2. 以每个站点/候选城市为中心取半径邻域内的格点，做连通域/BFS 直径路径，再用 RDP 抽稀成 100–300 点折线，作为：
   - `stops[*].fog`：该站主要轨迹；
   - `cities3d.list[city].routes`：`[ [[lon,lat],...], ... ]`（可多段走廊，模板会按端点距离首尾拼接）。
3. 路线折线顺序要朝向下一个站点/首张照片方向（模板 `chain` 会自动判断反向）；若方向反了，主回放或小人会从错误端出发。

## 4. 照片池与主地图选片

### 4.1 建立统一照片池

每条照片最少包含：
`dt`（当地 `YYYY-MM-DD HH:MM`，trip 时区）、`lat`、`lon`、`model`、`fn`、`stop`，以及缩略图 `thumb`、`src`（`icloud` / `quark` / `album`）。

- **带 GPS 照片**：iCloud 元数据 / 相机 EXIF 的经纬度直接使用（保留 4–5 位小数）。
- **无 GPS 原片**（夸克 Nikon、部分 iPhone）：只能按「事件文件夹 + EXIF `DateTimeOriginal`」归到站点，坐标用同事件实测点或站点坐标；在落地清单里标注"事件/站点坐标(原图无GPS)"，不得声称精确位置。
- **禁止**：把用户明确要求删除的照片重新加入（示例排除 `IMG_6159.HEIC`）。
- 时区异常核实（示例 +0300 的俄罗斯行程为真实、+0500 某批为设备异常，以照片内容/同组照片为准）。

### 4.2 主地图：`站点 × 小时` 最多 1 张

- 先按 `stop + hour` 分桶，优先机型顺序（示例：`NIKON Z 7_2` > `iPhone 16 Pro` > `iPhone 14 Pro Max` > `iPhone 15 Pro` > `iPhone 15`），再取桶内最早/最有代表性的一张。
- 结果作为 `DATA.photos`（0..N-1），按 `dt` 升序；示例最终 58 张（Nikon 30 / iPhone 14 PM 20 / iPhone 16 Pro 8），小时/站点覆盖 2/12 15:24 → 2/22 15:24。
- 若用户追加「优先 Nikon / 某机位更好」：在同一 `站点×小时` 桶内替换并更新 `fn/model/lat/lon/dt/thumb`，每次重新核对索引。
- 缩略图：长边 460px、JPEG q76–82、base64 `data:image/jpeg;base64,...`；单张约 12–50 KB。

### 4.3 城市小地图：`城市范围 × 10 分钟` 最多 1 张（扩充）

目标：城市小地图照片密度高于主地图。示例做法（v14）：

1. 候选池：行程窗口内全部带 GPS 照片（示例 iCloud 554 张），并按模型优先。
2. 对每个城市：
   - 以城市 bbox（`cities3d.list[key]` 的 `lon0/lon1/lat0/lat1`）筛候选；必要时叠加 stop 时间窗；
   - 锁定主地图已选入该城的照片（`1/31/15/8/3` 张）为"已占桶"；按 `floor(分钟/10)*10` 计算 10 分钟桶；已占桶直接跳过；
   - 对剩余每个 10 分钟桶选 1 张（机型优先、时间最早），且排除已删除文件；
   - 新照片追加到 `DATA.cityPhotos`（统一索引 = `len(DATA.photos) + j`），字段与主照片一致（`dt/lat/lon/model/fn/thumb/stop/src`）；
   - `stop` 归属：单站城市 = city key；多站城市（延边）= 按时间/位置分到 `yanji` 或 `beipo`；
   - 缩略图 460px JPEG q82。
3. 合并每城 `cities3d.list[key].photos = 原有主选索引 + 新索引`，按 `dt` 升序；校验 10 分钟桶唯一、索引在统一数组范围内；同步 `dates` 文案（如 "60 张"）。
4. 示例新增 43 张：长白山 +29、哈尔滨 +11、延边 +2、沈阳 +1；最终 1 / 60 / 26 / 10 / 4 张。若用 `scripts/select_photos.py` 做 10 分钟桶选片，可用 `--exclude-slots-from` 跳过已占桶、`--exclude-files` 排除文件、`--min-gap-min 10` 做严格间隔。
5. 说明口径：10 分钟桶与主地图"每小时桶"同口径（固定桶内 ≤1 张，跨桶边界可相邻）。若要求任意相邻两张 ≥10 分钟，改用 `--min-gap-min 10`，并在文档中说明取舍。

### 4.4 增删照片后的索引维护

任何增删、重排都要一次性重算：
- `DATA.photos` / `DATA.cityPhotos` 排序；
- `cities3d.list[*].photos`（统一索引）；
- `CLOSEUPS[*].photo`（示例 wall 0 / forest 6 / ridge 28 / ice 41=IMG_6350）；
- `photoStack`（画廊切换按钮叠片，示例 `[0, 22, 56]`）；
- 城市 `dates` 与 `#title`/loader/注释里的"58 张"数字；
- 外侧 CSV/清单索引（删除后索引大于删除位的都 -1）。

## 5. 城市小地图 3D 数据（`cities3d`）

每城：
- `key/name/eyebrow/sub/dates`：`CITY MAP · 城市名`、副标题、`2026.02.17 — 02.19 · 3 天 · 26 张`。
- `lon0/lon1/lat0/lat1`：bbox（略大于活动范围，示例哈尔滨 126.3–126.98E / 45.52–45.97N）。
- `gw/gh`（约 260×220）、`vscale`、`theta/phi`（默认机位）、`heights`：`build_dem_grid.py --zoom 11` 生成的 DEM 数组（行 0=北），模板按 bbox 重建网格。
- `tex`：`data:image/jpeg;base64,...` 城市地形贴图（约 110 KB，样式同主图，雪原/城市街区/江面/林地）。
- `trees`：1500 个 `[lon,lat]`；`routes`：走廊折线数组；`water`：`[[lon,lat,size],...]`；`cities`：蓝点城市 `[[lon,lat,size],...]`；`labels`：`{t,x,y,k}`（地标/山名）；
- `bld`：`{x, y, n, spread}` 或明确的建筑簇数据（模板城市建筑模块生成金色建筑群；若暂时没有数据可给一个中心点与小数量）；
- `km/stats`：显示用里程与海拔范围；
- `photos`：统一照片索引数组（主选 + 10 分钟扩充），按时间升序。

> 城市窗口不需要写进数据；模板 `openCity` 会根据 `City.photos` 所属 stop 的 `STOP_WIN` 计算 `City.win`、`City.dur`。因此城市扩充照片的 `stop` 必须正确。

## 6. 组装 `trip3d_data.json`

将 §2–§5 合并成一个 JSON（建议 minified）：

```json
{
  "dem": {...}, "rivers": [...], "lakes": [...], "cities": [...], "stops": [...],
  "phases": [...], "photos": [...], "labels": [...], "water": [...],
  "cities3d": {"order": [...], "list": {...}}, "cityPhotos": [...]
}
```

字段细节见 `data-schema.md`。

## 7. 模板配置（新行程必须改）

复制 `assets/trip3d_template.html` 为项目模板，逐项替换（精确位置见 `template-guide.md`）：

1. `<title>东北线 · 3D 足迹地图 · 2026.02.12 — 02.22</title>`
2. `#title` 内 `eyebrow`、`<h1>雪国十一日<small>…</small></h1>`、`.sub` 路线与说明（"58 张实拍…"）。
3. loader 文案（"正在点亮雪国版图 / 加载…58 张实拍…"、"雪国版图已点亮"）。
4. `BASE_MS`、`END_T`、`#prog max`（与 phases 一致）。
5. `CITY_BTNS`（渲染到 `#mainCityRow`，与 `cities3d.order` 对应；若城市数不是 5 个要增删按钮并检查 CSS 换行；≤640px 用 `flex-wrap:wrap` 全部显示，不横向滚动）。
6. `CLOSEUPS`：每个近景需 `id/type/city/stop/lon/lat/photo/title/place/badge/desc`；`photo` 索引指向 `DATA.photos`，注意与城市/主图索引约定一致。
7. 图例/标题中的行程专属文本（如"到访过的河湖（松花江 · 长白山天池）"、pcstamp "雪国明信片"）。
8. 保持各占位符 `/*__THREE_JS__*/`、`/*__EZ_TREE_JS__*/`、`/*__TREE_V8__*/`、`__TRIP_DATA__`、`__TEX_DATA__`、`__TREES__` 各出现一次。
9. 引导默认指向 `CITIES3D.order` 前两个城市按钮（慕田峪、长白山）与主图/前两城前三张明信片，无需改配置；若新行程希望引导其他城市，改 `updateHandGuides()` 中的 `slice(0,2)`/`idx <= 2` 条件。

## 8. 合成、静态校验与浏览器验收

```bash
python scripts/build_trip3d.py --data trip3d_data.json --out map.html \
    --trees trees.json --tex terrain_tex.jpg
python scripts/validate_build.py map.html
```

- `validate_build.py` 应 PASS：再次提醒检查 `END_T/#prog max` 与 `durationHours` 是否一致；若不一致在模板改 `BASE_MS/END_T/max`。
- 然后按 `verification.md` 用 `ego-browser` 实测并截图；保留 `.bak`。
- 最终交付 `map.html`、可选 CSV（落地照片清单/新增照片清单）、验证报告与截图路径。

## 9. 建议的迭代顺序

先保证「地形 + 路线 + 光点 + 单张明信片」可用，再补「画廊/城市小地图/小人/步速/近景/手势/10 分钟扩充」。每加一层都跑一遍 `validate_build.py` 与最小浏览器回归，避免一次引入多个变量。所有视觉/交互规则以 `template-guide.md` 为准。
