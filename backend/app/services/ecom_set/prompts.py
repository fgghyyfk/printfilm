"""一图出套图：规划 system prompt、底图提示词拼装、广告法极限词过滤。"""

from __future__ import annotations

import re

from app.services.compliance.ad_words import Hit, check_text
from app.services.ecom_set.presets import STYLES, Slot, normalize_style

# 文案长度上限（字）
TITLE_MAX = 10
SUBTITLE_MAX = 16
BULLET_MAX = 12
BULLETS_MAX = 3
# 按字符宽度放宽：英文窄字符约为汉字一半；日文助词较多，给予约 25% 余量。
COPY_LIMITS = {"zh": (10, 16, 12), "en": (24, 40, 30), "ja": (12, 20, 15), "none": (0, 0, 0)}
LANGUAGE_NAMES = {"zh": "中文", "en": "English", "ja": "日本語", "none": "无文字"}
EN_MAX = 40

# 底图统一后缀：锁定商品外观、禁止画面文字
LOCK_SUFFIX = (
    "保持参考图中商品的外形、比例、颜色、logo 与包装文字完全一致，不增删部件，只改变背景、环境与光影；"
    "画面中不要出现任何额外文字、字幕、标语、价格、水印；不要添加任何其他品牌的 logo、商标或商品标签；"
    "商业摄影，高清锐利，真实质感"
)
# 生图反向提示词：禁画面文字、广告语与他牌标识
NEGATIVE_PROMPT = (
    "文字，汉字，英文字母，数字，标语，广告语，促销字样，价格标签，印章，水印，"
    "其他品牌 logo，商标，新增商品标签，logo 变形，商品变形，多余部件，低清，模糊，畸变"
)
BLANK_HINT = {
    "top": "画面上方约三分之一保留干净、简洁的留白区域用于后期排版文字，商品位于画面中下部",
    "bottom": "画面下方约四分之一保留干净、简洁的留白区域用于后期排版文字，商品位于画面中上部",
    "none": "",
}

PLAN_SYSTEM = """你是资深电商视觉策划与文案。根据商品图片（如有）和用户提供的信息，为一套电商图做出图方案。
严格只输出一个 JSON 对象，不要任何解释或 Markdown，结构如下：
{
  "product": {"name": "品名", "category": "品类", "colors": ["主色"], "selling_points": ["卖点1", "卖点2", "卖点3"]},
  "items": [
    {"slot": "槽位key（与输入一致，顺序一致）", "scene": "底图画面描述", "title": "主标题", "subtitle": "副标题", "bullets": ["要点"], "en": "英文小标", "shot": "镜头key（有可选镜头时）", "elements": ["元素名"]}
  ]
}
要求：
1. items 数量和 slot 必须与输入的槽位列表完全一致、顺序一致。
2. scene 用 40-80 字中文描述该张底图的场景、道具、光线、机位；必须围绕这个商品真实的用途，不要编造商品不具备的功能；scene 里不要写任何要出现在画面上的文字。
3. title/subtitle/bullets 必须使用输入指定的目标语言和字符上限；bullets 最多 3 条；标注为「无文案」的槽位 title/subtitle/bullets 留空。
4. 文案口语、具体、有画面感，突出用户利益；不同图片的标题不要重复。
5. 严禁使用《广告法》极限词：最、第一、唯一、顶级、国家级、极致、绝对、100%、全网、永久、万能 等；不得虚构认证、销量、功效数据。
6. 如果看不到图片，就只根据用户给的品名和卖点来规划，不要假装看到了图片。
7. en 是排在标题上方的英文小标（2-5 个英文单词，如 Soft & Fragrant），与该张主题呼应，不要拼音。
8. 如果提供了「商品资料」：每张图的文案只能使用资料里的事实（成分、香调、规格、数据、功效都必须出自资料），不得编造；
   不同的图分别讲资料里不同的卖点，尽量覆盖资料中的主要卖点、香调或成分，副标题写具体（如成分名、香调、使用感受），不要空泛；
   资料里有「讲述顺序」时，按它安排各卖点图的先后；资料里的违规用语不要照抄。
9. 如果提供了「镜头与元素」：有可选镜头的槽位从中选一个写进 shot（写 key）；有元素池时，每张合成图从元素池里选 2～3 个写进 elements（写名称，原料静物可选 4 个），
   不同的图镜头与元素组合尽量不重复；scene 只写这张图的机位与元素如何摆放，不要罗列元素池以外的道具。"""


# 组装规划的用户消息文本
def build_plan_user_text(
    *, name: str, notes: str, platform_name: str, style: str, slots: list[Slot], language: str = "zh",
    knowledge: str = "", extra: str = "",
) -> str:
    style_name, _ = STYLES[normalize_style(style)]
    lines = [
        f"品名：{name}",
        f"投放平台：{platform_name}",
        f"整体风格：{style_name}",
    ]
    title_max, subtitle_max, bullet_max = COPY_LIMITS[language]
    lines.append(f"目标语言：{LANGUAGE_NAMES[language]}；title ≤{title_max} 字符，subtitle ≤{subtitle_max} 字符，每条 bullet ≤{bullet_max} 字符。")
    if language == "none":
        lines.append("所有槽位无文案：title/subtitle 为空字符串，bullets 为空列表，只出纯视觉图，不为文案留白。")
    if notes.strip():
        lines.append(f"用户补充的卖点/信息：{notes.strip()}")
    if knowledge.strip():
        lines.append("商品资料（文案只能使用其中的事实）：\n" + knowledge.strip())
    if extra.strip():
        lines.append(extra.strip())
    lines.append("槽位列表（按顺序）：")
    for i, slot in enumerate(slots, 1):
        copy_hint = "无文案" if language == "none" or slot.layout == "none" else f"版式 {slot.layout}"
        lines.append(f"{i}. slot={slot.key}（{slot.label}，{copy_hint}）用途：{slot.prompt}")
    return "\n".join(lines)


# 拼装一张底图的生图提示词（画面描述再过一遍极限词兜底，防止上游漏网）
def build_scene_prompt(*, slot: Slot, scene: str, style: str, blank: str, no_text: bool = False) -> str:
    _, style_prompt = STYLES[normalize_style(style)]
    clean_scene, _ = sanitize_scene(scene)
    blank_text = (
        "纯视觉满画幅构图，不要为文字预留空白区域，画面中严禁出现任何文字、标语或水印"
        if no_text else BLANK_HINT.get(blank, "")
    )
    parts = [slot.prompt, clean_scene, style_prompt, blank_text, LOCK_SUFFIX]
    return "。".join(p.strip("。 ") for p in parts if p and p.strip())


# 画面描述清洗：去掉引号里要「写在画面上」的字，再过滤极限词，返回 (新文本, 命中词)
def sanitize_scene(text: str) -> tuple[str, list[Hit]]:
    raw = re.sub(r"[「“\"『《][^」”\"』》]{0,40}[」”\"』》]", "", text or "")
    raw = re.sub(r"(写着|印有|标有|配文|文字为)[^，。；,;]*", "", raw)
    return sanitize_copy(raw)


# 文案过极限词库，返回 (新文本, 命中列表)
def sanitize_copy(text: str) -> tuple[str, list[Hit]]:
    return check_text(text)


# 截断到最大字数
def clip(text: str, limit: int) -> str:
    s = (text or "").strip()
    return s[:limit]


# 规整一组文案：截断 + 过滤极限词，返回 (copy dict, 命中词)
def title_limit(slot_key: str) -> int:
    """某张图的主标题字数上限：日化封面版式会自动换行，放宽到 16 字。"""
    return 16 if slot_key in {"goods_cover", "tool_cover"} else TITLE_MAX


def normalize_copy(
    raw: dict | None, *, layout: str, language: str = "zh", title_max: int | None = None
) -> tuple[dict, list[Hit]]:
    if layout == "none" or language == "none":
        return {"title": "", "subtitle": "", "bullets": []}, []
    body = raw if isinstance(raw, dict) else {}
    lang_title, subtitle_max, bullet_max = COPY_LIMITS.get(language, COPY_LIMITS["zh"])
    # 中文沿用按槽位的标题上限（日化封面放宽），其他语言按字符宽度上限
    title_max = title_max if title_max and language == "zh" else lang_title
    hits: list[Hit] = []
    title, h1 = sanitize_copy(str(body.get("title") or ""))
    subtitle, h2 = sanitize_copy(str(body.get("subtitle") or ""))
    hits += h1 + h2
    bullets: list[str] = []
    for b in list(body.get("bullets") or [])[:BULLETS_MAX]:
        text, h = sanitize_copy(str(b or ""))
        hits += h
        if text:
            bullets.append(clip(text, bullet_max))
    out = {
        "title": clip(title, title_max),
        "subtitle": clip_soft(subtitle, subtitle_max),
        "bullets": bullets,
    }
    en = clean_en(str(body.get("en") or ""))
    if en:
        out["en"] = en
    return out, hits


SUBTITLE_SLACK = 6
BREAKS = " ，,、；;·/|｜。"


def clip_soft(text: str, limit: int, slack: int = SUBTITLE_SLACK) -> str:
    """副标题软截断：超出 slack 以内原样保留（排版会换行并缩字号）；超太多时尽量在标点 / 空格处断开，
    找不到断点才硬截，避免「…无线作」这种词被截成半个。"""
    s = (text or "").strip()
    if len(s) <= limit + slack:
        return s
    cut = s[:limit]
    pos = max(cut.rfind(ch) for ch in BREAKS)
    return cut[:pos].rstrip(BREAKS) if pos >= limit // 2 else cut


def clean_en(text: str) -> str:
    """英文小标：只留英文字母、数字与常见符号，最多 40 字符。"""
    s = re.sub(r"[^A-Za-z0-9&'.,·\- ]", "", text or "")
    return re.sub(r"\s+", " ", s).strip()[:EN_MAX]
