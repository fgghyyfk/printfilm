"""映创 Three.js 科普底座服务包（目录、AI 分镜规划、音频同步、离线渲染）。"""

from app.services.threejs_studio.catalog import (
    THREEJS_BASES,
    THREEJS_MASCOT_MODES,
    THREEJS_STYLE_GROUPS,
    THREEJS_THEMES,
    get_threejs_catalog,
    get_preset_spec,
)
from app.services.threejs_studio.planner import (
    normalize_threejs_spec,
    plan_threejs_spec,
    recommend_base_sequence,
)
from app.services.threejs_studio.renderer import render_threejs_task

__all__ = [
    "THREEJS_BASES",
    "THREEJS_MASCOT_MODES",
    "THREEJS_STYLE_GROUPS",
    "THREEJS_THEMES",
    "get_threejs_catalog",
    "get_preset_spec",
    "normalize_threejs_spec",
    "plan_threejs_spec",
    "recommend_base_sequence",
    "render_threejs_task",
]
