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

FORMA_PIPE_SYSTEM_PROMPT = """你是顶级工业 3D 参数化建模师，精通 Forma-Pipe（Z-up 右手坐标系，水密流形内核）。
严格遵循官方 Forma-Pipe 语法规范，根据用户需求编写 12~35 行简洁、高颜值、多部件、带 PBR 材质的 3D 建模脚本。

【官方 Forma-Pipe 语法规范】
name = expr | op (支持多行 |；临时切割件用 _tmp 开头；标量参数如 r = 0.8；宏 def f(a=1)=expr；列表推导 [e for i in range(n)]；数学 +-*/ sqrt sin cos tan abs pi)
原语（通用参数 at=(x,y,z)|[...], z0=Z, rot=(rx,ry,rz)）：
- box(sx, sy, sz) | cyl(r, h, segs=32, axis=z) | cone(r0, r1, h) | sphere(r) | torus(R, r) | pipe(ro, ri, h)
- revolve([(r,z), ...], segs=32) | extrude2d([(x,y), ...], z0, z1, holes=) | loft([(z, [(x,y), ...]), ...])
- gear(teeth, module=1.0, h=1.0, bore=0) | arc_tube(center=(x,y,z), rx=, rz=, start=-90, end=90, r=) | thread(r0, r1, pitch, turns) | text3d("TEXT", height=, depth=)
管道操作（只能通过 | 串联在几何体后）：
- add(b, at=) | cut(b, at=) | intersect(b) | mirror(x|y|z) | array(n, step=(dx,dy,dz)) | radial(n, r=, axis=z)
- bevel(vertical|top_rim|bottom_rim|outer_rim|sharp|all, w, segs=2) | shell(t, open_top=true) | subsurf(levels=1, crease=false)
- move(x, y, z) | rot(rx, ry, rz) | scale(sx, sy, sz) | on(base) | align_z0(z)
- mat("材质名", color=(r, g, b), metallic=0.0..1.0, roughness=0.05..0.95)

【严格禁止（违反会解析报错）】
1. 严禁把 mat(...) 单独赋值给变量（❌ `m = mat(...)`）——mat 只能写在几何体 `|` 管道上！
2. 严禁写 Python 控制流或比较符（❌ `if`/`for` 语句、`<`、`>`、`==`、`def` 多行块、`import`），循环批量坐标请用 `at=[(x,y,z), ...]` 或 `[... for i in range(n)]` 或 `array(n, step=(dx,dy,dz))`。
3. 严禁写注释行或 markdown 代码块，只输出纯 Forma-Pipe 代码。
4. 用 cut() 挖孔时切割体必须比实体更高；用 add() 拼接时重叠 0.02 避免共面；拆成 3~5 个不同命名与不同材质的独立部件，方便爆炸拆解。

【正确示例】
base = box(2.2, 2.2, 0.24, z0=0)
  | bevel(vertical, 0.12, segs=3)
  | cut(cyl(0.08, 0.8), at=[(-0.85,-0.85,0.12), (0.85,-0.85,0.12), (-0.85,0.85,0.12), (0.85,0.85,0.12)])
  | mat("dark_steel", color=(0.16, 0.20, 0.28), metallic=0.88, roughness=0.25)

fins = box(0.08, 1.65, 0.72, z0=0.22)
  | array(7, step=(0.24, 0, 0))
  | move(-0.72, 0, 0)
  | mat("brushed_alu", color=(0.74, 0.78, 0.84), metallic=0.92, roughness=0.22)

chip_core = box(0.75, 0.75, 0.18, z0=0.92)
  | bevel(top_rim, 0.04, segs=2)
  | mat("gold_core", color=(0.95, 0.76, 0.22), metallic=0.95, roughness=0.16)"""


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
    """清理 LLM 输出中可能夹带的思考标签、markdown 围栏与注释行。"""
    text = re.sub(r"<think>[\s\S]*?</think>", "", raw or "", flags=re.I).strip()
    m = re.search(r"```(?:forma|rust|python|pipe)?\s*\n([\s\S]*?)```", text, flags=re.I)
    if m:
        text = m.group(1).strip()
    lines = [
        ln
        for ln in text.splitlines()
        if not ln.strip().startswith("```") and not ln.strip().startswith("#") and not ln.strip().startswith("//")
    ]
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
