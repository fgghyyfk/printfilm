---
name: yingchuang-cli
description: 调用映创（YingChuang）AI 视频、图片、漫剧、电商套图、Three.js 3D 科普动画、去 AI 味写作、任务与团队协作能力的统一 CLI 工具集。
---

# 映创（YingChuang）智能体 CLI 技能手册

当用户希望在本地或智能体工作流中生成图片、视频、配音、AI 短视频、数字人口播、AI 漫剧、电商套图/精修/翻译、Three.js 3D 科普动画、对剧本去 AI 味或管理平台任务与团队时，直接调用 `yc` 命令行工具。

## 1. 环境准备与鉴权

支持以下任一方式配置服务端地址与个人 API 密钥：

```bash
# 方式 A：环境变量（推荐用于无状态智能体与 CI）
export YINGCHUANG_API_URL="http://localhost:8000"
export YINGCHUANG_API_KEY="yc_live_YOUR_API_KEY"

# 方式 B：持久化到 ~/.yingchuang/config.json
yc account config-set --server-url "http://localhost:8000" --api-key "yc_live_YOUR_API_KEY"

# 验证连通性与登录态
yc --json account test
```

## 2. 智能体调用约定

- **始终建议加上 `--json` 全局参数**：输出严格单对象 JSON，失败时退出码非 0 并在 stderr/stdout 返回结构化错误信息。
- **长文本与复杂 JSON 参数支持 `@文件路径`**：例如 `--text @./script.txt`、`--spec @./spec.json`。
- **异步任务自动等待**：图片/视频/短视频/电商套图/3D 渲染命令均支持 `--wait` 阻塞轮询，配合 `--out` / `--out-zip` 可直接把成片下载到本地。
- **需要完整参数 Schema 时**：运行 `yc schema --format openai` 或 `yc <module> <action> --help`。
- **支持 MCP 协议**：运行 `yc mcp-serve` 可直接作为标准 MCP stdio 服务器接入 Claude / Cursor / Antigravity。

## 3. 全量功能模块速查

### `account` — 账号与配置（`AccountTool`）
管理服务器地址、API 密钥、登录态、系统健康状态与账号资料

- `yc account config-show`: 查看当前 CLI 配置（API Key 自动脱敏）（公开免登录）
- `yc account config-set`: 写入或更新本地 CLI 配置文件（~/.yingchuang/config.json）（公开免登录）
- `yc account login`: 使用邮箱和密码登录，并可选将访问令牌写入本地配置（公开免登录）
- `yc account health`: 检查映创服务端健康状态与模型配置摘要（公开免登录）
- `yc account capabilities`: 获取当前服务端公开功能开关（公开免登录）
- `yc account me`: 获取当前登录用户资料、套餐与余额概览
- `yc account quota`: 获取当前用户可用额度
- `yc account test`: 端到端测试服务端连通性与当前凭证是否有效（公开免登录）
- `yc account keys-list`: 列出当前账号名下的所有个人 API 密钥
- `yc account keys-create`: 创建新的长期有效个人 API 密钥（仅返回一次明文，请妥善保存）
- `yc account keys-revoke`: 吊销指定 ID 的个人 API 密钥

```bash
yc account config-show
yc account config-set --server-url https://yc.example.com --api-key yc_live_xxx
```

### `media` — 独立媒体生成（`MediaTool`）
文生图、图生图、商品图、文生视频、参考视频、AI 配音、模特库与生成历史

- `yc media config`: 查看当前图片/视频/音频独立生成默认模型配置
- `yc media run`: 提交独立媒体生成任务（支持 t2i/i2i/i2p/ecom/t2v/v2v/audio），可 --wait 自动等待完成并 --out 下载结果
- `yc media generate-image`: 快捷文生图/图生图命令（封装 media run，自动识别 t2i / i2i）
- `yc media generate-video`: 快捷文生视频/图生视频命令（封装 media run）
- `yc media generate-audio`: 快捷 AI 配音 / TTS 语音合成命令
- `yc media task`: 查询独立媒体生成异步任务状态
- `yc media wait`: 轮询等待独立媒体生成任务直至完成
- `yc media runs`: 分页查询独立媒体生成历史记录
- `yc media run-detail`: 获取单条独立生成记录详情
- `yc media estimate`: 估算独立视频生成费用（不扣费、不提交任务）
- `yc media reference-assets`: 分页查询个人可用参考资产（图片/视频/音频）
- `yc media models-list`: 查看个人模特库列表
- `yc media models-generate`: 一句话 AI 生成原创模特定妆照并加入模特库
- `yc media models-upload`: 上传本地照片加入个人模特库
- `yc media models-update`: 将资产加入/移出模特库或设为默认模特

```bash
yc media config
yc media run --tool-id t2i --prompt '赛博朋克霓虹雨夜猫' --ratio 16:9 --wait --out ./cat.png
```

### `short-video` — AI 短视频与数字人口播（`ShortVideoTool`）
模板、音色、扩写、项目全流程（拆镜→生图→生视频→配音→合成）及数字人口播

- `yc short-video templates`: 获取可用短视频创作模板列表（公开免登录）
- `yc short-video template-get`: 获取指定创作模板详情（公开免登录）
- `yc short-video voices`: 获取可选配音音色目录（公开免登录）
- `yc short-video voice-preview`: 试听指定配音音色并返回试听音频地址
- `yc short-video media-models`: 获取可选图像和视频模型与价格目录（公开免登录）
- `yc short-video expand`: AI 扩写短视频选题或润色口播文案
- `yc short-video create`: 创建短视频/数字人口播项目
- `yc short-video list`: 分页查询我的短视频项目列表
- `yc short-video get`: 获取短视频项目详情及全部分镜状态
- `yc short-video update`: 修改短视频项目配置或文案
- `yc short-video delete`: 删除指定短视频项目及关联素材
- `yc short-video generate`: 推进短视频下一阶段生成（拆镜→生图→生视频/配音），支持 --wait 自动等待本阶段结束
- `yc short-video cancel`: 取消进行中的短视频生成任务
- `yc short-video compose`: 提交短视频 FFmpeg 成片合成任务，支持 --wait 与 --out 下载成片 MP4
- `yc short-video publish`: 将已合成完成的短视频发布到公开作品列表
- `yc short-video download-zip`: 批量打包下载多个短视频项目的成片为 ZIP 文件
- `yc short-video shot-add`: 为短视频项目追加一条分镜
- `yc short-video shot-update`: 修改单个短视频分镜的旁白、画面提示词、时长或运镜
- `yc short-video shot-reorder`: 按指定 ID 顺序重排分镜
- `yc short-video shot-upload-image`: 上传本地图片替换指定分镜画面
- `yc short-video shot-regen-image`: 重绘单个分镜画面
- `yc short-video shot-regen-video`: 重新生成单个分镜视频
- `yc short-video shot-regen-audio`: 重新生成单个分镜配音
- `yc short-video regen-all-audio`: 重生成整片配音
- `yc short-video avatar-options`: 获取数字人口播引擎、景别与形象风格选项（公开免登录）
- `yc short-video avatar-status`: 查询数字人口播 GPU 推理服务状态
- `yc short-video avatar-upload`: 上传数字人口播半身人像或人脸参考照
- `yc short-video avatar-look`: 按所选风格为数字人项目生成半身形象照
- `yc short-video avatar-batch`: 提交数字人口播批量生成任务
- `yc short-video works`: 查看公开科普成片作品列表（公开免登录）

```bash
yc short-video templates
yc short-video template-get --template-id 3d_anime
```

### `drama` — AI 漫剧与自由画布（`DramaTool`）
漫剧/自由画布项目、剧本摘要与分集生成、角色场景道具资产、分镜规划生片合成、创作 Skills

- `yc drama projects-list`: 分页查询漫剧或自由画布项目列表
- `yc drama projects-create`: 创建新漫剧或自由画布项目
- `yc drama projects-get`: 获取漫剧/自由画布项目详情
- `yc drama projects-update`: 更新漫剧项目标题、简介或扩展配置
- `yc drama projects-delete`: 删除漫剧项目及关联剧本、资产与分集
- `yc drama script-get`: 获取漫剧项目剧本（含创意、摘要与分集正文）
- `yc drama script-update`: 更新漫剧项目剧本内容
- `yc drama script-summary`: AI 根据项目创意生成结构化剧本摘要与人物大纲
- `yc drama episode-script`: AI 生成或优化分集剧本正文
- `yc drama add-episode`: 向项目剧本手动追加一集空白分集
- `yc drama ai-chat`: 与漫剧创作助手对话（头脑风暴、改剧本、拆镜建议）
- `yc drama route-intent`: 识别用户创作意图并推荐最合适的平台入口
- `yc drama assets-list`: 查询漫剧项目或当前空间的角色/场景/道具/音色资产
- `yc drama assets-seed`: AI 从项目剧本自动抽取或刷新角色、场景、道具资产
- `yc drama assets-create`: 手动创建漫剧项目资产（角色/场景/道具等）
- `yc drama assets-upload`: 为指定漫剧资产上传本地参考图或音频文件
- `yc drama assets-delete`: 删除指定漫剧资产
- `yc drama gen-image`: 为漫剧角色/场景/道具提交 AI 参考图生成任务
- `yc drama gen-video`: 为自由画布资产节点提交 AI 视频生成任务
- `yc drama episodes-list`: 查询漫剧项目下的全部分集及分镜
- `yc drama episodes-confirm`: 确认某集剧本并自动建立分集与初始制作分镜
- `yc drama episodes-get`: 获取单集制作详情与分镜列表
- `yc drama episodes-plan`: AI 规划单集精细分镜列表
- `yc drama episodes-generate`: 提交单集分镜视频批量生成任务
- `yc drama episodes-status`: 查询单集分镜视频生成进度
- `yc drama episodes-compose`: 将本集已生成的分镜视频合成为完整单集成片
- `yc drama episodes-cancel`: 取消单集进行中的分镜视频生成任务
- `yc drama canvas-get`: 获取自由画布节点与连线数据
- `yc drama canvas-save`: 保存自由画布节点与连线布局
- `yc drama skills-list`: 列出全部内置与自定义导演/编剧创作技能（Skills）
- `yc drama skills-optimize`: 使用指定导演/编剧 Skill 优化画面或视频提示词
- `yc drama library-assets`: 分页查询全局数字资产库

```bash
yc drama projects-list --workflow script
yc drama projects-create --title '赛博长安' --source '盛唐长安地底隐藏着一座量子机甲遗迹，少年机关师在除夕夜意外唤醒了沉睡千年的守护者……' --episode-count 3
```

### `ecom` — 电商图与带货工作台（`EcomTool`）
一图出套图、电商精修/SKU替换/风格复刻/外文翻译/买家秀批量任务、商品库与带货视频

- `yc ecom set-options`: 获取一图出套图支持的品类、平台、画幅、清晰度与价格选项
- `yc ecom set-plan`: 上传商品图或选用商品库，AI 规划整套电商主图/详情图方案
- `yc ecom set-list`: 分页查询我的电商套图历史
- `yc ecom set-get`: 获取电商套图详情与各张生成进度
- `yc ecom set-generate`: 启动已规划套图的批量出图，支持 --wait 自动等待全部完成
- `yc ecom set-regenerate`: 重做套图中的指定单张图片
- `yc ecom set-translate`: 将已有套图翻译为其他语言版本（跨境电商出海）
- `yc ecom set-download`: 下载套图全部成品 ZIP 包
- `yc ecom set-to-project`: 将电商套图一键转为带货短视频项目
- `yc ecom jobs-options`: 获取电商批量任务（精修/SKU/翻译/风格复刻/买家秀）选项与价格
- `yc ecom jobs-create`: 创建电商批量处理任务（refine 精修 / sku SKU替换 / translate 外部图翻译 / style 风格复刻 / buyer_show 买家秀）
- `yc ecom jobs-list`: 分页查询电商批量任务历史
- `yc ecom jobs-get`: 查询单个电商批量任务详情及各张结果
- `yc ecom jobs-retry`: 重试电商批量任务中失败的单张图片
- `yc ecom jobs-download`: 下载电商批量任务成品 ZIP 包
- `yc ecom products-list`: 查询我的商品资料库列表
- `yc ecom products-get`: 查看指定商品详情与颜色款/材质/AI提炼资料
- `yc ecom products-extract-knowledge`: AI 读取参考详情图，自动提炼商品卖点、材质与受众资料
- `yc ecom scenes-list`: 查询电商场景库
- `yc ecom elements-list`: 分页查询电商元素库（系统预置 + 自定义元素）
- `yc ecom recent`: 查询电商工作台近期记录

```bash
yc ecom set-options
yc ecom set-plan --file ./bag.jpg --name '极简真皮托特包' --platform taobao --count 6
```

### `threejs` — Three.js 3D 动画工坊（`ThreeJSTool`）
3D 科普底座目录、AI 分镜规划、WebGL/Blender GPU 渲染导出、小学数学 3D 课程馆与 GLB 模型库

- `yc threejs catalog`: 获取可用 3D 底座、主题配色、吉祥物模式与渲染引擎状态（公开免登录）
- `yc threejs preset`: 获取单个 Three.js 科普示例预设剧本 JSON（公开免登录）
- `yc threejs math-courses`: 获取小学 1~6 年级数学 3D 动画课程案例馆目录（公开免登录）
- `yc threejs math-course-get`: 获取单集小学数学 3D 动画课程详情与剧本（公开免登录）
- `yc threejs plan`: AI 根据科普主题或口播文案规划标准 Three.js 3D 分镜剧本 JSON
- `yc threejs quote`: 估算 Three.js / Blender GPU 渲染导出点数报价（公开免登录）
- `yc threejs render`: 提交 Three.js / Blender GPU 3D 视频渲染任务，支持 --wait 自动等待与 --out 下载成片
- `yc threejs task`: 查询 Three.js 渲染任务状态
- `yc threejs history`: 查看我的 Three.js 渲染历史记录
- `yc threejs models`: 获取官方及个人 Blender 精模 .glb 模型库（公开免登录）
- `yc threejs models-upload`: 上传 .glb 3D 模型或上传 Blender .blend 源文件在线转换为 .glb

```bash
yc threejs catalog
yc threejs preset --preset-id pk_demo
```

### `writing` — 去 AI 味写作工具（`WritingTool`）
0 成本去 AI 味规则体检与大模型自然化润色/审稿标注

- `yc writing deai-lint`: 0 成本规则体检：即时扫描模板句式、空洞热词与 AI 味表达（不调用大模型、不扣费）（公开免登录）
- `yc writing deai-polish`: 大模型去 AI 味润色或逐条标出问题（保留场标题、△动作、@asset 与 [[关键词]]）

```bash
yc writing deai-lint --text '不仅如此，更值得一提的是，这不仅是一次蜕变，更是命运的抉择。' --mode drama
yc writing deai-lint --text @./ep1.txt --mode drama
```

### `tasks` — 统一任务中心（`TasksTool`）
分页查询、轮询等待与取消所有异步生成任务及统一生成历史

- `yc tasks list`: 分页查询当前用户的统一任务运行记录
- `yc tasks get`: 获取单个统一任务详情（含当前步骤、进度、计费与输出）
- `yc tasks wait`: 阻塞轮询等待任意统一任务直至完成/失败/取消
- `yc tasks cancel`: 请求取消排队或执行中的统一任务
- `yc tasks generations`: 分页查询统一生成历史记录
- `yc tasks generation-get`: 获取单条统一生成记录详情

```bash
yc tasks list --status running
yc tasks get --task-id 501
```

### `billing` — 钱包、报价与账单（`BillingTool`）
余额查询、媒体价格估算、月度用量汇总、扣费明细与充值订单查询

- `yc billing wallet`: 获取当前个人钱包余额与冻结金额
- `yc billing skus`: 获取充值套餐列表（公开免登录）
- `yc billing quote`: 估算图片/视频媒体生成价格（不扣费）（公开免登录）
- `yc billing preflight`: 预检任务批次所需余额是否充足
- `yc billing usage-summary`: 获取本月个人用量汇总
- `yc billing usage-events`: 分页查询个人扣费记录明细
- `yc billing orders`: 查询个人充值订单列表

```bash
yc billing wallet
yc billing skus
```

### `team` — 团队协作空间（`TeamTool`）
管理团队空间、成员权限、团队邀请、团队钱包用量与共享漫剧项目

- `yc team list`: 分页查询我加入的团队列表
- `yc team create`: 创建新团队协作空间
- `yc team get`: 获取指定团队空间摘要信息
- `yc team members`: 分页查询团队成员列表
- `yc team invite`: 邀请新成员加入团队
- `yc team wallet`: 查看团队付款账户余额
- `yc team usage`: 查看团队月度用量汇总
- `yc team projects`: 查询团队空间下的漫剧项目列表
- `yc team locks`: 查询团队项目的编辑锁占用状态

```bash
yc team list
yc team create --name '动画一部'
```

### `marketplace` — 数字资产市场（`MarketplaceTool`）
作品广场浏览与发布、版权权属档案管理、创作招募需求查询

- `yc marketplace capabilities`: 查看数字资产市场是否启用及配置状态（公开免登录）
- `yc marketplace categories`: 获取数字资产市场作品分类列表（公开免登录）
- `yc marketplace works-list`: 分页浏览作品广场公开作品（公开免登录）
- `yc marketplace works-get`: 获取单视频作品详情（公开免登录）
- `yc marketplace works-create`: 创建单视频作品上架草稿
- `yc marketplace works-submit`: 提交作品与版权审核
- `yc marketplace recruits-list`: 分页浏览公开创作招募需求（公开免登录）
- `yc marketplace recruits-get`: 获取指定招募需求详情（公开免登录）

```bash
yc marketplace capabilities
yc marketplace categories
```
