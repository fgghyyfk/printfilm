"""隔离版 Forma 纯 Rust 无头 3D 建模微服务客户端与 AI 造模编排器。

通过 HTTP 调用独立容器 `printfilm-forma`（GPL-3.0 进程隔离），支持：
1. 输入自然语言描述 → LLM 生成紧凑 Forma-Pipe 参数化脚本 → `--strict` 水密流形校验（失败自动携带报错自修复，最多 3 轮）
2. 15ms 内输出多部件带 PBR 材质的 `.glb`、四视图 `.png` 与工程蓝图 `.svg`
3. 支持用户直接微调 Forma-Pipe 脚本并 3ms 零 LLM 成本重新烘焙 `.glb`
"""

from __future__ import annotations

import logging
import os
import re
import time
from typing import Any

import httpx

from app.services.llm_client import LlmUnavailableError, chat_completions

logger = logging.getLogger(__name__)

_HEALTH_CACHE: dict[str, Any] = {"ts": 0.0, "data": None}
_HEALTH_TTL_SEC = 15.0

FORMA_PIPE_SYSTEM_PROMPT = """你是顶级工业 3D 参数化建模师，精通 Forma-Pipe（Z-up 右手坐标系，默认单位米）。
请严格根据用户需求，输出可直接执行的 Forma-Pipe 建模脚本，用来生成多部件、带 PBR 材质、严格水密（WT=ok, NM=0）的 3D 模型（将导出为 .glb 在 Three.js 展台展示并支持多部件爆炸拆解）。

核心语法与可用原语：
- 变量赋值与管道：`part_name = expr | op | op`（支持多行 `|`）
- 临时切割件/中间体必须以下划线开头：`_cut = ...`（不会污染最终导出场景）
- 标量参数与宏：`r = 0.8`，`def ring(n, r, z=0) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for i in range(n)]`
- 原语：
  - `box(sx, sy, sz, at=, z0=)`
  - `cyl(r, h, segs=32, axis=x|y|z, at=, z0=)`
  - `cone(r0, r1, h, segs=32, at=, z0=)`
  - `sphere(r, at=, z0=)`
  - `torus(R, r, at=, z0=)`
  - `pipe(ro, ri, h, segs=32, at=, z0=)`
  - `gear(teeth, module=1.0, h=1.0, pressure_angle=20, bore=0, z0=0)`
  - `revolve([(r,z), ...], segs=32)`（绕 Z 轴旋转成型，如瓶身/花瓶/杯体）
  - `loft([(z, [(x,y), ...]), ...], segs=24)`
  - `thread(r0, r1, pitch, turns)`（螺旋螺纹）
  - `arc_tube(center=(x,y,z), rx=, rz=, start=-90, end=90, r=0.06)`
  - `text3d("TEXT", height=0.25, depth=0.06)`（仅限英文/数字）
- 布尔与特征操作：
  - `add(b, at=)` / `cut(b, at=)` / `intersect(b)`
  - `bevel(vertical|top_rim|bottom_rim|outer_rim|sharp|all, w, segs=3)`
  - `shell(t, open_top=true)`（先 bevel 再 shell）
  - `move(x, y, z)` / `rot(rx, ry, rz)` / `scale(sx, sy, sz)` / `on(base)` / `align_z0(z)`
  - `mat("material_name", color=(r,g,b), metallic=0.0..1.0, roughness=0.05..0.95)`（r,g,b 取 0.0~1.0）

必须遵守的硬性规范（保证 100% 一次水密通过且观感高级）：
1. **分部件独立命名 + 独立材质**：把模型拆成 3～6 个有意义的独立命名部件（如 `base_body`、`gold_collar`、`top_cap`、`accent_ring`），每个部件分配不同 `mat("...", ...)`，这样 Three.js 加载后就能一键爆炸拆解和单独点选改色！
2. **穿透切割要留余量**：用 `cut()` 挖通孔/凹槽时，切割体高度必须明显大于被切实体，避免共面退化。
3. **布尔合并留微小重叠**：用 `add()` 拼接两个部件时重叠 `0.02` 单位，避免零厚度接触导致非流形。
4. **控制尺寸范围**：整体尺寸控制在约 `1.0 ~ 3.5` 单位，居中于 `(0, 0)` 且底部落在 `z0=0` 以上，细节倒角圆润有高级工业质感。
5. **只输出纯 Forma-Pipe 代码**：不要输出 markdown 代码块、不要写解释文字、不要写 `export(...)`。"""


class FormaEvalError(RuntimeError):
    """Forma 内核校验或建模失败（包含具体错误位置以便自修复）。"""


def get_forma_server_url() -> str:
    """获取隔离 Forma 微服务地址，未配置时默认指向同 Docker 网络容器。"""
    return (os.getenv("FORMA_SERVER_URL") or "http://printfilm-forma:8198").strip().rstrip("/")


async def check_forma_health(force: bool = False) -> dict[str, Any]:
    """检测 Forma 无头建模微服务是否在线（15 秒结果缓存）。"""
    now = time.monotonic()
    if not force and _HEALTH_CACHE["data"] is not None and now - _HEALTH_CACHE["ts"] < _HEALTH_TTL_SEC:
        return dict(_HEALTH_CACHE["data"])

    url = get_forma_server_url()
    result: dict[str, Any] = {"available": False, "version": "", "workers": 0, "url": url}
    if url:
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                resp = await client.get(f"{url}/health")
                if resp.status_code == 200:
                    data = resp.json()
                    result.update({
                        "available": data.get("status") == "ok",
                        "version": str(data.get("version") or ""),
                        "workers": int(data.get("workers") or 0),
                    })
        except Exception:  # noqa: BLE001
            result["available"] = False

    _HEALTH_CACHE["ts"] = now
    _HEALTH_CACHE["data"] = result
    return dict(result)


def clean_forma_code(raw: str) -> str:
    """清理 LLM 输出中可能夹带的 markdown 围栏与多余空白。"""
    text = (raw or "").strip()
    m = re.search(r"```(?:forma|rust|python|pipe)?\s*\n([\s\S]*?)```", text, flags=re.I)
    if m:
        text = m.group(1).strip()
    lines = [ln for ln in text.splitlines() if not ln.strip().startswith("```")]
    return "\n".join(lines).strip()


async def eval_forma_code(
    code: str,
    *,
    fmt: str = "glb",
    strict: bool = True,
    size: int = 512,
    unit: str = "m",
) -> tuple[bytes, dict[str, Any]]:
    """调用隔离 forma-server 执行 Forma-Pipe 脚本并返回目标格式字节流与几何体检指标。"""
    url = get_forma_server_url()
    payload = {
        "code": code,
        "strict": strict,
        "dialect": "pipe",
        "format": fmt,
        "size": size,
        "unit": unit,
    }
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(f"{url}/v1/eval", json=payload)
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(f"Forma 3D 建模服务暂不可用：{exc}") from exc

    if resp.status_code != 200:
        detail = ""
        try:
            detail = str(resp.json().get("error") or resp.text)
        except Exception:  # noqa: BLE001
            detail = resp.text[:300]
        raise FormaEvalError(detail.strip() or f"Forma 建模失败（HTTP {resp.status_code}）")

    meta = {
        "exec_ms": float(resp.headers.get("X-Forma-Exec-Ms") or 0.0),
        "watertight": (resp.headers.get("X-Forma-Watertight") or "").lower() == "true",
        "non_manifold": int(resp.headers.get("X-Forma-NonManifold") or 0),
        "verts": int(resp.headers.get("X-Forma-Verts") or 0),
        "faces": int(resp.headers.get("X-Forma-Faces") or 0),
    }
    return resp.content, meta


# 内置安全兜底参数化脚本（极端情况下 LLM 连续 3 次报错时确保仍能出精美模型）
_FALLBACK_GEAR_CODE = """
base_plate = cyl(1.35, 0.22, segs=48, z0=0)
  | bevel(top_rim, 0.04, segs=3)
  | mat("obsidian_base", color=(0.12, 0.16, 0.24), metallic=0.82, roughness=0.22)

drive_gear = gear(18, module=0.11, h=0.28, bore=0.24, z0=0.22)
  | mat("brushed_brass", color=(0.86, 0.68, 0.28), metallic=0.92, roughness=0.20)

center_hub = cyl(0.32, 0.62, segs=36, z0=0.22)
  | bevel(top_rim, 0.05, segs=3)
  | mat("titanium_core", color=(0.68, 0.76, 0.86), metallic=0.90, roughness=0.18)

crown_ring = torus(0.95, 0.06, at=(0, 0, 0.72))
  | mat("cyan_accent", color=(0.14, 0.82, 0.94), metallic=0.65, roughness=0.16)
""".strip()


async def generate_forma_model_from_prompt(
    prompt: str,
    *,
    style_hint: str = "",
    max_attempts: int = 3,
) -> dict[str, Any]:
    """自然语言 → LLM 编写 Forma-Pipe → strict 水密自愈校验 → 导出 .glb + 四视图 .png + 蓝图 .svg。"""
    health = await check_forma_health()
    if not health.get("available"):
        raise RuntimeError("Forma 3D 参数化建模服务当前不在线，请稍后重试")

    base_prompt = f"请为以下 3D 模型需求编写 Forma-Pipe 多部件参数化建模脚本：\n需求：{prompt.strip()}"
    if style_hint.strip():
        base_prompt += f"\n风格与材质偏好：{style_hint.strip()}"

    current_user_prompt = base_prompt
    last_err = ""
    code = ""
    glb_bytes = b""
    meta: dict[str, Any] = {}
    attempts = 0
    used_fallback = False

    for attempt in range(1, max_attempts + 1):
        attempts = attempt
        try:
            raw = await chat_completions(
                FORMA_PIPE_SYSTEM_PROMPT,
                current_user_prompt,
                temperature=0.35 if attempt == 1 else 0.15,
                max_tokens=2048,
            )
            code = clean_forma_code(raw)
            if not code:
                raise FormaEvalError("模型脚本为空")
            glb_bytes, meta = await eval_forma_code(code, fmt="glb", strict=True)
            break
        except FormaEvalError as exc:
            last_err = str(exc)
            logger.info("[forma] attempt %d failed, self-healing: %s", attempt, last_err[:200])
            current_user_prompt = (
                f"{base_prompt}\n\n"
                f"上一轮生成的脚本：\n{code or '# empty'}\n\n"
                f"在 Forma --strict 水密校验中报错：\n{last_err}\n"
                "请修正语法、穿透切割高度余量或重叠量，只输出修正后的完整 Forma-Pipe 纯代码。"
            )
        except LlmUnavailableError as exc:
            raise RuntimeError(f"AI 模型服务暂不可用：{exc}") from exc

    if not glb_bytes:
        # 宽松模式再试一次用户最后生成的脚本，仍失败则兜底
        try:
            if code:
                glb_bytes, meta = await eval_forma_code(code, fmt="glb", strict=False)
        except Exception:  # noqa: BLE001
            glb_bytes = b""
        if not glb_bytes:
            logger.warning("[forma] all attempts failed (%s), using fallback", last_err[:200])
            code = _FALLBACK_GEAR_CODE
            glb_bytes, meta = await eval_forma_code(code, fmt="glb", strict=True)
            used_fallback = True

    # 额外 3ms 生成四视图 PNG 预览与 SVG 工程蓝图（失败不影响主 .glb 返回）
    png_bytes = b""
    svg_bytes = b""
    try:
        png_bytes, _ = await eval_forma_code(code, fmt="png", strict=False, size=512)
    except Exception:  # noqa: BLE001
        pass
    try:
        svg_bytes, _ = await eval_forma_code(code, fmt="svg", strict=False)
    except Exception:  # noqa: BLE001
        pass

    return {
        "glb_bytes": glb_bytes,
        "png_bytes": png_bytes,
        "svg_bytes": svg_bytes,
        "code": code,
        "meta": meta,
        "attempts": attempts,
        "used_fallback": used_fallback,
    }
