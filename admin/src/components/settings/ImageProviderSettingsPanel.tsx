import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight, CircleDashed } from "lucide-react";
import { LabeledControl, SettingsLoading, SettingsPanel, SettingsSurface, SettingsTabShell } from "@/components/settings/SettingsPanel";
import { SecretField } from "@/components/settings/SecretField";
import { SettingsSelect } from "@/components/settings/SettingsSelect";
import { Switch } from "@/components/ui/switch";
import { useAdminModelSettings } from "@/hooks/useAdminModelSettings";
import { cn } from "@/lib/utils";

const IMAGE_MODEL_OPTIONS = [
  { value: "gpt-image-2", label: "gpt-image-2（推荐）" },
  { value: "gpt-image-1", label: "gpt-image-1" },
];
const QUALITY_OPTIONS = [
  { value: "high", label: "高（商品细节更好，成本较高）" },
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
  { value: "deepseek-v4-flash", label: "DeepSeek V4 Flash（推荐）" },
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

type Props = {
  onOpenMain?: () => void;
};

/** 扩展渠道配置（按供应商分卡）：Promptoll 统一网关、OpenAI 官方直连、Google Gemini 独立渠道 */
export function ImageProviderSettingsPanel({ onOpenMain }: Props) {
  const { form, loading, saving, patchField, save } = useAdminModelSettings();
  /* 三个供应商各自的 Key 草稿与清除标记 */
  const [ptKeyInput, setPtKeyInput] = useState("");
  const [clearPtKey, setClearPtKey] = useState(false);
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");
  const [clearOpenaiKey, setClearOpenaiKey] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [clearGeminiKey, setClearGeminiKey] = useState(false);
  /* 非常用供应商（OpenAI 官方 / Google Gemini）默认折叠，减少视觉噪音 */
  const [showOpenai, setShowOpenai] = useState<boolean | null>(null);
  const [showGemini, setShowGemini] = useState<boolean | null>(null);

  async function handleSave() {
    if (!form) return;
    const saved = await save({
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
    }, "扩展渠道配置已保存");
    if (!saved) return;
    setPtKeyInput("");
    setClearPtKey(false);
    setOpenaiKeyInput("");
    setClearOpenaiKey(false);
    setGeminiKeyInput("");
    setClearGeminiKey(false);
  }

  if (loading || !form) return <SettingsLoading label="加载扩展渠道配置…" />;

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

  const openaiExpanded = showOpenai ?? (openaiImgOn || form.has_openai_image_api_key);
  const geminiExpanded = showGemini ?? (form.gemini_image_enabled || form.gemini_video_enabled || form.has_gemini_api_key);

  /* 顶部四格总览：清晰展示当前各能力实际走谁 */
  const routeSummary = [
    {
      cap: "文本 / 看图",
      active: ptTextActive,
      source: ptTextActive ? "Promptoll" : "主渠道",
      model: ptTextActive ? `${form.promptoll_text_model} · ${form.promptoll_vision_model}` : (form.model_llm || "按主渠道配置"),
    },
    {
      cap: "生图",
      active: ptImgActive || openaiImgActive,
      source: ptImgActive ? "Promptoll" : openaiImgActive ? "OpenAI 官方" : "主渠道",
      model: (ptImgActive || openaiImgActive)
        ? `${form.openai_image_model}（${form.openai_image_scope === "all" ? "全站" : "仅工具"}）`
        : (form.model_image || "按主渠道配置"),
    },
    {
      cap: "视频",
      active: ptVideoActive,
      source: ptVideoActive ? "Promptoll" : "主渠道",
      model: ptVideoActive ? (form.promptoll_video_default || "seedance-2.0") : (form.model_video || "按主渠道配置"),
    },
    {
      cap: "独立补充模型",
      active: geminiImgActive || geminiVidActive,
      source: "Google Gemini",
      model: [geminiImgActive && "Nano Banana 生图", geminiVidActive && "Omni 1.2 生视频"].filter(Boolean).join(" + ") || "未开启",
    },
  ];

  /** 切换 Promptoll 生图开关：开启时自动把 gpt-image 渠道切到 promptoll */
  function togglePromptollImage(next: boolean) {
    if (next) {
      patchField("openai_image_provider", "promptoll");
      patchField("openai_image_enabled", true);
    } else if (provider === "promptoll") {
      patchField("openai_image_enabled", false);
    }
  }

  /** 切换 OpenAI 官方生图开关：开启时自动把 gpt-image 渠道切到 openai */
  function toggleOpenaiImage(next: boolean) {
    if (next) {
      patchField("openai_image_provider", "openai");
      patchField("openai_image_enabled", true);
    } else if (provider === "openai") {
      patchField("openai_image_enabled", false);
    }
  }

  return (
    <SettingsTabShell onSave={() => void handleSave()} saving={saving}>
      {/* 1. 顶部当前生效路由总览 */}
      <SettingsSurface className="settings-readiness-bar">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="settings-readiness-title">当前生效路由总览</div>
            <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
              各能力优先使用下方已开启的扩展渠道，关闭后自动回到「主渠道与模型」。
            </p>
          </div>
          {onOpenMain ? (
            <button type="button" className="admin-btn admin-btn-secondary text-xs" onClick={onOpenMain}>
              查看主渠道 <ArrowRight className="h-3.5 w-3.5" />
            </button>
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

      {/* 2. Promptoll 统一网关（推荐主力） */}
      <SettingsPanel
        title="Promptoll 网关（推荐）"
        description="自有聚合网关（api.promptoll.com），一把 Key 即可按需独立开启生图、视频与文本/看图，实时回传成本供对账。"
      >
        <div className="space-y-4">
          <SecretField
            label="Promptoll API Key"
            placeholder="zai_…（promptoll.com 控制台）"
            value={ptKeyInput}
            configured={form.has_promptoll_api_key}
            required={ptImgOn || form.promptoll_video_enabled || form.promptoll_text_enabled}
            clearPending={clearPtKey}
            onUndoClear={() => setClearPtKey(false)}
            error={(ptImgOn || form.promptoll_video_enabled || form.promptoll_text_enabled) && clearPtKey
              ? "请先关闭下方 Promptoll 能力开关再清除 Key，或撤销清除。"
              : undefined}
            onChange={(value) => { setPtKeyInput(value); setClearPtKey(false); }}
            onClear={() => setClearPtKey(true)}
          />

          {/* 2.1 Promptoll 生图 */}
          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">生图（GPT Image）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "支持多参考图（如模特 + 商品）；开启「全站」后停用 Seedream。" : "请先在上方填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 生图" checked={ptImgOn} onCheckedChange={togglePromptollImage} />
            </div>
            {ptImgOn ? (
              <div className="settings-field-grid settings-field-grid--3 mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="模型">
                  <SettingsSelect value={form.openai_image_model} options={IMAGE_MODEL_OPTIONS} onChange={(v) => patchField("openai_image_model", v)} />
                </LabeledControl>
                <LabeledControl label="画质" hint="高画质约 $0.17/张，中画质约 $0.04/张。">
                  <SettingsSelect value={form.openai_image_quality} options={QUALITY_OPTIONS} onChange={(v) => patchField("openai_image_quality", v)} />
                </LabeledControl>
                <LabeledControl label="作用范围">
                  <SettingsSelect value={form.openai_image_scope} options={SCOPE_OPTIONS} onChange={(v) => patchField("openai_image_scope", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>

          {/* 2.2 Promptoll 视频 */}
          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">视频（Seedance 2.0 / 2.5）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "供漫剧分镜、短视频与视频工具页使用；支持多参考图、首尾帧与音频参考。" : "请先在上方填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 视频" checked={form.promptoll_video_enabled} onCheckedChange={(value) => patchField("promptoll_video_enabled", value)} />
            </div>
            {form.promptoll_video_enabled ? (
              <div className="settings-field-grid mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="默认视频模型" hint="主渠道未配视频模型时作为默认选项，用户仍可自由切换。">
                  <SettingsSelect value={form.promptoll_video_default || "seedance-2.0"} options={VIDEO_MODEL_OPTIONS} onChange={(v) => patchField("promptoll_video_default", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>

          {/* 2.3 Promptoll 文本与看图 */}
          <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="text-[13px]">文本与看图（脚本 / 电商规划）</strong>
                <p className="mt-0.5 text-xs text-[var(--admin-muted)]">
                  {hasPtKey ? "开启后脚本编写、套图规划与风格看图均走 Promptoll；关闭则恢复主渠道。" : "请先在上方填写 Promptoll API Key。"}
                </p>
              </div>
              <Switch aria-label="启用 Promptoll 文本" checked={form.promptoll_text_enabled} onCheckedChange={(value) => patchField("promptoll_text_enabled", value)} />
            </div>
            {form.promptoll_text_enabled ? (
              <div className="settings-field-grid mt-4 border-t border-[var(--admin-border)] pt-4">
                <LabeledControl label="文本模型">
                  <SettingsSelect value={form.promptoll_text_model || "deepseek-v4-flash"} options={TEXT_MODEL_OPTIONS} onChange={(v) => patchField("promptoll_text_model", v)} />
                </LabeledControl>
                <LabeledControl label="看图模型" hint="用于电商套图规划与风格参考图分析。">
                  <SettingsSelect value={form.promptoll_vision_model || "qwen3-vl-plus"} options={VISION_MODEL_OPTIONS} onChange={(v) => patchField("promptoll_vision_model", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>
        </div>
      </SettingsPanel>

      {/* 3. OpenAI 官方直连（可选折叠） */}
      <SettingsPanel
        title="OpenAI 官方直连"
        description="直连 api.openai.com 使用 gpt-image 生图；开启后将替代上方的 Promptoll 生图。"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-[var(--admin-muted)] hover:text-[var(--admin-text)]"
            onClick={() => setShowOpenai(!openaiExpanded)}
          >
            {openaiExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            {openaiExpanded ? "收起" : "展开配置"}
          </button>
        }
      >
        {!openaiExpanded ? (
          <div className="flex items-center justify-between text-xs text-[var(--admin-muted)]">
            <span>当前状态：{openaiImgActive ? `已启用（${form.openai_image_model}）` : "未启用"}</span>
            <button type="button" className="text-[var(--admin-forest)] hover:underline" onClick={() => setShowOpenai(true)}>
              配置 OpenAI Key
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="settings-toggle-row">
              <div>
                <strong>启用 OpenAI 官方生图</strong>
                <span>{ptImgOn ? "开启后会自动关闭上方 Promptoll 生图，改走 OpenAI 官方。" : "关闭则不走 OpenAI 官方生图。"}</span>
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
              onUndoClear={() => setClearOpenaiKey(false)}
              error={openaiImgOn && clearOpenaiKey ? "请先关闭 OpenAI 生图再清除 Key，或撤销清除。" : undefined}
              onChange={(value) => { setOpenaiKeyInput(value); setClearOpenaiKey(false); }}
              onClear={() => setClearOpenaiKey(true)}
            />
            {openaiImgOn ? (
              <div className="settings-field-grid settings-field-grid--3">
                <LabeledControl label="模型">
                  <SettingsSelect value={form.openai_image_model} options={IMAGE_MODEL_OPTIONS} onChange={(v) => patchField("openai_image_model", v)} />
                </LabeledControl>
                <LabeledControl label="画质">
                  <SettingsSelect value={form.openai_image_quality} options={QUALITY_OPTIONS} onChange={(v) => patchField("openai_image_quality", v)} />
                </LabeledControl>
                <LabeledControl label="作用范围">
                  <SettingsSelect value={form.openai_image_scope} options={SCOPE_OPTIONS} onChange={(v) => patchField("openai_image_scope", v)} />
                </LabeledControl>
              </div>
            ) : null}
          </div>
        )}
      </SettingsPanel>

      {/* 4. Google Gemini 独立渠道（可选折叠） */}
      <SettingsPanel
        title="Google Gemini 独立渠道"
        description="独立补充模型（Nano Banana 生图 / Omni 1.2 Flash 生视频），不覆盖现有默认渠道。需服务器出口位于 Google 支持地区并在「支付计费」配置对应售价。"
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-[var(--admin-muted)] hover:text-[var(--admin-text)]"
            onClick={() => setShowGemini(!geminiExpanded)}
          >
            {geminiExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            {geminiExpanded ? "收起" : "展开配置"}
          </button>
        }
      >
        {!geminiExpanded ? (
          <div className="flex items-center justify-between text-xs text-[var(--admin-muted)]">
            <span>当前状态：{geminiImgActive || geminiVidActive ? "已启用" : "未启用"}</span>
            <button type="button" className="text-[var(--admin-forest)] hover:underline" onClick={() => setShowGemini(true)}>
              配置 Gemini Key
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <SecretField
              label="Google Gemini API Key"
              placeholder="AIza… 或 AQ.…（aistudio.google.com/apikey）"
              value={geminiKeyInput}
              configured={form.has_gemini_api_key}
              required={form.gemini_image_enabled || form.gemini_video_enabled}
              clearPending={clearGeminiKey}
              onUndoClear={() => setClearGeminiKey(false)}
              error={(form.gemini_image_enabled || form.gemini_video_enabled) && clearGeminiKey ? "请先关闭 Gemini 开关再清除 Key，或撤销清除。" : undefined}
              onChange={(value) => { setGeminiKeyInput(value); setClearGeminiKey(false); }}
              onClear={() => setClearGeminiKey(true)}
            />
            <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <strong className="text-[13px]">独立生图（Nano Banana）</strong>
                  <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{hasGeminiKey ? "开启后前台生图下拉框将额外列出 Google Nano Banana 模型。" : "请先填写 Gemini API Key。"}</p>
                </div>
                <Switch aria-label="启用 Gemini 独立生图" checked={form.gemini_image_enabled} onCheckedChange={(value) => patchField("gemini_image_enabled", value)} />
              </div>
              {form.gemini_image_enabled ? (
                <div className="mt-4 border-t border-[var(--admin-border)] pt-4">
                  <LabeledControl label="默认 Gemini 生图模型">
                    <SettingsSelect value={form.gemini_image_model || "gemini-nano-banana-2.1"} options={GEMINI_IMAGE_OPTIONS} onChange={(v) => patchField("gemini_image_model", v)} />
                  </LabeledControl>
                </div>
              ) : null}
            </div>
            <div className="rounded-xl border border-[var(--admin-border)] bg-[#fafbf8] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <strong className="text-[13px]">独立生视频（Omni 1.2 Flash）</strong>
                  <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{hasGeminiKey ? "开启后前台视频下拉框将额外列出 Gemini Omni 1.2 Flash。" : "请先填写 Gemini API Key。"}</p>
                </div>
                <Switch aria-label="启用 Gemini 独立生视频" checked={form.gemini_video_enabled} onCheckedChange={(value) => patchField("gemini_video_enabled", value)} />
              </div>
              {form.gemini_video_enabled ? (
                <div className="mt-4 border-t border-[var(--admin-border)] pt-4">
                  <LabeledControl label="默认 Gemini 生视频模型">
                    <SettingsSelect value={form.gemini_video_model || "gemini-omni-1.2-flash"} options={GEMINI_VIDEO_OPTIONS} onChange={(v) => patchField("gemini_video_model", v)} />
                  </LabeledControl>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </SettingsPanel>
    </SettingsTabShell>
  );
}
