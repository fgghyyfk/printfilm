"""小学数学 1~6 年级 3D 动画解法 36 集课程库（每集 3~5 分钟、6~7 幕、跨 2~3 套数学底座串讲）。

- builder.py：年级/领域元数据与 scene() / build_course() 构造器
- configs.py：6 套数学底座 config 构造与校验助手
- grade1.py ~ grade6.py：各年级 6 集课程数据
- registry.py：汇总、筛选搜索与单集详情
- audio.py：edge-tts 老师配音按幕合成、句级对齐、BGM 混音与磁盘缓存
"""

from app.services.threejs_studio.math_curriculum.audio import (
    ensure_scene_audio,
    get_course_audio_manifest,
    to_spoken_math,
)
from app.services.threejs_studio.math_curriculum.builder import MATH_DOMAINS, MATH_GRADES
from app.services.threejs_studio.math_curriculum.registry import (
    MATH_COURSES,
    get_math_course,
    get_math_curriculum,
)

__all__ = [
    "MATH_COURSES", "MATH_DOMAINS", "MATH_GRADES", "ensure_scene_audio", "get_course_audio_manifest",
    "get_math_course", "get_math_curriculum", "to_spoken_math",
]
