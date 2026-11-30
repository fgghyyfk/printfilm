import { Loader2, Save } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ComplianceSettingsPanel } from "@/components/settings/ComplianceSettingsPanel";
import { AvatarSettingsPanel } from "@/components/settings/AvatarSettingsPanel";
import { OssSettingsPanel } from "@/components/settings/OssSettingsPanel";
import { PaymentSettingsPanel } from "@/components/settings/PaymentSettingsPanel";
import { RoutingSettingsPanel } from "@/components/settings/RoutingSettingsPanel";
import { ImageProviderSettingsPanel } from "@/components/settings/ImageProviderSettingsPanel";
import { RuntimeSettingsPanel } from "@/components/settings/RuntimeSettingsPanel";
import { SiteSettingsPanel } from "@/components/settings/SiteSettingsPanel";
import { AppearanceSettingsPanel } from "@/components/settings/AppearanceSettingsPanel";
import {
  SettingsSaveProvider,
  useSettingsSaveSlot,
} from "@/components/settings/SettingsSaveContext";
import { cn } from "@/lib/utils";

type SettingsTab = "routing" | "image" | "avatar" | "runtime" | "oss" | "payment" | "site" | "appearance" | "compliance";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "routing", label: "主渠道与模型" },
  { id: "image", label: "扩展渠道" },
  { id: "avatar", label: "数字人" },
  { id: "runtime", label: "运行参数" },
  { id: "oss", label: "存储 OSS" },
  { id: "payment", label: "支付计费" },
  { id: "site", label: "站点工具" },
  { id: "appearance", label: "外观主题" },
  { id: "compliance", label: "内容合规" },
];

const VALID_TABS = new Set<string>(TABS.map((t) => t.id));

/** 页头：标题 + 统一保存按钮 */
function SettingsPageHeader() {
  const { action } = useSettingsSaveSlot();
  return (
    <header className="settings-page-hero">
      <div className="min-w-0">
        <h1 className="settings-page-title">系统设置</h1>
        <p className="settings-head-desc">
          管理主渠道与扩展模型网关、数字人、运行参数、存储连接、支付计费与站点外观。
        </p>
      </div>
      {action ? (
        <button
          type="button"
          className="admin-btn admin-btn-primary settings-save-btn"
          disabled={action.saving || action.disabled}
          onClick={() => void action.onSave()}
        >
          {action.saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {action.label ?? "保存"}
        </button>
      ) : null}
    </header>
  );
}

/** 系统设置内容区：当前 Tab 同步到 URL ?tab=，刷新页面保留所在分区 */
function SettingsPageInner() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") ?? "routing";
  const tab: SettingsTab = VALID_TABS.has(rawTab) ? (rawTab as SettingsTab) : "routing";

  function selectTab(next: SettingsTab) {
    setSearchParams(next === "routing" ? {} : { tab: next }, { replace: true });
  }

  return (
    <div className="settings-page admin-page">
      <SettingsPageHeader />

      <div className="settings-tabs" role="tablist" aria-label="系统设置分区">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={cn("settings-tab", tab === id && "is-active")}
            onClick={() => selectTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="settings-main">
        {tab === "routing" ? <RoutingSettingsPanel onOpenExtended={() => selectTab("image")} /> : null}
        {tab === "image" ? <ImageProviderSettingsPanel onOpenMain={() => selectTab("routing")} /> : null}
        {tab === "avatar" ? <AvatarSettingsPanel /> : null}
        {tab === "runtime" ? <RuntimeSettingsPanel /> : null}
        {tab === "oss" ? <OssSettingsPanel /> : null}
        {tab === "payment" ? <PaymentSettingsPanel /> : null}
        {tab === "site" ? <SiteSettingsPanel /> : null}
        {tab === "appearance" ? <AppearanceSettingsPanel /> : null}
        {tab === "compliance" ? <ComplianceSettingsPanel /> : null}
      </div>
    </div>
  );
}

export function SettingsPage() {
  return (
    <SettingsSaveProvider>
      <SettingsPageInner />
    </SettingsSaveProvider>
  );
}
