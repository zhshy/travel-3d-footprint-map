# 数据源、接口与取数坑（实测记录）

所有来源只用于「准备离线数据」；最终 HTML 不请求任何外部 URL。

## 1. iCloud 照片（CloudKit Web API，主照片池）

适用：iPhone 用户「这一年去了哪 / 照片足迹」。网页版 iCloud 照片本身可访问，关键是复用浏览器登录态调 CloudKit。

### 1.1 抓取全量资产元数据

1. 在可控制浏览器（ego-browser 或用户已登录的 Chrome）打开 `https://www.icloud.com.cn/photos/`，等待加载完成。
2. 从已登录页面内用 `page.fetch`（同源/携带 `credentials: "include"`）请求 CloudKit：
   - 查询端点（从页面网络请求中复制完整 URL 参数更稳）：
     `https://p216-ckdatabasews.icloud.com.cn/database/1/com.apple.photos.cloud/production/private/records/query?remapEnums=true&getCurrentSyncToken=true&dsid=<dsid>&clientBuildNumber=<...>&clientMasteringNumber=<...>&clientId=<...>`
   - 账户专属 `zoneID` 长这样（从请求体复制，不要写死别的账号）：
     `{ "zoneName": "PrimarySync", "ownerRecordName": "_a21b47e01a0a536d36ecf10bcc824074", "zoneType": "REGULAR_CUSTOM_ZONE" }`
   - 分页请求体：
     ```json
     {
       "query": {
         "recordType": "CPLAssetAndMasterByAssetDateWithoutHiddenOrDeleted",
         "filterBy": [
           {"fieldName": "direction", "comparator": "EQUALS", "fieldValue": {"value": "DESCENDING", "type": "STRING"}},
           {"fieldName": "startRank", "comparator": "EQUALS", "fieldValue": {"value": 100, "type": "INT64"}}
         ]
       },
       "zoneID": { ... },
       "resultsLimit": 200
     }
     ```
   - **坑**：`startRank` 的 `value` 必须是 JSON number，字符串会报错；每页推进 `rank + 100`（实测 `resultsLimit:200` 时），每页 `records` 同时含 `CPLAsset` 与 `CPLMaster`（通过 `masterRef.value.recordName` 关联）。以 `assetDate < 截止时间` 或空资产页结束；单次运行限制页数（如 40 页）防跑飞。
3. 每个资产落一行 ndjson：
   - Asset：`a`(recordName), `d`(assetDate ms UTC), `tz`(timeZoneOffset), `du`, `fav`, `hid`, `m`(master recordName)
   - Master：`it`(itemType), `fn`(filenameEnc base64 解码), `w/h`(原始宽高), `meta`(mediaMetaDataEnc base64 二进制 plist，内含 `{GPS}`)
   - 窗口内 554 张带 GPS 照片示例机型分布：iPhone 14 Pro Max 263 / iPhone 16 Pro 180 / NIKON Z 7_2 96 / iPhone 15 Pro 10 / iPhone 15 5。

### 1.2 解析 GPS、时间与机型

- 文件名：`base64 → utf8`。
- GPS：`mediaMetaDataEnc` base64 解码 → `plistlib.loads` → 取 `{GPS}` 字典（经纬度、海拔）；缺 GPS 的记录放弃坐标、不要编造。
- 时间：`assetDate` 是 UTC 毫秒；结合 `tz` 或统一按行程时区（+08:00）生成 `dt="YYYY-MM-DD HH:MM"`。注意 `tz` 异常值（历史项目出现 +0300 真实俄罗斯行程、+0500 设备异常）；用照片内容、相邻照片与国家/城市交叉验证。
- 型号：从 Master 元数据/媒体字典读取（如 `NIKON Z 7_2`、`iPhone 14 Pro Max`、`iPhone 15 Pro`、`iPhone 16 Pro`）。

### 1.3 缩略图：lookup 必须用 Master 记录名

1. 批量 `POST .../private/records/lookup?remapEnums=true&getCurrentSyncToken=true`，每批 20–24 条：
   ```json
   { "records": [{"recordName": "<master recordName>"}], "zoneID": { ... } }
   ```
   - **坑 A**：传 asset 的 `recordName` 只会返回 asset 字段，**没有 `resJPEGThumbRes`**；必须用 master `m`（`photos_meta.ndjson` 的 fn→m 映射）。
   - **坑 B**：同名 `fn` 可能跨年重复，按 `fn` 匹配 `m` 时同时校验资产日期在行程窗口 ±1 天或取最近日期。
   - 响应 `records[].fields.resJPEGThumbRes.value` = `{downloadURL, width, height, size}`（约 12–80 KB）。
2. `downloadURL` 里的 `${f}` 用 `encodeURIComponent(fn)` 替换。
3. **坑 C**：`cvws.icloud-content.com.cn` 链接在页面 `page.fetch` 里会被 CORS 拦；用 Node `https`/Python `urllib` 直接带浏览器 UA 下载即可（无需 cookies）。
4. 校验 JPEG 头 `FF D8`；Pillow 打开后按长边 460px 压缩成 JPEG（q76–82，主选/扩充一致），转 `data:image/jpeg;base64,...` 内嵌。

### 1.4 浏览器工程注意

- ego-browser 新会话需要 `createTaskSpace`；旧的 iCloud cookie 会话可能已被之前任务关闭，重新打开并登录/复用用户 Chrome 即可。
- 测试 `page.reload()` 后 `Emulation.setDeviceMetricsOverride` 会重置（详见 `verification.md`）。
- 保存数据与中间表到项目 tmp 目录，不要写进技能目录。

## 2. 夸克网盘（Nikon 原图与 EXIF，可选）

WorkBuddy 无内置夸克连接器；用夸克官方 Skill 包（无第三方 MCP）：

1. 下载安装包（地址/版本以官网 Skill 页面为准，历史可用：`https://pdds.quark.cn/download/stfile/ttzzzutz9tuxtv8vn/quarkclouddrive-1.0.26.zip`），解压后阅读 `SKILL.md` 与 `references/auth.md`。
2. 登录（浏览器扫码 + 授权码）：
   ```bash
   node scripts/quark-drive.cjs login --session-input "<用户原始请求>" --session-id "<sid>"
   node scripts/quark-drive.cjs login --token "AAC-..." --session-input "..." --session-id "<sid>"
   ```
   背景进程超时退出（exit 1）属正常；授权页链接可在 ego-browser 打开，页面上有二维码，用户用夸克 APP 扫码并回复授权码或"已确认"。授权会话可用 `session_id.txt` 复用。
3. 常用命令：
   ```bash
   node scripts/quark-drive.cjs browse --parent-fid <fid|0> --page-size 100 --all --task-dir <dir> --session-input "..." --session-id "<sid>"
   node scripts/quark-drive.cjs search --keyword "东北" --size 100 --search-type mix --stdout-only --session-input "..." --session-id "<sid>"
   node scripts/quark-drive.cjs download --fid <fid> --output-dir <abs dir> --session-input "..." --session-id "<sid>"
   ```
   - CLI 运行中可能出现 `reg.exe 拒绝访问` 警告，不影响功能；输出常为 GBK/UTF-8 混合，用 Python `decode(..., errors="replace")` 或 `json.loads` 提取 `{"type":"result"}` 行。
   - `search` 只返回首页；要完整目录应 `browse` 各文件夹。用户网盘结构示例：`/A尼康Z72/旋/20260213春节旅游/` 下 18 个按事件命名的子文件夹（`20260213长白山-瑞士酒店`、`20260218哈尔滨-索菲亚`、`20260218哈尔滨-钻石海`、`20260219延吉-网红墙`、`20260216抱狐狸`、`20260220延吉-烟花`、`20260224长白山滑雪`、`20260225..._导出1`、`20260226延吉-老里克湖`、`20260228沈阳_导出`、`20260301延吉公主_导出`、`20260306冰雪大世界_导出` 等）。
4. **最关键坑：清单时间 ≠ 拍摄时间**
   - `browse` 的 `l_shot_at` / `created_at` / `updated_at` 对「导出 / 有调色 / 合集 / 20260224照片」等文件夹是**导出/修改时间**；未修文件夹（原始导入）才与 EXIF 接近。
   - 实例：`DSC_5773.jpg` 清单 2/24 10:15，EXIF `DateTimeOriginal` = **2/14 12:22**；`DSC_7648` 清单 2/24，EXIF = **2/18 16:31**；`DSC_8007.jpg` 清单 3/3，EXIF = **2/19 11:28**。
   - 必须下载原图读 EXIF：Pillow `im.getexif()` → `get_ifd(0x8769)`（ExifIFD：`DateTimeOriginal`, `OffsetTimeOriginal`, `LensModel`）与 `get_ifd(0x8825)`（GPS：度分秒 + Ref + `GPSDateStamp`/`GPSTimeStamp`/`GPSAltitude`）；`Make/Model` 在顶层。
   - 原图 8256×5504，10–33 MB，批量下载耗时且占盘；只下候选与样本，或选择核心照片落地。
5. **GPS 情况**：示例 836 文件中 809 JPEG（去重 594 张唯一文件，另有 11 PNG 修图/AI 截图、16 个 AppleDouble）。清单里 `shoot_address` 有 137 张唯一照片（6 个地址簇：索菲亚 25、钻石海 71、大雪人 7、友谊西路金河 7、哈药六 21、松花江镇老里克湖 6），全部落在已有 6 个小时段（2/18 14、2/18 16、2/19 10/11/12、2/21 15），与 iCloud Nikon 8 时段重合 6 个；**不新增 GPS 时段**。
6. 应用：无 GPS 的 Nikon 原图按「EXIF 真实时间 + 事件文件夹」归到对应 stop；坐标使用同事件实测点或站点坐标（在清单标注"事件/站点坐标"）；替换主地图同小时 iPhone 槽位或新增城市 10 分钟槽位；不要加入晚于行程终点的照片。用户若指定删除某张，后续补片/查重时始终排除该 `fn`。
7. 使用夸克 Skill 后在对话中按其要求展示会员权益表（见其 `references/membership-benefits.md`）；写入技能/文件时不必带广告。

## 3. 华为运动健康（可选，主要做轨迹核对）

- 仓库 `https://github.com/zhshy/huawei-health-data`（GitHub 直连不通时用 `git -c http.proxy=http://127.0.0.1:7890 clone`）。
- 只有 `Motion path detail data*.json` 与 `user route data.json` 含 GPS（示例全库仅 3 条：慕田峪登山、长白山越野滑雪、2024 天津骑行）；坐标字段 `tp:"lbs"` 为 GCJ-02，需要转 WGS-84（约 `lng-0.0065, lat-0.0060` 或精确转换）。
- 其余年度健康/步数无位置；适合年度看板（睡眠/步数/心率）或核对登山轨迹与海拔，不作为旅行照片定位主来源。

## 4. 世界迷雾（Fog of World）瓦片

- 同步目录（示例 `F:/FogOfWorld-Sync`，539 个 12 字符文件，全部 zlib 可解）。
- 解析：`scripts/parse_fog_tiles.py`（算法在文件头注释；源自 CaviarChen/Fog-of-World-Data-Parser 逆向）。
- 要点：格点分辨率 1/8192°；`tile_lnglat(X,Y)` 的 X/Y 是 8192 尺度；`parse_tile` 中 `fn[4:-2]` 6 位混合进制解码 tile id，`tx=tid%512, ty=tid//512`；解压后 128×128 个 `uint16` block index，然后每活跃 block 512 字节位图 + 3 字节；位序 `1 << (7-bit)`。
- 输出全区域格点后可做：按 stop 半径邻域筛选 → 连通域/直径 BFS → RDP 抽稀（约 0.005° 步长），得到 `stop.fog` 与城市 `routes`。**不要**把整张迷雾网格直接塞进 HTML；只存抽稀后的折线与少量蓝点。

## 5. DEM（AWS Terrarium 开放高程）

- URL：`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`；解码 `elev = R*256 + G + B/256 - 32768`（米）。
- 用法：`scripts/build_dem_grid.py`。区域用 `z=8`（示例 340×240 覆盖 19°×10°，约 5.6 km/格），城市用 `z=11`（约 260×220，约 250 m/格）。
- 网格约定：`heights` 行 0 = 最北（latMax），列 0 = 最西（lonMin），扁平 `row*gw+col`；模板 `hKm()` / `buildCityScene()` 按此采样，不要弄反南北。
- 下载需网络（直连失败用本地代理 `http://127.0.0.1:7890`，脚本 `--proxy`）；tile 缓存在 `--cache`，重复构建不重复下载。
- 地形贴图不是 Terrarium 自带，需按 `workflow.md` §2.1 用 DEM 坡度 + 配色 + fbm 烘焙为 JPEG；城市贴图同理（雪地/森林/城市街块/江面）。

## 6. 地理要素与地理编码

- Natural Earth 10m `rivers_lake_centerlines`、`lakes`、`ne_10m_land`、`populated_places`：裁剪到 bbox 后生成 `rivers` / `lakes` / `cities` / `labels`。
- OSM Nominatim 逆地理编码（`https://nominatim.openstreetmap.org/reverse`）：按坐标取城市/省/国家；必须带合规 User-Agent、限速（≤1 req/s）、结果缓存（示例 `geocode_cache.json` 130 条）；只用来分类，不把精确地址写进页面。
- 高德瓦片如仅用于看板底图（非本 3D 页），注意 GCJ-02 转换与版权标注；本 3D 页完全用离线 DEM+自烘焙贴图，无在线瓦片。

## 7. 体积预算（单文件）

| 部分 | 预算 |
|---|---|
| Three.js r186（748 KB）+ 后处理 addons（29 KB）+ tree.js IIFE（32 KB）+ tree_v8（17 KB） | ~825 KB |
| 模板 HTML/CSS/JS | ~208 KB |
| 数据 JSON（不含 thumb） | 主图 DEM 340×240 + 树点 4200 + 城市 5×(local DEM/tex/1500 trees/routes) ≈ 1–2 MB |
| 照片缩略图 | 460px JPEG q76–82，每张 12–50 KB；58+43 张 ≈ 1.5–3 MB |
| 合计 | 5–9 MB（示例 7.15 MB） |

任何部分异常增大先查是否嵌入了原图、叶子贴图或未抽稀的格点。
