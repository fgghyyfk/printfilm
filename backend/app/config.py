from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent.parent
_ENV_FILE = _BACKEND_DIR / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE) if _ENV_FILE.is_file() else ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "映创 YingChuang"
    # 运行环境：development | production（生产建议同时设置 APP_ENV=production 与 DEBUG=false）
    app_env: str = "development"
    debug: bool = True
    # 是否打印 SQLAlchemy 原始 SQL（默认关，避免刷屏；需要排查 SQL 时设 SQL_ECHO=true）
    sql_echo: bool = False
    secret_key: str = "dev-secret-change-me"
    # 可选独立数据库敏感配置加密密钥（逗号分隔，首把用于加密，其余用于轮换解密；为空则兼容回退 secret_key）
    settings_encryption_keys: str = ""
    # 可信反向代理 CIDR/IP（逗号分隔；空则默认仅信任内网/回环代理，拒绝直连公网伪造 X-Forwarded-For）
    trusted_proxy_ips: str = ""
    access_token_expire_minutes: int = 60 * 24 * 7

    database_url: str = "postgresql+asyncpg://printfilm:change-me-strong-db-password@127.0.0.1:15432/printfilm"
    database_url_sync: str = "postgresql+psycopg2://printfilm:change-me-strong-db-password@127.0.0.1:15432/printfilm"
    # 连接已初始化的共享库时可关闭建表/补列/种子数据；仍加载数据库中的模型配置。
    database_bootstrap_enabled: bool = True
    # 每个 API 进程与任务平台共用；默认最多 70，PG 上限 100 时保留 30 给其他连接。
    db_pool_size: int = 50
    db_max_overflow: int = 20
    db_pool_recycle_sec: int = 1800
    db_pool_timeout_sec: int = 30
    redis_url: str = "redis://127.0.0.1:6379/0"

    ark_api_key: str = ""
    ark_base_url: str = "https://www.tokenfree.com/v1"
    # 文字模型：开源版固定 TokenFree New API，后台选模型
    openai_api_key: str = ""
    openai_base_url: str = "https://www.tokenfree.com/v1"
    # 默认示例为 kimi；实际以后台渠道 models + 默认定稿为准，可改为 deepseek-chat 等
    model_llm: str = "kimi-k2.6"
    model_image: str = "doubao-seedream-5-0-260128"
    # Seedream 4.5 接入点（可选；未配则回退 model_image）
    model_image_45: str = ""
    model_video: str = "doubao-seedance-2-5-260628"
    # Seedance 2.0 接入点（可选；未配则仅使用 MODEL_VIDEO）
    model_video_2: str = ""
    # Seedance 2.5 官方范围约 4–30 秒
    seedance_duration_min: int = 4
    seedance_duration_max: int = 30
    model_audio: str = "qwen-tts-2025-05-22"
    # 视觉理解模型（看商品图规划套图）；空则退化为纯文字规划。走文本渠道的 Base URL 与 Key
    model_vision: str = "seed-2-0-lite-260428"
    # 一图出套图：规划一次收费（分）；排版字体路径（空则按系统候选自动查找）
    ecom_set_plan_fen: int = 10
    ecom_font_path: str = ""
    # 带货动态展示：首帧交给视频模型的角色（first_frame 保真高；reference_image 画幅稳）
    daihuo_video_image_role: str = "first_frame"
    # 未开 OSS 时把本地首帧压成 data URI 随请求发送（BytePlus 直连可用）；关闭则动态展示要求 OSS
    daihuo_video_inline_refs: bool = True
    # 混合展示最多几个动态镜头（含首镜）
    daihuo_motion_max_shots: int = 3
    # 广告法极限词库：额外追加的自定义禁用词（逗号分隔，命中即删除）
    ad_banned_extra: str = ""
    # Seedream: 2k|3k|4k or WIDTHxHEIGHT，且总像素 >= 3686400（约 2560x1440）
    ark_image_size: str = "2k"
    ark_video_resolution: str = "480p"
    ark_video_ratio: str = "16:9"
    ark_video_poll_interval: float = 8.0
    ark_video_poll_timeout: float = 900.0
    # 单镜从首次提交起的总时限；到限保留任务号/费用待核对，不重提。
    video_task_total_timeout: float = 900.0
    # Parallel generation concurrency (per project)
    pipeline_image_concurrency: int = 3
    # TokenFree / New API 同时观察的生图任务上限（超出会 429）
    tokenfree_image_concurrency: int = 1
    # Seedance 2.5 官方并发上限约 10
    pipeline_video_concurrency: int = 10
    pipeline_audio_concurrency: int = 4
    # 单用户漫剧视频并发上限（同时 submit/awaiting_poll）；超出部分保持 pending 排队
    drama_user_video_job_limit: int = 12
    # 单个分镜视频最大尝试次数；超过后直接失败，避免长时间卡在同一镜
    drama_fragment_max_attempts: int = 3
    # 角色新音色设计暂未开放；已有音色和普通项目配音继续可用。
    drama_voice_generation_enabled: bool = False
    # 科普 full：Seedance 视频内置口播+环境音，后期不再叠外部 TTS
    kepu_seedance_native_audio: bool = True
    # 仅当 native_audio=false 时生效：Seedance 只要操作音效，口播改后期 TTS（默认开）
    kepu_seedance_sfx_audio: bool = True

    # 数字人口播（自建 GPU 推理服务，见 deploy/avatar-gpu/server）
    avatar_base_url: str = ""
    avatar_api_key: str = ""
    # 默认引擎：infinitetalk | longcat（项目可单独指定）
    avatar_engine: str = "infinitetalk"
    avatar_resolution: str = "480p"
    avatar_poll_interval: float = 30.0
    # 单段最长等待（秒）；24GB 单卡 15 秒片段约 30 分钟，排队时更久
    avatar_poll_timeout: float = 4 * 3600.0
    # 每段口播最长秒数（拆镜按此切段，太长单段生成慢、失败重试代价大）
    avatar_segment_max_sec: int = 20
    # 计费：每秒成片预扣/结算的分（自建 GPU 默认 0）
    avatar_price_fen_per_sec: int = 0
    # 720p 成片单价（分/秒）；0 表示按 480p 单价 × 1.8
    avatar_price_fen_per_sec_720p: int = 0
    # 数字人形象/场景/文案：OpenAI 兼容服务（默认 promptoll），与主流水线的 TokenFree 渠道互不影响
    avatar_ai_base_url: str = "https://promptoll.com/v1"
    avatar_ai_api_key: str = ""
    # 保脸改图模型（项目可单独指定）：gemini-3.1-flash-image | gpt-image-2 | qwen-image-edit-plus 等
    avatar_image_model: str = "gemini-3.1-flash-image"
    avatar_image_size: str = "1024x1536"
    # 写口播分段、场景描述、重点文字的文本模型
    avatar_text_model: str = "qwen3.6-plus"
    # 火山引擎豆包语音合成（直连）：配了 Key 时豆包音色优先走这里
    volc_tts_base_url: str = "https://openspeech.bytedance.com"
    volc_tts_api_key: str = ""
    # 生图改走 OpenAI（可选旁路）：开启并填 Key 后，按作用范围（tools=仅工具中心 / all=全站）用 gpt-image 生图
    openai_image_enabled: bool = False
    openai_image_api_key: str = ""
    openai_image_base_url: str = "https://api.openai.com/v1"
    openai_image_model: str = "gpt-image-2"
    openai_image_quality: str = "high"
    openai_image_scope: str = "tools"
    # 生图渠道：openai 官方 | promptoll（自有网关 https://api.promptoll.com/v1，Key 以 zai_ 开头）
    openai_image_provider: str = "openai"
    promptoll_api_key: str = ""
    # 漫剧/视频改走 Promptoll 的 Seedance（方舟协议透传，复用上面的 Promptoll Key），主渠道继续负责文本与生图
    promptoll_video_enabled: bool = False
    promptoll_video_default: str = "seedance-2.0"
    # 文本/视觉模型改走 Promptoll（复用上面的 Promptoll Key）：主渠道文本不可用（如方舟欠费）时的旁路
    promptoll_text_enabled: bool = False
    promptoll_text_model: str = "deepseek-v4-flash"
    promptoll_vision_model: str = "qwen3-vl-plus"
    # Google Gemini API 独立渠道（生图 Nano Banana 2.1 / 生视频 Gemini Omni 1.2 Flash）
    gemini_api_key: str = ""
    gemini_image_enabled: bool = False
    gemini_image_model: str = "gemini-nano-banana-2.1"
    gemini_video_enabled: bool = False
    gemini_video_model: str = "gemini-omni-1.2-flash"
    # 非 2.0 音色用的资源（2.0 音色自动用 seed-tts-2.0）
    volc_tts_resource_id: str = "seed-tts-1.0"
    # 语速 -50~100（0 正常，10 约 1.1 倍）
    volc_tts_speech_rate: int = 10
    # 2.0 音色的语气指令（留空则不加）
    volc_tts_instruction: str = "用热情、有感染力的短视频口播博主语气，自然口语，有情绪起伏"
    # 计费：每万字符多少分（成本价，用户扣费再按加价倍率）
    volc_tts_fen_per_10k_chars: int = 500

    ark_mock: bool = False
    # 本地媒体联调：文字仍请求真实 LLM，图片/视频/语音仅留痕并返回默认素材。
    local_media_mock: bool = False
    # 本地连接共享测试库时关闭，避免本机和服务器同时消费、恢复同一队列。
    task_runtime_enabled: bool = True
    # 未单独配置队列时，每个队列使用的并发上限。
    task_runtime_max_concurrency: int = 4
    # 三个独立队列；None 沿用 task_runtime_max_concurrency 作为各队列容量。
    task_queue_text_concurrency: int | None = None
    task_queue_image_concurrency: int | None = None
    task_queue_video_concurrency: int | None = None
    # 单用户在每个队列的并发上限；视频包含等待上游完成的任务。
    task_user_max_concurrency: int = 4
    # 数字人对口型这类长时 GPU 任务单独一个槽位池，不占上面的全站槽位（单条要跑 1–3 小时）。
    task_gpu_max_concurrency: int = 2
    # 单用户同时进行中的 GPU 长任务数；各用户的分段轮流进 GPU 队列，一人批量不会堵住别人。
    task_gpu_user_max_concurrency: int = 1
    # Three.js 科普底座 WebGL 渲染队列并发上限与服务配置
    task_render_max_concurrency: int = 2
    task_render_user_max_concurrency: int = 1
    threejs_renderer_url: str = ""
    threejs_renderer_api_key: str = ""
    threejs_render_timeout: float = 900.0
    threejs_render_poll_interval: float = 3.0
    # 可选 GPU 音频服务地址（空则回退平台 TTS 与本地曲库）
    threejs_voxcpm_url: str = ""
    threejs_indextts_url: str = ""
    threejs_acestep_url: str = ""
    threejs_audio2face_url: str = ""
    # Three.js 渲染计费（分/秒，自建算力默认 0，回退 1 分/秒）
    threejs_render_fen_per_sec: int = 0
    # Blender 4.5 GPU 电影级精渲服务地址、共享鉴权密钥与计费单价（分/秒，默认 0 时分别回退 3 / 6 分/秒）
    blender_renderer_url: str = ""
    blender_renderer_api_key: str = ""
    blender_render_fen_per_sec: int = 0
    blender_cycles_render_fen_per_sec: int = 0
    # 图生 3D 服务共享鉴权密钥（可选，配合 services/image3d_gpu）
    image3d_server_api_key: str = ""
    # 团队共用生成槽位，不取代单用户与全站上限。
    task_team_max_concurrency: int = 4
    # Selector 每轮并发非阻塞查询上游的上限（类似 NIO select 就绪 channel 批处理）。
    task_poll_max_concurrency: int = 20
    # 孤儿恢复：leased/running 超过该秒数无更新、且本进程无执行协程时重排队。
    task_runtime_recover_grace_sec: int = 30
    # 第几次执行中断后终止任务，避免崩溃任务无限占槽。
    task_runtime_max_recoveries: int = 3
    # 运行中每隔多少秒扫描一次孤儿任务（调度 tick 内执行）。
    task_runtime_orphan_check_sec: int = 30
    # 调度 tick 心跳超过该秒数未刷新 → 看门狗软重启调度循环。
    task_runtime_tick_stale_sec: int = 60
    # Selector 心跳超过该秒数未刷新 → 看门狗软重启 poller。
    task_poll_stale_sec: int = 600
    # 看门狗检查间隔（秒）。
    task_runtime_watchdog_interval_sec: float = 5.0

    max_shot_duration: int = 30
    default_preview_resolution: str = "480p"
    new_user_quota: int = 5
    # Legacy flag; prefer billing_enabled
    quota_enabled: bool = False

    # Token 计费：用户扣费 = 上游官方成本 × billing_markup（1.06 即上浮 6%）；生图/视频发布固定价目后按价目表
    billing_enabled: bool = False
    billing_markup: float = 1.0
    # token / 视频时长估价缓冲；按张生图官价不再乘此系数（否则 5 元赠金冻不住一张图）
    billing_estimate_buffer: float = 1.2
    # Yuan per million tokens (provider cost)
    billing_seedance_video0: float = 46.0
    billing_seedance_video1: float = 28.0
    billing_llm_per_m: float = 5.0
    billing_seedream_per_m: float = 8.0
    billing_tts_per_m: float = 2.0
    # Kie：1 credit 折合人民币分（约 $0.005 ≈ ¥0.035 → 3.5）
    billing_kie_fen_per_credit: float = 3.5
    # TokenFree / New API：quota→USD→人民币（500000 quota = 1 USD）
    # 与 TokenFree / New API 控制台一致（价目表达式里常见 /7.3 折美元）
    billing_usd_cny: float = 7.3
    # Fallback tokens when API omits usage
    billing_est_llm_tokens: int = 80_000
    # Seedream / gpt-image 无 quota 时按张价结算，不再用 4.5 万 token × 8 元/百万
    billing_est_seedream_tokens: int = 45_000
    billing_est_tts_tokens: int = 5_000
    billing_est_seedance_tokens_per_sec: int = 32_000
    # Signup grant (fen)
    billing_signup_grant_fen: int = 0

    # 用户消费里程碑弹窗（累计扣费每达 interval 分提醒一次；默认 10000 = ¥100）
    billing_user_alert_enabled: bool = True
    billing_user_alert_interval_fen: int = 10000

    # SMTP（密码重置与团队邀请邮件）
    smtp_enabled: bool = False
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_use_tls: bool = True

    # Epay (pay.gitcc.com)
    epay_api_url: str = "https://pay.gitcc.com"
    epay_pid: str = ""
    epay_key: str = ""
    epay_notify_url: str = ""
    epay_return_url: str = ""

    # 充值通道：epay（易支付聚合）| stripe（Stripe Checkout，支付宝/微信走 Stripe 托管收银台）
    payment_provider: str = "epay"
    # Stripe（参考 Promptoll 实现，直连 REST，不依赖 stripe SDK）
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    # 展示币种：cny（默认，SKU 原价）或 hkd/usd 等，非 cny 时按 stripe_fx_rate 折算
    stripe_currency: str = "cny"
    # 1 元人民币 = 多少展示币种（stripe_currency=cny 时忽略）
    stripe_fx_rate: float = 1.0
    stripe_success_url: str = ""
    stripe_cancel_url: str = ""

    public_base_url: str = "http://127.0.0.1:8000"
    ffmpeg_path: str = "ffmpeg"
    ffprobe_path: str = "ffprobe"
    # 数字资产市场。环境变量 MARKETPLACE_ENABLED；管理端保存后以数据库为准。
    marketplace_enabled: bool = False

    tos_endpoint: str = ""
    tos_bucket: str = ""
    tos_access_key: str = ""
    tos_secret_key: str = ""
    cdn_base: str = "http://localhost:8000/static"

    # Aliyun OSS — 成片/分镜上传；FFmpeg 仍读本地文件
    oss_enabled: bool = False
    oss_endpoint: str = "oss-cn-beijing.aliyuncs.com"
    oss_region: str = "cn-hangzhou"
    oss_bucket: str = ""
    oss_folder: str = "kepu"
    oss_access_key_id: str = ""
    oss_access_key_secret: str = ""
    # 可选自定义域名；空则用 https://{bucket}.{endpoint}
    oss_public_base: str = ""
    # 生成链路：先落盘返回 /static，再入队异步上传并回填 OSS URL
    oss_upload_async: bool = True
    oss_upload_queue: str = "oss"

    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:5174,http://127.0.0.1:5174"
    )
    # Comma-separated emails promoted to admin on startup (existing users only)
    admin_bootstrap_emails: str = ""

    def admin_bootstrap_email_set(self) -> set[str]:
        """启动提权名单（小写）。"""
        return {item.strip().lower() for item in (self.admin_bootstrap_emails or "").split(",") if item.strip()}

    def is_production(self) -> bool:
        """是否处于生产模式（APP_ENV=production/prod 或 DEBUG=false）。"""
        return (self.app_env or "").strip().lower() in {"prod", "production"} or not self.debug

    def validate_production_security(self) -> None:
        """生产启动安全硬校验：拒绝默认/过短 SECRET_KEY 及危险通配 CORS。"""
        if not self.is_production():
            return
        weak_secrets = {
            "",
            "dev-secret-change-me",
            "change-me-to-a-long-random-string",
            "replace-me",
        }
        key = (self.secret_key or "").strip()
        if key in weak_secrets or len(key) < 32:
            raise RuntimeError("生产环境必须配置长度不少于 32 字符的高熵随机 SECRET_KEY，拒绝使用默认口令启动")
        origins = [o.strip() for o in (self.cors_origins or "").split(",") if o.strip()]
        if not origins or any(o == "*" for o in origins):
            raise RuntimeError("生产环境 CORS_ORIGINS 必须明确列出允许的来源域名，禁止为空或使用 '*'")


@lru_cache
def get_settings() -> Settings:
    base = Settings()
    try:
        from app.services.model_settings import get_overlay_dict

        overlay = get_overlay_dict()
        if overlay:
            return base.model_copy(update=overlay)
    except Exception:  # noqa: BLE001
        pass
    return base


def reload_settings() -> Settings:
    get_settings.cache_clear()
    try:
        from app.services.oss import reset_oss_client

        reset_oss_client()
    except Exception:  # noqa: BLE001
        pass
    return get_settings()
