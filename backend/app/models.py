from datetime import datetime
from enum import StrEnum

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ProjectStatus(StrEnum):
    DRAFT = "DRAFT"
    SCRIPTING = "SCRIPTING"
    SCRIPT_READY = "SCRIPT_READY"
    IMAGING = "IMAGING"
    IMAGE_READY = "IMAGE_READY"
    VIDEOING = "VIDEOING"
    VIDEO_READY = "VIDEO_READY"
    AUDIOING = "AUDIOING"
    COMPOSING = "COMPOSING"
    AUDITING = "AUDITING"
    DONE = "DONE"
    REJECTED = "REJECTED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class ShotStatus(StrEnum):
    PENDING = "PENDING"
    IMAGE_READY = "IMAGE_READY"
    VIDEO_READY = "VIDEO_READY"
    AUDIO_READY = "AUDIO_READY"
    FAILED = "FAILED"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    nickname: Mapped[str] = mapped_column(String(64), default="创作者")
    hashed_password: Mapped[str] = mapped_column(String(255))
    # Legacy field; prefer balance_fen for billing
    quota_left: Mapped[int] = mapped_column(Integer, default=5)
    balance_fen: Mapped[int] = mapped_column(Integer, default=0)
    frozen_fen: Mapped[int] = mapped_column(Integer, default=0)
    plan: Mapped[str] = mapped_column(String(32), default="free")
    # user | admin
    role: Mapped[str] = mapped_column(String(16), default="user")
    # 账号启用状态；停用后拒绝登录与所有存量令牌
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    # 令牌版本号；登出/改密/重置密码/停用时递增，立即使旧 JWT 失效
    token_version: Mapped[int] = mapped_column(Integer, default=0)
    avatar_url: Mapped[str] = mapped_column(String(512), default="")
    # 联系手机，仅记录，不走短信验证
    phone: Mapped[str] = mapped_column(String(32), default="")
    # 用户消费里程碑告警：上次已提醒的累计扣费档位（分）
    billing_alert_last_milestone_fen: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    projects: Mapped[list["Project"]] = relationship(back_populates="owner")


class BillingAlertNotification(Base):
    """待展示的用户额度告警（弹窗）。"""

    __tablename__ = "billing_alert_notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True)
    kind: Mapped[str] = mapped_column(String(32), default="user_milestone")
    title: Mapped[str] = mapped_column(String(128), default="")
    message: Mapped[str] = mapped_column(Text, default="")
    milestone_fen: Mapped[int] = mapped_column(Integer, default=0)
    acknowledged: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Template(Base):
    __tablename__ = "templates"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[list] = mapped_column(JSON, default=list)
    preview_cover: Mapped[str] = mapped_column(String(512), default="")
    style_prefix: Mapped[str] = mapped_column(Text)
    negative_prompt: Mapped[str] = mapped_column(Text, default="")
    default_ratio: Mapped[str] = mapped_column(String(16), default="16:9")
    shot_duration_min: Mapped[int] = mapped_column(Integer, default=3)
    shot_duration_max: Mapped[int] = mapped_column(Integer, default=8)
    llm_system_addon: Mapped[str] = mapped_column(Text, default="")
    seedream_config: Mapped[dict] = mapped_column(JSON, default=dict)
    seedance_config: Mapped[dict] = mapped_column(JSON, default=dict)
    audio_config: Mapped[dict] = mapped_column(JSON, default=dict)
    subtitle_config: Mapped[dict] = mapped_column(JSON, default=dict)
    # 渲染引擎类型：media（AI 图/视频）| threejs_base（Three.js 3D 科普底座）
    render_engine: Mapped[str] = mapped_column(String(32), default="media")
    # Three.js 底座模板配置（allowed_bases / default_theme / default_mascot 等）
    threejs_config: Mapped[dict] = mapped_column(JSON, default=dict)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_premium: Mapped[bool] = mapped_column(Boolean, default=False)


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    template_id: Mapped[str] = mapped_column(ForeignKey("templates.id"), index=True)
    title: Mapped[str] = mapped_column(String(200), default="未命名作品")
    # 仅生成文案的原稿及逐字段码点替换明细；用户编辑不覆盖原稿。
    compliance_changes: Mapped[dict] = mapped_column(JSON, default=dict)
    source_type: Mapped[str] = mapped_column(String(16), default="theme")  # theme | script
    source_text: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default=ProjectStatus.DRAFT)
    progress: Mapped[int] = mapped_column(Integer, default=0)
    error_msg: Mapped[str | None] = mapped_column(Text, nullable=True)
    cover_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    final_video_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    resolution_mode: Mapped[str] = mapped_column(String(16), default="preview")  # preview | hd
    # full = 图→视频→配音→合成；image_text = 静图+叠字+配音+Ken Burns（跳过 AI 视频）
    # avatar = 数字人口播：一张半身照 + 逐段配音 → 自建 GPU 对口型视频 → 标题条合成
    # threejs_base = Three.js 3D 科普底座：JSON 剧本 + 配音/BGM/FFT → Headless WebGL 渲染合成
    # 由用户选择，不由模板锁定
    pipeline_mode: Mapped[str] = mapped_column(String(32), default="full")
    # Three.js 科普底座项目级配置（series/theme/bpm/bgm/mascot/audio_features_url 等）
    threejs_spec: Mapped[dict] = mapped_column(JSON, default=dict)
    # 明确授权逐阶段自动预扣；取消时撤销当前链，默认仍逐步确认。
    auto_advance: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    auto_chain_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    # 批量出图参考策略；单镜重绘仍按原连续参考规则。
    image_reference_mode: Mapped[str] = mapped_column(String(16), default="chain", server_default="chain")
    # 商品带货：关联的电商套图（ecom_sets.id）；有值时写稿阶段按套图建分镜
    ecom_set_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    # 显式新建另一条带货视频的幂等键，不由普通项目编辑接口写入。
    daihuo_request_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    # 带货视频形式：static 静图口播 | mixed 混合展示 | motion 全动态（空视为 static）
    daihuo_video_form: Mapped[str | None] = mapped_column(String(16), nullable=True)
    # 数字人口播：半身照（/static 或 OSS URL）与引擎（infinitetalk | longcat，空则用后台默认）
    avatar_image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    avatar_engine: Mapped[str] = mapped_column(String(32), default="")
    # 数字人：上传的原始人脸照（只取脸）；avatar_image_url 是据此生成并确认的「定妆照」（没生成时等于原图）
    avatar_face_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    # 定妆照风格 id（见 kepu_avatar_look.LOOK_STYLES）与保脸改图模型（空则用后台默认）
    avatar_look_style: Mapped[str] = mapped_column(String(64), default="")
    avatar_image_model: Mapped[str] = mapped_column(String(64), default="")
    # 场景：per_segment 每段换场景 | fixed 全片同一场景；构图：waist 腰部以上 | chest 胸像近景
    avatar_scene_mode: Mapped[str] = mapped_column(String(16), default="per_segment")
    avatar_framing: Mapped[str] = mapped_column(String(16), default="waist")
    # 文案风格：kepu 科普讲解 | opinion 观点口播（个人 IP）
    avatar_script_style: Mapped[str] = mapped_column(String(16), default="kepu")
    # 标题条第二行（全片固定）；空则第二行显示每段小标题
    avatar_title2: Mapped[str] = mapped_column(String(64), default="")
    # 对口型分辨率：空=后台默认 | 480p | 720p
    avatar_resolution: Mapped[str] = mapped_column(String(8), default="")
    # Agent 会话归属和目标时长；历史向导项目保持空会话标识。
    creation_session_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    target_duration_sec: Mapped[int] = mapped_column(Integer, default=60)
    # 输出画幅，如 16:9 / 9:16；空则回退模板 default_ratio
    output_ratio: Mapped[str] = mapped_column(String(16), default="")
    # 配音预设 id；空则用模板默认
    voice_id: Mapped[str] = mapped_column(String(128), default="")
    # Canonical cast/look description for Seedream consistency across shots
    character_bible: Mapped[str] = mapped_column(Text, default="")
    # Project-level BGM mood lock (same across shots)
    bgm_lock: Mapped[str] = mapped_column(Text, default="")
    # 科普成片字幕预设：standard | large | split
    subtitle_preset: Mapped[str] = mapped_column(String(32), default="")
    # User overrides from studio (optional)
    style_prompt: Mapped[str] = mapped_column(Text, default="")
    character_prompt: Mapped[str] = mapped_column(Text, default="")
    extra_prompt: Mapped[str] = mapped_column(Text, default="")
    # 科普图/视频模型；空则走后台 TokenFree 默认
    image_model: Mapped[str] = mapped_column(String(64), default="")
    video_model: Mapped[str] = mapped_column(String(64), default="")
    image_resolution: Mapped[str] = mapped_column(String(16), default="")
    video_resolution: Mapped[str] = mapped_column(String(16), default="")
    ref_image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    owner: Mapped["User"] = relationship(back_populates="projects")
    template: Mapped["Template"] = relationship()
    shots: Mapped[list["Shot"]] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
        order_by="Shot.shot_no",
    )
    jobs: Mapped[list["PipelineJob"]] = relationship(back_populates="project", cascade="all, delete-orphan")


class Shot(Base):
    __tablename__ = "shots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)
    shot_no: Mapped[int] = mapped_column(Integer)
    duration: Mapped[float] = mapped_column(Float, default=4.0)
    narration: Mapped[str] = mapped_column(Text, default="")  # TTS 旁白
    overlay_title: Mapped[str] = mapped_column(String(128), default="")  # 图文顶部大标题
    overlay_subtitle: Mapped[str] = mapped_column(String(256), default="")  # 图文顶部副标题（叠字）
    img_prompt: Mapped[str] = mapped_column(Text, default="")
    video_prompt: Mapped[str] = mapped_column(Text, default="")
    # Manju-style timed segment script (@duration + production cues)
    segment_script: Mapped[str] = mapped_column(Text, default="")
    # 仅生成文案的原稿及逐字段码点替换明细。
    compliance_changes: Mapped[dict] = mapped_column(JSON, default=dict)
    camera: Mapped[str] = mapped_column(String(64), default="slow pan")
    bgm_mood: Mapped[str] = mapped_column(String(64), default="neutral")
    image_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    image_ark_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    video_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    last_frame_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    audio_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    tts_metadata: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    # 跳过 AI 视频的原因（privacy=真人隐私拦截，静图合成）；NULL 表示正常出视频
    video_skip_reason: Mapped[str | None] = mapped_column(String(32), nullable=True)
    # 数字人口播：GPU 服务端任务 id，流水线中断重启后接着等同一个任务，不重复提交
    avatar_job_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    # 数字人：该段要突出的重点文字，「|」分隔（合成时按口播出现位置弹出）
    highlights: Mapped[str] = mapped_column(String(256), default="")
    # Three.js 科普底座：单幕 3D 底座配置 JSON（base/theme/kpis/subtitles/config）
    threejs_scene: Mapped[dict] = mapped_column(JSON, default=dict)
    # Three.js 渲染服务任务 ID（中断重启后可续查）
    render_job_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default=ShotStatus.PENDING)
    version: Mapped[int] = mapped_column(Integer, default=1)

    project: Mapped["Project"] = relationship(back_populates="shots")


class PipelineJob(Base):
    __tablename__ = "pipeline_jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)
    stage: Mapped[str] = mapped_column(String(32))
    progress: Mapped[int] = mapped_column(Integer, default=0)
    error_code: Mapped[str | None] = mapped_column(String(64), nullable=True)
    error_msg: Mapped[str | None] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    project: Mapped["Project"] = relationship(back_populates="jobs")


class Work(Base):
    __tablename__ = "works"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    cover_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    video_url: Mapped[str] = mapped_column(String(1024))
    visibility: Mapped[str] = mapped_column(String(16), default="public")
    audit_status: Mapped[str] = mapped_column(String(16), default="passed")
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class UsageEvent(Base):
    """One upstream model/TTS call for token billing."""

    __tablename__ = "usage_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    billing_payer_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    team_id: Mapped[int | None] = mapped_column(ForeignKey("teams.id"), nullable=True, index=True)
    project_id: Mapped[int | None] = mapped_column(
        ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True
    )
    # Drama module billing ref (mutually exclusive with kepu project_id when set)
    drama_project_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    task_run_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    domain: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    capability: Mapped[str | None] = mapped_column(String(16), nullable=True, index=True)
    shot_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    provider: Mapped[str] = mapped_column(String(32), default="ark")
    billing_key: Mapped[str] = mapped_column(String(64), index=True)
    model: Mapped[str] = mapped_column(String(128), default="")
    prompt_tokens: Mapped[int] = mapped_column(Integer, default=0)
    completion_tokens: Mapped[int] = mapped_column(Integer, default=0)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0)
    cost_fen: Mapped[int] = mapped_column(Integer, default=0)
    charge_fen: Mapped[int] = mapped_column(Integer, default=0)
    estimated: Mapped[bool] = mapped_column(Boolean, default=False)
    settled: Mapped[bool] = mapped_column(Boolean, default=False)
    raw_usage_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    billing_detail: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    delivery_key: Mapped[str | None] = mapped_column(String(192), nullable=True, unique=True)
    cost_status: Mapped[str | None] = mapped_column(String(16), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class WalletLedger(Base):
    __tablename__ = "wallet_ledger"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    delta_fen: Mapped[int] = mapped_column(Integer)
    balance_after: Mapped[int] = mapped_column(Integer, default=0)
    kind: Mapped[str] = mapped_column(String(32))  # topup|grant|freeze|unfreeze|settle|refund
    ref_type: Mapped[str] = mapped_column(String(32), default="")
    ref_id: Mapped[str] = mapped_column(String(64), default="")
    note: Mapped[str] = mapped_column(String(255), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    out_trade_no: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    team_id: Mapped[int | None] = mapped_column(ForeignKey("teams.id"), nullable=True, index=True)
    sku_id: Mapped[str] = mapped_column(String(64))
    amount_fen: Mapped[int] = mapped_column(Integer)
    credit_fen: Mapped[int] = mapped_column(Integer)
    pay_type: Mapped[str] = mapped_column(String(16))  # alipay | wxpay
    # 充值通道：epay | stripe
    provider: Mapped[str] = mapped_column(String(16), default="epay", server_default="epay")
    # 通道侧会话号（Stripe Checkout Session cs_…），用于 webhook 迟到时主动补单
    external_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    status: Mapped[str] = mapped_column(String(16), default="pending")  # pending|paid|closed
    trade_no: Mapped[str | None] = mapped_column(String(128), nullable=True)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ToolRun(Base):
    """独立创作工具一次生成记录，供个人中心回看。"""

    __tablename__ = "tool_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    tool_id: Mapped[str] = mapped_column(String(16), index=True)
    kind: Mapped[str] = mapped_column(String(16), default="image")
    status: Mapped[str] = mapped_column(String(16), default="succeeded", index=True)
    prompt: Mapped[str] = mapped_column(Text, default="")
    preview_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    urls: Mapped[list | None] = mapped_column(JSON, nullable=True)
    task_id: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    params: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    error: Mapped[str | None] = mapped_column(String(512), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class UserApiKey(Base):
    """用户个人 API 密钥，供 CLI 工具类与第三方 AI 智能体长期鉴权调用。"""

    __tablename__ = "user_api_keys"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(80))
    # 明文前缀（如 yc_live_a1b2c3d4），用于列表辨识，不暴露完整密钥
    key_prefix: Mapped[str] = mapped_column(String(32), index=True)
    # 完整密钥的 SHA-256 十六进制哈希，数据库永不存明文
    key_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    # 授权模块列表，["*"] 表示全模块可用
    scopes: Mapped[list] = mapped_column(JSON, default=lambda: ["*"])
    last_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class SecurityAuditLog(Base):
    """安全与运维操作只追加审计表（禁止通过业务接口删改）。"""

    __tablename__ = "security_audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_type: Mapped[str] = mapped_column(String(64), index=True)
    outcome: Mapped[str] = mapped_column(String(24), default="success")
    actor_user_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    actor_email: Mapped[str] = mapped_column(String(255), default="")
    target_type: Mapped[str] = mapped_column(String(64), default="")
    target_id: Mapped[str] = mapped_column(String(128), default="")
    client_ip: Mapped[str] = mapped_column(String(64), default="")
    user_agent: Mapped[str] = mapped_column(String(255), default="")
    request_id: Mapped[str] = mapped_column(String(64), default="")
    detail_json: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
