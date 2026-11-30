import { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, ChevronDown, ChevronRight, CircleDashed, KeyRound, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, type AdminLogicalModel, type AdminModelSettings, type AdminRoutingChannel, type AdminRoutingSettings } from "@/api/client";
import { LabeledControl, SettingsLoading, SettingsPanel, SettingsSurface, SettingsTabShell } from "@/components/settings/SettingsPanel";
import { SecretField } from "@/components/settings/SecretField";
import { SettingsSelect } from "@/components/settings/SettingsSelect";
import { Switch } from "@/components/ui/switch";
import { CAPABILITY_LABELS, CAPABILITY_ORDER, defaultPresetDefaults, PRESET_MODELS } from "@/lib/tokenfreeRecommendedModels";
import { cn } from "@/lib/utils";

const TOKENFREE_BASE = "https://www.tokenfree.com/v1";
const BYTEPLUS_AP = "https://ark.ap-southeast.bytepluses.com/api/v3";
const BYTEPLUS_EU = "https://ark.eu-west.bytepluses.com/api/v3";
const VOLC_ARK_BJ = "https://ark.cn-beijing.volces.com/api/v3";
type MainProvider = "tokenfree" | "byteplus";
type Limits = { images: number; videos: number; audios: number };
const MEDIA_FIELDS = ["images", "videos", "audios"] as const;
const MEDIA_LABELS = { images: "图片 / 张", videos: "视频 / 段", audios: "音频 / 段" } as const;

const PROMPTOLL_IMAGE_MODEL_OPTIONS = [
  { value: "gpt-image-2.6-sunburst", label: "gpt-image-2.6-sunburst（最新旗舰）" },
  { value: "gpt-image-2.6-flare", label: "gpt-image-2.6-flare（最新快速）" },
  { value: "gpt-image-2", label: "gpt-image-2（稳定推荐）" },
];
const OPENAI_IMAGE_MODEL_OPTIONS = [
  { value: "gpt-image-2.6-sunburst", label: "gpt-image-2.6-sunburst（最新旗舰）" },
  { value: "gpt-image-2.6-flare", label: "gpt-image-2.6-flare（最新快速）" },
  { value: "gpt-image-2.5-sunburst", label: "gpt-image-2.5-sunburst" },
  { value: "gpt-image-2.5-flare", label: "gpt-image-2.5-flare" },
  { value: "gpt-image-2", label: "gpt-image-2（稳定）" },
  { value: "gpt-image-1.5", label: "gpt-image-1.5" },
  { value: "gpt-image-1-mini", label: "gpt-image-1-mini（轻量）" },
];
const QUALITY_OPTIONS = [
  { value: "high", label: "高（细节更好，成本较高）" },
  { value: "medium", label: "中（均衡推荐）" },
  { value: "low", label: "低（最快最省）" },
  { value: "auto", label: "自动" },
];
const SCOPE_OPTIONS = [
  { value: "all", label: "全站（短视频、漫剧、电商与工具中心统一生效）" },
  { value: "tools", label: "仅工具中心（图片生成页）" },
];
const VIDEO_MODEL_OPTIONS = [
  { value: "seedance-2.0", label: "Seedance 2.0（推荐）" },
  { value: "seedance-2.0-fast", label: "Seedance 2.0 Fast（更快更省）" },
  { value: "seedance-2.5", label: "Seedance 2.5（最长 30 秒，最贵）" },
];
const TEXT_MODEL_OPTIONS = [
  { value: "deepseek-v4.1-flash", label: "DeepSeek V4.1 Flash（最新）" },
  { value: "deepseek-v4-flash", label: "DeepSeek V4 Flash（稳定推荐）" },
  { value: "deepseek-v4-pro", label: "DeepSeek V4 Pro（更强更贵）" },
  { value: "qwen3.6-plus", label: "Qwen 3.6 Plus" },
];
const VISION_MODEL_OPTIONS = [
  { value: "qwen3-vl-plus", label: "Qwen3 VL Plus（推荐）" },
  { value: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
  { value: "gpt-4.1-mini", label: "GPT-4.1 mini" },
];
const GEMINI_IMAGE_OPTIONS = [
  { value: "gemini-nano-banana-2.1", label: "Nano Banana 2.1（推荐，最多 14 张参考图）" },
  { value: "gemini-3-pro-image", label: "Nano Banana Pro（更高品质）" },
  { value: "gemini-3.1-flash-lite-image", label: "Nano Banana 2 Lite（极速轻量）" },
];
const GEMINI_VIDEO_OPTIONS = [
  { value: "gemini-omni-1.2-flash", label: "Gemini Omni 1.2 Flash（3–15 秒，最高 4K）" },
];

function editableChannels(data: AdminRoutingSettings): AdminRoutingChannel[] {
  return data.system_channels.map((channel) => ({
    ...channel,
    api_key: "",
    clear_api_key: false,
    advanced_config: channel.advanced_config ?? {
      provider: "tokenfree",
      ...defaultPresetDefaults(),
      ...(channel.enabled ? data.default_models : {}),
    },
  }));
}

function keepOnSave(channel: AdminRoutingChannel): boolean {
  return channel.enabled || Boolean(channel.api_key.trim()) || (channel.has_api_key && !channel.clear_api_key);
}

/** 单页统一模型与渠道配置：顶部路由总览 + Promptoll 网关 + 主渠道（TokenFree/方舟）+ 其它直连渠道 + 模型启停与上限 */
export function UnifiedModelSettingsPanel() {
  /*
   * form：模型开关与 Promptoll / OpenAI / Gemini 配置
   * channels / models / limits：主渠道卡片、逻辑模型启停与参考素材上限
   * extDirty / routingDirty：分别追踪两块是否有改动，统一保存时按序提交
   */
  const [form, setForm] = useState<AdminModelSettings | null>(null);
  const [channels, setChannels] = useState<AdminRoutingChannel[]>([]);
  const [models, setModels] = useState<AdminLogicalModel[]>([]);
  const [limits, setLimits] = useState<Record<string, Limits>>({});
  const [limitDrafts, setLimitDrafts] = useState<Record<string, Partial<Record<keyof Limits, string>>>>({});
  const [savedActiveId, setSavedActiveId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [extDirty, setExtDirty] = useState(false);
  const [routingDirty, setRoutingDirty] = useState(false);

  /* 扩展供应商 Key 输入与清除标记 */
  const [ptKeyInput, setPtKeyInput] = useState("");
  const [clearPtKey, setClearPtKey] = useState(false);
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");
  const [clearOpenaiKey, setClearOpenaiKey] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [clearGeminiKey, setClearGeminiKey] = useState(false);

  /* 次要区块折叠态：OpenAI / Gemini 默认收起，已启用时自动展开 */
  const [showOpenai, setShowOpenai] = useState<boolean | null>(null);
  const [showGemini, setShowGemini] = useState<boolean | null>(null);

  const applyRouting = useCallback((data: AdminRoutingSettings, keepEditing?: string | null) => {
    const list = editableChannels(data);
    const active = list.find((c) => c.enabled)?.id ?? null;
    setChannels(list);
    setModels(data.logical_models ?? []);
    setLimits(data.media_reference_limits ?? {});
    setLimitDrafts({});
    setSavedActiveId(active);
    setSavedIds(list.map((c) => c.id));
    setEditingId((prev) => {
      const want = keepEditing ?? prev;
      return want && list.some((c) => c.id === want) ? want : active ?? list[0]?.id ?? null;
    });
  }, []);

  const loadAll = useCallback(async (keepEditing?: string | null) => {
    try {
      const [modelCfg, routingCfg] = await Promise.all([
        api<AdminModelSettings>("/api/admin/settings/models"),
        api<AdminRoutingSettings>("/api/admin/settings/routing"),
      ]);
      setForm(modelCfg);
      applyRouting(routingCfg, keepEditing);
      setExtDirty(false);
      setRoutingDirty(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "加载模型与渠道配置失败");
    } finally {
      setLoading(false);
    }
  }, [applyRouting]);

  useEffect(() => { void loadAll(); }, [loadAll]);

  function patchModel<K extends keyof AdminModelSettings>(key: K, value: AdminModelSettings[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setExtDirty(true);
  }

  function updateChannel(id: string, patch: Partial<AdminRoutingChannel>) {
    setChannels((items) => items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setRoutingDirty(true);
  }

  function addChannel(provider: MainProvider) {
    const byteplus = provider === "byteplus";
    const id = `${provider}-${crypto.randomUUID()}`;
    setEditingId(id);
    setChannels((items) => [
      ...items,
      {
        id,
        name: byteplus ? "BytePlus / 火山方舟" : "TokenFree",
        base_url: byteplus ? VOLC_ARK_BJ : TOKENFREE_BASE,
        api_key: "",
        has_api_key: false,
        api_format: "openai",
        protocol: "auto",
        models: [],
        enabled: false,
        sort_order: items.length,
        advanced_config: {
          provider,
          ...(byteplus ? { text_model: "", image_model: "", video_model: "", audio_model: "" } : defaultPresetDefaults()),
        },
      },
    ]);
    setRoutingDirty(true);
  }

  function activateChannel(id: string) {
    setChannels((items) => items.map((item) => ({ ...item, enabled: item.id === id })));
    setRoutingDirty(true);
  }

  function removeChannel(id: string) {
    const target = channels.find((c) => c.id === id);
    if (!target || target.enabled) return;
    if (!window.confirm(`删除主渠道「${target.name || "未命名配置"}」？${savedIds.includes(id) ? "保存后生效，Key 一并删除。" : ""}`)) return;
    const rest = channels.filter((c) => c.id !== id);
    setChannels(rest);
    setRoutingDirty(true);
    if (editingId === id) setEditingId(rest.find((c) => c.enabled)?.id ?? rest[0]?.id ?? null);
  }

  // 参考素材上限校验（0–100 整数）
  const limitErrors: Record<string, Partial<Record<keyof Limits, string>>> = {};
  Object.entries(limitDrafts).forEach(([id, fields]) => {
    MEDIA_FIELDS.forEach((field) => {
      const raw = fields?.[field];
      if (raw === undefined) return;
      const value = Number(raw);
      if (!raw.trim() || !Number.isInteger(value) || value < 0 || value > 100) {
        limitErrors[id] = { ...limitErrors[id], [field]: "请输入 0–100 的整数" };
      }
    });
  });
  const limitErrorCount = Object.values(limitErrors).reduce((total, fields) => total + Object.keys(fields).length, 0);

  /** 统一保存：先保存主渠道（若有改动），再保存扩展渠道（Promptoll/OpenAI/Gemini），最后整体刷新 */
  async function handleSaveAll() {
    if (!form) return;
    if (routingDirty) {
      if (channels.filter((c) => c.enabled).length !== 1) {
        toast.error("请在主渠道中选择一个生效配置");
        return;
      }
      if (limitErrorCount > 0) {
        toast.error("请先修正参考素材上限");
        return;
      }
    }
    setSaving(true);
    try {
      if (routingDirty) {
        await api<{ settings: AdminRoutingSettings }>("/api/admin/settings/routing", {
          method: "PATCH",
          body: JSON.stringify({
            system_channels: channels.filter(keepOnSave).map((channel) => ({
              ...channel,
              api_key: channel.api_key.trim() || undefined,
            })),
            logical_models: models,
            media_reference_limits: limits,
          }),
        });
      }
      if (extDirty || !routingDirty) {
        await api<AdminModelSettings>("/api/admin/settings/models", {
          method: "PATCH",
          body: JSON.stringify({
            openai_image_enabled: form.openai_image_enabled,
            openai_image_model: form.openai_image_model,
            openai_image_quality: form.openai_image_quality,
            openai_image_scope: form.openai_image_scope,
            openai_image_provider: form.openai_image_provider,
            openai_image_api_key: clearOpenaiKey ? undefined : openaiKeyInput.trim() || undefined,
            clear_openai_image_api_key: clearOpenaiKey,
            promptoll_api_key: clearPtKey ? undefined : ptKeyInput.trim() || undefined,
            clear_promptoll_api_key: clearPtKey,
            promptoll_video_enabled: form.promptoll_video_enabled,
            promptoll_video_default: form.promptoll_video_default,
            promptoll_text_enabled: form.promptoll_text_enabled,
            promptoll_text_model: form.promptoll_text_model,
            promptoll_vision_model: form.promptoll_vision_model,
            gemini_api_key: clearGeminiKey ? undefined : geminiKeyInput.trim() || undefined,
            clear_gemini_api_key: clearGeminiKey,
            gemini_image_enabled: form.gemini_image_enabled,
            gemini_image_model: form.gemini_image_model,
            gemini_video_enabled: form.gemini_video_enabled,
            gemini_video_model: form.gemini_video_model,
          }),
        });
      }
      setPtKeyInput("");
      setClearPtKey(false);
      setOpenaiKeyInput("");
      setClearOpenaiKey(false);
      setGeminiKeyInput("");
      setClearGeminiKey(false);
      await loadAll(editingId);
      toast.success("模型与渠道配置已保存并生效");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) return <SettingsLoading label="加载模型与渠道配置…" />;

  const provider = form.openai_image_provider || "promptoll";
  const hasPtKey = !clearPtKey && (form.has_promptoll_api_key || Boolean(ptKeyInput.trim()));
  const hasOpenaiKey = !clearOpenaiKey && (form.has_openai_image_api_key || Boolean(openaiKeyInput.trim()));
  const hasGeminiKey = !clearGeminiKey && (form.has_gemini_api_key || Boolean(geminiKeyInput.trim()));

  const ptImgOn = form.openai_image_enabled && provider === "promptoll";
  const openaiImgOn = form.openai_image_enabled && provider === "openai";
  const ptImgActive = ptImgOn && hasPtKey;
  const openaiImgActive = openaiImgOn && hasOpenaiKey;
  const ptVideoActive = form.promptoll_video_enabled && hasPtKey;
  const ptTextActive = form.promptoll_text_enabled && hasPtKey;
  const geminiImgActive = form.gemini_image_enabled && hasGeminiKey;
  const geminiVidActive = form.gemini_video_enabled && hasGeminiKey;

  const activeMain = channels.find((c) => c.enabled) ?? null;
  const activeMainName = activeMain?.name || "主渠道";
  const editingChannel = channels.find((c) => c.id === editingId) ?? null;
  const switchingMain = (activeMain?.id ?? null) !== savedActiveId;
  const dropCount = savedIds.filter((id) => !channels.some((c) => c.id === id)).length
    + channels.filter((c) => !keepOnSave(c)).length;

  const openaiExpanded = showOpenai ?? (openaiImgOn || form.has_openai_image_api_key);
  const geminiExpanded = showGemini ?? (form.gemini_image_enabled || form.gemini_video_enabled || form.has_gemini_api_key);

  function togglePromptollImage(next: boolean) {
    if (next) {
      patchModel("openai_image_provider", "promptoll");
      patchModel("openai_image_enabled", true);
    } else if (provider === "promptoll") {
      patchModel("openai_image_enabled", false);
    }
  }

  function toggleOpenaiImage(next: boolean) {
    if (next) {
      patchModel("openai_image_provider", "openai");
      patchModel("openai_image_enabled", true);
    } else if (provider === "openai") {
      patchModel("openai_image_enabled", false);
    }
  }

  const routeSummary = [
    {
      cap: "文本 / 看图",
      active: ptTextActive,
      source: ptTextActive ? "Promptoll" : activeMainName,
      model: ptTextActive ? `${form.promptoll_text_model} · ${form.promptoll_vision_model}` : (activeMain?.advanced_config?.text_model || form.model_llm || "未设置"),
    },
    {
      cap: "生图",
      active: ptImgActive || openaiImgActive,
      source: ptImgActive ? "Promptoll" : openaiImgActive ? "OpenAI 官方" : activeMainName,
      model: (ptImgActive || openaiImgActive)
        ? `${form.openai_image_model}（${form.openai_image_scope === "all" ? "全站" : "仅工具"}）`
        : (activeMain?.advanced_config?.image_model || form.model_image || "未设置"),
    },
    {
      cap: "视频",
      active: ptVideoActive,
      source: ptVideoActive ? "Promptoll" : activeMainName,
      model: ptVideoActive ? (form.promptoll_video_default || "seedance-2.0") : (activeMain?.advanced_config?.video_model || form.model_video || "未设置"),
    },
    {
      cap: "独立补充模型",
      active: geminiImgActive || geminiVidActive,
      source: "Google Gemini",
      model: [geminiImgActive && "Nano Banana 生图", geminiVidActive && "Omni 1.2 生视频"].filter(Boolean).join(" + ") || "未开启",
    },
  ];

  return (
    <SettingsTabShell onSave={() => void handleSaveAll()} saving={saving} saveLabel="保存全部模型与渠道配置">
      {/* 1. 顶部全局路由总览 */}
      <SettingsSurface className="settings-readiness-bar">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="settings-readiness-title">当前生效路由总览</div>
            <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
              一页管理全部模型渠道：上方 Promptoll 开关优先接管对应能力，关闭则自动回到下方主渠道。
            </p>
          </div>
          {(extDirty || routingDirty) ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">有未保存更改</span>
          ) : null}
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {routeSummary.map((item) => (
            <div key={item.cap} className="rounded-lg border border-[var(--admin-border)] bg-white px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--admin-muted)]">{item.cap}</span>
                <span className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  item.active ? "bg-[#e7f3eb] text-[var(--admin-forest)]" : "bg-gray-100 text-gray-600",
                )}>
                  {item.active ? <CheckCircle2 className="h-3 w-3" /> : <CircleDashed className="h-3 w-3" />}
                  {item.source}
                </span>
              </div>
              <div className="mt-1.5 truncate text-xs font-medium text-[var(--admin-text)]" title={item.model}>
                {item.model}
              </div>
            </div>
          ))}
        </div>
      </SettingsSurface>

      {/* 2. Promptoll 统一网关（主力） */}
      <SettingsPanel
        title="Promptoll 网关（推荐主力）"
        description="自有聚合网关（api.promptoll.com），一把 Key 按需开启生图、视频与文本/看图，实时回传真实成本。"
      >
        <div className="space-y-4">
          <SecretField
            label="Promptoll API Key"
            placeholder="zai_…（promptoll.com 控制台）"
            value={ptKeyInput}
            configured={form.has_promptoll_api_key}
            required={ptImgOn || form.promptoll_video_enabled || form.promptoll_text_enabled}
            clearPending={clearPtKey}
            onUndoClear={() => { setClearPtKey(false); setExtDirty(true); }}
            error={(ptImgOn || form.promptoll_video_enabled || form.promptoll_text_enabled) && clearPtKey
              ? "请先关闭下方 Promptoll 开关再清除 Key，或撤销清除。"
              : undefined}
            onChange={(value) => { setPtKeyInput(value); setClearPtKey(false); setExtDirty(true); }}
            onClear={() => { setClearPtKey(true); setExtDirty(true); }}
          />

          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">生图（GPT Image）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "支持多参考图；作用范围选「全站」后自动停用 Seedream。" : "请先填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 生图" checked={ptImgOn} onCheckedChange={togglePromptollImage} />
            </div>
            {ptImgOn ? (
              <div className="settings-field-grid settings-field-grid--3 mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="模型">
                  <SettingsSelect value={form.openai_image_model} options={PROMPTOLL_IMAGE_MODEL_OPTIONS} onChange={(v) => patchModel("openai_image_model", v)} />
                </LabeledControl>
                <LabeledControl label="画质" hint="高画质约 $0.17/张，中画质约 $0.04/张。">
                  <SettingsSelect value={form.openai_image_quality} options={QUALITY_OPTIONS} onChange={(v) => patchModel("openai_image_quality", v)} />
                </LabeledControl>
                <LabeledControl label="作用范围">
                  <SettingsSelect value={form.openai_image_scope} options={SCOPE_OPTIONS} onChange={(v) => patchModel("openai_image_scope", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">视频（Seedance 2.0 / 2.5）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "供漫剧分镜、短视频与视频工具页使用；支持多参考图、首尾帧与音频参考。" : "请先填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 视频" checked={form.promptoll_video_enabled} onCheckedChange={(value) => patchModel("promptoll_video_enabled", value)} />
            </div>
            {form.promptoll_video_enabled ? (
              <div className="settings-field-grid mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="默认视频模型">
                  <SettingsSelect value={form.promptoll_video_default || "seedance-2.0"} options={VIDEO_MODEL_OPTIONS} onChange={(v) => patchModel("promptoll_video_default", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">文本与看图（脚本 / 电商规划）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "开启后脚本、套图规划与风格看图均走 Promptoll；关闭则回落主渠道。" : "请先填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 文本" checked={form.promptoll_text_enabled} onCheckedChange={(value) => patchModel("promptoll_text_enabled", value)} />
            </div>
            {form.promptoll_text_enabled ? (
              <div className="settings-field-grid mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="文本模型">
                  <SettingsSelect value={form.promptoll_text_model || "deepseek-v4-flash"} options={TEXT_MODEL_OPTIONS} onChange={(v) => patchModel("promptoll_text_model", v)} />
                </LabeledControl>
                <LabeledControl label="看图模型">
                  <SettingsSelect value={form.promptoll_vision_model || "qwen3-vl-plus"} options={VISION_MODEL_OPTIONS} onChange={(v) => patchModel("promptoll_vision_model", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>
        </div>
      </SettingsPanel>

      {/* 3. 主渠道配置（TokenFree / BytePlus / 火山方舟） */}
      <SettingsPanel
        title="主渠道配置（TokenFree / 火山方舟）"
        description="保存多组基础渠道 Key，同一时间单选一组生效。未被上方 Promptoll 接管的能力会自动走这里。"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {channels.map((item) => {
            const bp = item.advanced_config?.provider === "byteplus";
            const isSaved = item.id === savedActiveId;
            const isPending = item.enabled && !isSaved;
            const isEditing = item.id === editingId;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setEditingId(item.id)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setEditingId(item.id); } }}
                className={cn(
                  "cursor-pointer relative flex flex-col gap-1.5 rounded-lg border bg-white p-3 text-left transition",
                  item.enabled ? "border-[var(--admin-forest)] bg-[#f3f8f5]" : "border-[var(--admin-border)] hover:border-[#c5d4cc]",
                  isEditing && "ring-2 ring-[var(--admin-forest)]/30",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{item.name || "未命名配置"}</span>
                  {isSaved && item.enabled ? <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--admin-forest)] px-2 py-0.5 text-[11px] text-white"><Check className="h-3 w-3" />生效中</span> : null}
                  {isPending ? <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800">保存后生效</span> : null}
                  {isSaved && !item.enabled ? <span className="ml-auto shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">保存后停用</span> : null}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#909399]">
                  <span className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-600">{bp ? "BytePlus / 火山方舟" : "TokenFree"}</span>
                  <span className={cn("inline-flex items-center gap-1", item.has_api_key || item.api_key ? "text-[var(--admin-forest)]" : "text-red-500")}>
                    <KeyRound className="h-3 w-3" />{item.api_key ? "待保存" : item.has_api_key ? "Key 已保存" : "未填 Key"}
                  </span>
                </div>
                {isEditing ? <span className="text-[11px] text-[var(--admin-forest)]">正在编辑 ↓</span> : null}
                {!keepOnSave(item) ? <span className="text-[11px] text-amber-700">未填 Key，保存时不会保留</span> : null}
                {!item.enabled ? (
                  <button
                    type="button"
                    aria-label={`删除配置 ${item.name}`}
                    title="删除此配置"
                    className="absolute bottom-2 right-2 rounded p-1 text-[#909399] hover:bg-red-50 hover:text-red-600"
                    onClick={(e) => { e.stopPropagation(); removeChannel(item.id); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button className="admin-btn admin-btn-secondary" type="button" onClick={() => addChannel("tokenfree")}><Plus className="h-3.5 w-3.5" />添加 TokenFree</button>
          <button className="admin-btn admin-btn-secondary" type="button" onClick={() => addChannel("byteplus")}><Plus className="h-3.5 w-3.5" />添加 BytePlus / 火山方舟</button>
        </div>
        {switchingMain ? <p className="mt-2 text-xs text-amber-700">已切换生效主渠道，点击保存后应用。</p> : null}
        {dropCount > 0 ? <p className="mt-1 text-xs text-amber-700">保存后将移除 {dropCount} 组配置（已删除或未填 Key）。</p> : null}

        {editingChannel ? (() => {
          const advanced = editingChannel.advanced_config!;
          const byteplus = advanced.provider === "byteplus";
          return (
            <div className="mt-4 rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--admin-border)] pb-3">
                <strong className="text-sm">编辑：{editingChannel.name || "未命名配置"}</strong>
                {editingChannel.enabled ? (
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--admin-forest)]">
                    <Check className="h-3.5 w-3.5" />{editingChannel.id === savedActiveId ? "当前生效主渠道" : "保存后生效"}
                  </span>
                ) : (
                  <button type="button" className="admin-btn admin-btn-primary text-xs" onClick={() => activateChannel(editingChannel.id)}>设为生效</button>
                )}
              </div>
              <div className="settings-field-grid">
                <LabeledControl label="配置名称">
                  <input className="settings-input" value={editingChannel.name} onChange={(e) => updateChannel(editingChannel.id, { name: e.target.value })} />
                </LabeledControl>
                <LabeledControl label={byteplus ? "服务区域" : "接口地址"}>
                  {byteplus ? (
                    <select className="settings-select" value={editingChannel.base_url} onChange={(e) => updateChannel(editingChannel.id, { base_url: e.target.value })}>
                      <option value={VOLC_ARK_BJ}>火山方舟·国内站（北京）</option>
                      <option value={BYTEPLUS_AP}>BytePlus 亚太（Johor）</option>
                      <option value={BYTEPLUS_EU}>BytePlus 欧洲（Dublin）</option>
                    </select>
                  ) : (
                    <input className="settings-input" value={TOKENFREE_BASE} readOnly />
                  )}
                </LabeledControl>
                <LabeledControl label="API Key" hint={editingChannel.has_api_key ? "已保存，留空不修改" : "未配置"} className="sm:col-span-2">
                  <input
                    className="settings-input is-secret"
                    type="password"
                    autoComplete="new-password"
                    placeholder={editingChannel.has_api_key ? "已保存，留空不修改" : "粘贴此配置的 API Key"}
                    value={editingChannel.api_key}
                    onChange={(e) => updateChannel(editingChannel.id, { api_key: e.target.value, clear_api_key: false })}
                  />
                  {editingChannel.has_api_key ? (
                    <label className="mt-2 flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(editingChannel.clear_api_key)}
                        onChange={(e) => updateChannel(editingChannel.id, { clear_api_key: e.target.checked, api_key: "" })}
                      />
                      保存时清除此配置的 Key
                    </label>
                  ) : null}
                </LabeledControl>
                {CAPABILITY_ORDER.map((cap) => {
                  const field = `${cap}_model` as const;
                  return (
                    <LabeledControl key={cap} label={`${CAPABILITY_LABELS[cap]}模型`}>
                      {byteplus ? (
                        <input
                          className="settings-input"
                          value={advanced[field]}
                          disabled={cap === "audio"}
                          placeholder={cap === "audio" ? "暂不支持独立配音" : "填写模型或 ep- 接入点 ID；不用可留空"}
                          onChange={(e) => updateChannel(editingChannel.id, { advanced_config: { ...advanced, [field]: e.target.value } })}
                        />
                      ) : (
                        <select
                          className="settings-select"
                          value={advanced[field]}
                          onChange={(e) => updateChannel(editingChannel.id, { advanced_config: { ...advanced, [field]: e.target.value } })}
                        >
                          {PRESET_MODELS[cap].map((m) => {
                            const off = editingChannel.enabled && models.some((item) => item.id === m.id && !item.enabled);
                            return <option key={m.id} value={m.id} disabled={off}>{off ? `${m.label}（已停用）` : m.label}</option>;
                          })}
                        </select>
                      )}
                    </LabeledControl>
                  );
                })}
              </div>
            </div>
          );
        })() : null}
      </SettingsPanel>

      {/* 4. 其它直连渠道（OpenAI 官方 & Google Gemini，默认折叠） */}
      <SettingsPanel
        title="其它直连渠道（可选）"
        description="非主力渠道默认收起，需要直连 OpenAI 官方或接入 Google Gemini 独立模型时展开配置。"
      >
        <div className="space-y-3">
          {/* OpenAI 官方 */}
          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-2">
              <button type="button" className="flex items-center gap-2 text-left text-[13px] font-semibold" onClick={() => setShowOpenai(!openaiExpanded)}>
                {openaiExpanded ? <ChevronDown className="h-4 w-4 text-[var(--admin-muted)]" /> : <ChevronRight className="h-4 w-4 text-[var(--admin-muted)]" />}
                OpenAI 官方直连（gpt-image）
              </button>
              <span className="text-xs text-[var(--admin-muted)]">{openaiImgActive ? `已启用 · ${form.openai_image_model}` : "未启用"}</span>
            </div>
            {openaiExpanded ? (
              <div className="mt-4 space-y-4 border-t border-[var(--admin-border)] pt-4">
                <div className="settings-toggle-row">
                  <div>
                    <strong>启用 OpenAI 官方生图</strong>
                    <span>{ptImgOn ? "开启后会自动关闭上方 Promptoll 生图，改走 OpenAI 官方。" : "直连 api.openai.com 生图。"}</span>
                  </div>
                  <Switch aria-label="启用 OpenAI 官方生图" checked={openaiImgOn} onCheckedChange={toggleOpenaiImage} />
                </div>
                <SecretField
                  label="OpenAI API Key"
                  placeholder="sk-…（platform.openai.com/api-keys）"
                  value={openaiKeyInput}
                  configured={form.has_openai_image_api_key}
                  required={openaiImgOn}
                  clearPending={clearOpenaiKey}
                  onUndoClear={() => { setClearOpenaiKey(false); setExtDirty(true); }}
                  error={openaiImgOn && clearOpenaiKey ? "请先关闭 OpenAI 生图再清除 Key。" : undefined}
                  onChange={(value) => { setOpenaiKeyInput(value); setClearOpenaiKey(false); setExtDirty(true); }}
                  onClear={() => { setClearOpenaiKey(true); setExtDirty(true); }}
                />
                {openaiImgOn ? (
                  <div className="settings-field-grid settings-field-grid--3">
                    <LabeledControl label="模型">
                      <SettingsSelect value={form.openai_image_model} options={OPENAI_IMAGE_MODEL_OPTIONS} onChange={(v) => patchModel("openai_image_model", v)} />
                    </LabeledControl>
                    <LabeledControl label="画质">
                      <SettingsSelect value={form.openai_image_quality} options={QUALITY_OPTIONS} onChange={(v) => patchModel("openai_image_quality", v)} />
                    </LabeledControl>
                    <LabeledControl label="作用范围">
                      <SettingsSelect value={form.openai_image_scope} options={SCOPE_OPTIONS} onChange={(v) => patchModel("openai_image_scope", v)} />
                    </LabeledControl>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Google Gemini */}
          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-2">
              <button type="button" className="flex items-center gap-2 text-left text-[13px] font-semibold" onClick={() => setShowGemini(!geminiExpanded)}>
                {geminiExpanded ? <ChevronDown className="h-4 w-4 text-[var(--admin-muted)]" /> : <ChevronRight className="h-4 w-4 text-[var(--admin-muted)]" />}
                Google Gemini 独立渠道（Nano Banana / Omni 1.2 Flash）
              </button>
              <span className="text-xs text-[var(--admin-muted)]">{geminiImgActive || geminiVidActive ? "已启用" : "未启用"}</span>
            </div>
            {geminiExpanded ? (
              <div className="mt-4 space-y-4 border-t border-[var(--admin-border)] pt-4">
                <SecretField
                  label="Google Gemini API Key"
                  placeholder="AIza… 或 AQ.…（aistudio.google.com/apikey）"
                  value={geminiKeyInput}
                  configured={form.has_gemini_api_key}
                  required={form.gemini_image_enabled || form.gemini_video_enabled}
                  clearPending={clearGeminiKey}
                  onUndoClear={() => { setClearGeminiKey(false); setExtDirty(true); }}
                  error={(form.gemini_image_enabled || form.gemini_video_enabled) && clearGeminiKey ? "请先关闭 Gemini 开关再清除 Key。" : undefined}
                  onChange={(value) => { setGeminiKeyInput(value); setClearGeminiKey(false); setExtDirty(true); }}
                  onClear={() => { setClearGeminiKey(true); setExtDirty(true); }}
                />
                <div className="settings-toggle-row">
                  <div>
                    <strong>独立生图（Nano Banana）</strong>
                    <span>{hasGeminiKey ? "开启后前台生图下拉框额外列出 Nano Banana 模型。" : "请先填写 Gemini API Key。"}</span>
                  </div>
                  <Switch aria-label="启用 Gemini 独立生图" checked={form.gemini_image_enabled} onCheckedChange={(value) => patchModel("gemini_image_enabled", value)} />
                </div>
                {form.gemini_image_enabled ? (
                  <LabeledControl label="默认 Gemini 生图模型">
                    <SettingsSelect value={form.gemini_image_model || "gemini-nano-banana-2.1"} options={GEMINI_IMAGE_OPTIONS} onChange={(v) => patchModel("gemini_image_model", v)} />
                  </LabeledControl>
                ) : null}
                <div className="settings-toggle-row">
                  <div>
                    <strong>独立生视频（Omni 1.2 Flash）</strong>
                    <span>{hasGeminiKey ? "开启后前台视频下拉框额外列出 Gemini Omni 1.2 Flash。" : "请先填写 Gemini API Key。"}</span>
                  </div>
                  <Switch aria-label="启用 Gemini 独立生视频" checked={form.gemini_video_enabled} onCheckedChange={(value) => patchModel("gemini_video_enabled", value)} />
                </div>
                {form.gemini_video_enabled ? (
                  <LabeledControl label="默认 Gemini 生视频模型">
                    <SettingsSelect value={form.gemini_video_model || "gemini-omni-1.2-flash"} options={GEMINI_VIDEO_OPTIONS} onChange={(v) => patchModel("gemini_video_model", v)} />
                  </LabeledControl>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </SettingsPanel>

      {/* 5. 高级微调：模型启停 & 参考素材上限（默认折叠） */}
      <details className="settings-advanced">
        <summary>
          <span>模型启停与参考素材上限</span>
          <span>{limitErrorCount > 0 ? `${limitErrorCount} 项待修正` : `共 ${models.length} 个已注册模型`}</span>
        </summary>
        <SettingsPanel title="模型启停" description="控制当前路由下单个模型的启停；停用后前台不可选。">
          {models.length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">当前没有可用模型。</p>
          ) : (
            <div className="settings-field-grid">
              {CAPABILITY_ORDER.map((cap) => {
                const rows = models.filter((m) => m.capability === cap);
                if (rows.length === 0) return null;
                return (
                  <section key={cap} className="space-y-2">
                    <strong className="text-sm">{CAPABILITY_LABELS[cap]}</strong>
                    {rows.map((model) => (
                      <div key={model.id} className="settings-toggle-row">
                        <div className="min-w-0">
                          <strong>{PRESET_MODELS[cap].find((r) => r.id === model.id)?.label ?? (model.name || model.id)}</strong>
                          <span className="block break-all">{model.id}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span>{model.enabled ? "已启用" : "已停用"}</span>
                          <Switch
                            aria-label={`${model.name || model.id} 启用`}
                            checked={model.enabled}
                            disabled={saving}
                            onCheckedChange={(value) => {
                              setModels((items) => items.map((item) => (item.id === model.id ? { ...item, enabled: value } : item)));
                              setRoutingDirty(true);
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
          )}
        </SettingsPanel>

        {Object.keys(limits).length > 0 ? (
          <SettingsPanel title="参考素材上限" description="单次生成可携带的参考图片、视频和音频数量（0–100 整数）。">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-[var(--admin-muted)]">
                    <th scope="col" className="px-2 py-3 font-medium">模型</th>
                    {MEDIA_FIELDS.map((field) => <th key={field} scope="col" className="px-2 py-3 font-medium">{MEDIA_LABELS[field]}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(limits).map(([id, row]) => (
                    <tr key={id} className="border-b last:border-0">
                      <th scope="row" className="px-2 py-3 font-medium">
                        {[...PRESET_MODELS.image, ...PRESET_MODELS.video].find((m) => m.id === id)?.label ?? id}
                        <code className="mt-1 block text-[10px] font-normal text-[var(--admin-muted)]">{id}</code>
                      </th>
                      {MEDIA_FIELDS.map((field) => {
                        const raw = limitDrafts[id]?.[field] ?? String(row[field]);
                        const err = limitErrors[id]?.[field];
                        return (
                          <td key={field} className="px-2 py-2.5 align-top">
                            <input
                              className="settings-input w-24"
                              aria-label={`${id} ${MEDIA_LABELS[field]}`}
                              aria-invalid={Boolean(err)}
                              value={raw}
                              onChange={(e) => {
                                const text = e.target.value;
                                setLimitDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: text } }));
                                const num = Number(text);
                                if (text.trim() && Number.isInteger(num) && num >= 0 && num <= 100) {
                                  setLimits((prev) => ({ ...prev, [id]: { ...prev[id], [field]: num } }));
                                  setRoutingDirty(true);
                                }
                              }}
                            />
                            {err ? <span className="mt-1 block text-[11px] text-red-600">{err}</span> : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsPanel>
        ) : null}
      </details>
    </SettingsTabShell>
  );
}
