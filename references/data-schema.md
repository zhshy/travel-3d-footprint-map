# `trip3d_data.json` 数据结构规范

顶层为一个 JSON 对象，模板通过 `const DATA = __TRIP_DATA__;` 注入。照片缩略图、城市贴图均为内嵌 data URI；建议全文件 minified（`separators=(",",":")`）。

## 顶层字段

| 字段 | 类型 | 必需 | 说明 |
|---|---|---|---|
| `dem` | object | ✓ | 主地图 DEM：`{lonMin, lonMax, latMin, latMax, gw, gh, heights:[int m...]}`；`heights` 行 0 = 北、列 0 = 西 |
| `rivers` | list | ✓ | 河流 `{n, r, c, p:[[lon,lat],...], main}`；`r` 相对宽度，`c` 类别，`main` 是否主干 |
| `lakes` | list | ✓ | 湖泊 `{n, p:[[lon,lat],...]}` |
| `cities` | list | ✓ | 城市 `{n, x, y, p, r, v}`；`p` 人口、`r` 相对半径、`v` 是否到访（1 金色 / 0 蓝点） |
| `stops` | list | ✓ | 站点，至少 2 个；按行程顺序 |
| `phases` | list | ✓ | 行程阶段，按时间升序且首段 `t0=0` |
| `photos` | list | ✓ | 主地图照片（`0..N-1`），按 `dt` 升序，`站点×小时桶` ≤1 张 |
| `labels` | list | ✓ | 地标标签 `{t, s?, x, y, k}`；`k` ∈ `peak / sea / city / river / poi` 等 |
| `water` | list | ✓ | 未经过河湖/城市蓝点 `{x, y, s, k, n}`；`s` 光点相对大小 |
| `cities3d` | object | ✓ | `{order:[cityKey...], list:{cityKey:CityData}}`，`order` 与 `list` 键一致 |
| `cityPhotos` | list | 城市扩充时 | 城市额外照片（统一索引 `len(photos)..`）；字段同 `photos`，可多 `src` |

`BASE_MS`、`END_T`、`#prog max` 不在 JSON 中，位于模板，必须与 `phases` 最大 `t1` 一致（`validate_build.py` 会校验）。

## stops 与 phases

```json
{
  "id": "changbai", "name": "长白山 · 华美胜地", "sub": "吉林 · 长白山西坡雪原",
  "date": "02·13 — 02·16", "lon": 127.52, "lat": 41.962,
  "blurb": "雪岭与红松林海 · 雪场海拔 858–966 m · 越野滑雪 15 km",
  "fog": [[127.536, 42.036], [127.548, 42.036], "…"]
}
```

- `fog`：该站世界迷雾已点亮走廊抽稀折线 `[[lon,lat],...]`；模板将其作为主路线，并按站连接成整条飘带。
- `phases`：
  - 停留：`{"k":"stop","t0":22.5,"t1":99.5,"idx":1,"label":"长白山 · 华美胜地","sub":"02·13 13:00 — 02·16 18:00 · 度假区 / 滑雪"}`
  - 移动：`{"k":"move","t0":99.5,"t1":116.5,"a":1,"b":2,"label":"前往哈尔滨","sub":"02·16 18:00 → 02·17 11:00 · 高铁 + 摆渡"}`
  - `idx` 是 `stops` 数组下标；`t0/t1` 为相对起点的**小时数**（可浮点）。所有 phase 首尾相接。
- 模板运行期推导：
  - `STOP_WIN[stopId] = {t0, t1, hideT}`，`hideT` = 下一个 stop 阶段的 `t0`（用于明信片/照片隐藏）。
  - 主时间轴 `t0..END_T`；`ph.t = (dt +08 - BASE_MS)/3600e3`。
  - 城市窗口 = 该城照片所属 stop 的 `STOP_WIN` 的 `min(t0)` 到 `max(t1)`。

## photos / cityPhotos

```json
{
  "i": 37, "dt": "2026-02-18 16:36", "lat": 45.7691, "lon": 126.6215,
  "stop": "harbin", "model": "NIKON Z 7_2", "fn": "IMG_6350.JPG",
  "thumb": "data:image/jpeg;base64,/9j/4AAQ…", "src": "icloud"
}
```

| 字段 | 说明 |
|---|---|
| `i` | 仅主照片使用：0 基序号（可选，便于追溯）；`cityPhotos` 不需要 |
| `dt` | `YYYY-MM-DD HH:MM`，行程本地时区（+08:00），分钟精度；必须能 `strptime("%Y-%m-%d %H:%M")` |
| `lat/lon` | WGS-84 十进制度；无 GPS 时用站点/同事件实测坐标并在交付清单注明 |
| `stop` | 必须是 `stops[*].id`；决定显示名、隐藏时刻、城市窗与城市归属 |
| `model` | 机型显示（如 `NIKON Z 7_2`、`iPhone 16 Pro`、`iPhone 14 Pro Max`） |
| `fn` | 原文件名（去重、清单追溯用） |
| `thumb` | 内嵌 JPEG data URI，长边约 460px；**不要嵌原图或 HEIC base64** |
| `src` | 可选：`icloud` / `quark` / `album`（模板不依赖，清单统计用） |

- 主规则：`photos` 按 `stop + hour` 最多 1 张（示例 58 张，Nikon 30）。
- 城市扩充：`cityPhotos` 为未占 10 分钟桶补片（示例 43 张），`stop` 必须落到对应城市 stop（延边拆 `yanji`/`beipo`）。
- 排序：`photos` 与 `cityPhotos` 各自按 `dt` 升序；`validate_build.py` 会校验主表排序与城市合并桶不重复。
- JSON 体积：`thumb` 占大头；构建脚本会 minified 输出到 HTML。

## cities3d

`order` 是切换胶囊/按钮显示顺序；`list` 的 key 与模板 `CITY_BTNS` 的 key 保持一致（模板也要同步改）。

```json
"harbin": {
  "key": "harbin", "name": "哈尔滨 · 冰城", "eyebrow": "CITY MAP · 哈尔滨",
  "sub": "黑龙江 · 松花江畔", "dates": "2026.02.17 — 02.19 · 3 天 · 26 张",
  "lon0": 126.3, "lon1": 126.98, "lat0": 45.52, "lat1": 45.97,
  "gw": 260, "gh": 245, "vscale": 24, "theta": 0.2, "phi": 0.95,
  "heights": [125, 122, 123, "…"],
  "tex": "data:image/jpeg;base64,/9j/4AAQ…",
  "trees": [[126.6218, 45.6129], "…"],
  "routes": [[[126.56625, 45.70375], "…"]],
  "water": [[lon, lat, size]],
  "cities": [[lon, lat, size]],
  "labels": [{"t": "松花江", "x": 126.705, "y": 45.825, "k": "river"}],
  "bld": {"x": 126.6, "y": 45.766, "n": 26, "spread": 0.045},
  "km": 52.8, "stats": {"fog": 16163, "hmin": 66, "hmax": 213},
  "photos": [87, 88, 32, "…"]
}
```

| 字段 | 说明 |
|---|---|
| `name/eyebrow/sub/dates` | 城市标题栏文案；`dates` 含张数，要随照片数更新 |
| `lon0/lon1/lat0/lat1` | 城市 bbox；DEM 与贴图按此范围铺满城市场景 |
| `gw/gh` | DEM 网格列/行数；`heights.length == gw*gh`（行 0 = 北） |
| `vscale` | 高程夸张系数（城市 8–24；山城/雪岭可 11，城市建筑高 24） |
| `theta/phi` | 城市默认相机方位/俯仰（弧/角度见模板城市 orbit） |
| `tex` | 城市地形贴图 JPEG data URI（约 110 KB，可略小于主图） |
| `trees` | `[lon,lat]` 列表，约 1500 个；模板按 `Tree.js` 生成实例化森林 |
| `routes` | 该城世界迷雾走廊折线数组（`[[[lon,lat],...],...]`），模板按端点自动拼接成一条回放轨迹（`chainCurve`） |
| `water/cities` | 城内地物蓝点 `[[lon,lat,size],...]`（可空） |
| `labels` | 城内地标 `{t,x,y,k}`；`k` 如 `river/poi/peak`，显示旅游/地理文字 |
| `bld` | 建筑簇：`x,y` 中心、`n` 数量、`spread` 经度尺度（度）；模板 `buildCityScene` 生成金色建筑体 |
| `km/stats` | 标题栏公里数（`routes` 长度）与室内海拔范围（可仅展示）；`stats.fog` 可选 |
| `photos` | **统一索引数组**：`< len(DATA.photos)` 引用主照片，`>= len` 引用 `DATA.cityPhotos[gi-len]`；按 `dt` 升序 |

## 城市 `photos` 统一索引示例

```python
n_main = len(DATA["photos"])
unified = DATA["photos"] + DATA["cityPhotos"]
for city in DATA["cities3d"]["list"].values():
    idxs = sorted(city["photos"], key=lambda gi: unified[gi]["dt"])
    assert len({unified[gi]["dt"][:14] + str(int(unified[gi]["dt"][14:16]) // 10 * 10) for gi in idxs}) == len(idxs)
```

模板中 `PHOTO(gi) = gi < DATA.photos.length ? DATA.photos[gi] : DATA.cityPhotos[gi - DATA.photos.length]`，城市分支已统一改用 `PHOTO`；新增/删除主照片后需重排统一索引、`CLOSEUPS[*].photo`、`photoStack`。

## DEM 计算约定（模板）

- 主图：`lon = lonMin + (lonMax-lonMin)*col/(gw-1)`，`lat = latMax - (latMax-latMin)*row/(gh-1)`；`heights[row*gw+col]` 单位米；模板 `hKm(lon,lat)` 双线性采样后按 km 缩放。
- 城市：`lon0..lon1`、`lat0..lat1` 铺 `gw×gh`；`vscale` 把 `heights/1000*vscale` 变成世界单位。`build_dem_grid.py` 输出可直接填入 `dem` 或 `cities3d.list[key]`（去掉 bbox 字段名相同）。
- 高程为负（海面）时模板会 `max(0,...)` 或按海面处理；确保 bbox 不包含大片异常值。

## 最小骨架

```json
{
  "dem": {"lonMin": 0, "lonMax": 1, "latMin": 0, "latMax": 1, "gw": 2, "gh": 2, "heights": [0, 0, 0, 0]},
  "rivers": [], "lakes": [], "cities": [],
  "stops": [{"id": "s1", "name": "起点", "sub": "城市", "date": "01·01", "lon": 0.5, "lat": 0.5, "blurb": "", "fog": [[0.5, 0.5]]}],
  "phases": [{"k": "stop", "t0": 0, "t1": 2, "idx": 0, "label": "起点", "sub": ""}],
  "photos": [{"i": 0, "dt": "2026-01-01 10:00", "lat": 0.5, "lon": 0.5, "stop": "s1", "model": "iPhone 16 Pro", "fn": "IMG_0001.JPG", "thumb": "data:image/jpeg;base64,…"}],
  "labels": [], "water": [],
  "cities3d": {"order": [], "list": {}},
  "cityPhotos": []
}
```

真实使用必须有至少 1 个城市才能使用小地图；无需小地图时可移除相关模块或保留空列表，但模板 `CITY_BTNS`/`CITIES3D.order` 为空即可。
