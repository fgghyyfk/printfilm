"""Three.js 3D 科普动画底座与 Blender GPU 精渲工具类（yc threejs ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, load_text_arg, tool_action

_DONE_RENDER_STATES = {"succeeded", "failed", "cancelled", "done"}


class ThreeJSTool(BaseTool):
    """Three.js 3D 科普动画工坊、小学数学 3D 课程馆、AI 剧本规划与 WebGL/Blender GPU 渲染。"""

    name = "threejs"
    title = "Three.js 3D 动画工坊"
    description = "3D 科普底座目录、AI 分镜规划、WebGL/Blender GPU 渲染导出、小学数学 3D 课程馆与 GLB 模型库"
    scope = "threejs"

    @tool_action("catalog", "获取可用 3D 底座、主题配色、吉祥物模式与渲染引擎状态", examples=["yc threejs catalog"], requires_auth=False)
    def catalog(self) -> Any:
        return self.client.get("/api/threejs/catalog", auth=False)

    @tool_action(
        "preset",
        "获取单个 Three.js 科普示例预设剧本 JSON",
        args=[ArgSpec("preset_id", "预设 ID（可通过 catalog 查看）", required=True)],
        examples=["yc threejs preset --preset-id pk_demo"],
        requires_auth=False,
    )
    def get_preset(self, preset_id: str) -> Any:
        return self.client.get(f"/api/threejs/presets/{preset_id}", auth=False)

    @tool_action("math-courses", "获取小学 1~6 年级数学 3D 动画课程案例馆目录", examples=["yc threejs math-courses"], requires_auth=False)
    def math_curriculum(self) -> Any:
        return self.client.get("/api/threejs/math-curriculum", auth=False)

    @tool_action(
        "math-course-get",
        "获取单集小学数学 3D 动画课程详情与剧本",
        args=[ArgSpec("course_id", "课程 ID", required=True)],
        examples=["yc threejs math-course-get --course-id g3_fraction"],
        requires_auth=False,
    )
    def math_course_detail(self, course_id: str) -> Any:
        return self.client.get(f"/api/threejs/math-curriculum/{course_id}", auth=False)

    @tool_action(
        "plan",
        "AI 根据科普主题或口播文案规划标准 Three.js 3D 分镜剧本 JSON",
        args=[
            ArgSpec("topic", "科普选题或完整旁白（支持 @文件路径）", required=True),
            ArgSpec("source_mode", "输入模式：idea 选题 / copy 已有文案", default="idea", choices=("idea", "copy")),
            ArgSpec("style_tone", "表达风格，如 tech_hardcore / warm_teacher", default="tech_hardcore"),
            ArgSpec("scene_count", "期望分镜幕数（1~8）", type="integer", default=4),
            ArgSpec("base_ids", "按幕顺序指定底座 ID（可逗号分隔，留空自动推荐）", type="array"),
            ArgSpec("theme", "视觉主题，如 cyber_lab / daylight_studio", default="cyber_lab"),
            ArgSpec("aspect", "画幅比例：9:16 / 16:9", default="9:16", choices=("9:16", "16:9")),
            ArgSpec("mascot_mode", "吉祥物模式：none / 2d_sprite / procedural", default="none", choices=("none", "2d_sprite", "procedural")),
        ],
        examples=["yc threejs plan --topic '为什么锂电池冬天掉电特别快' --scene-count 4 --aspect 9:16"],
    )
    def plan_spec(
        self,
        topic: str,
        source_mode: str = "idea",
        style_tone: str = "tech_hardcore",
        scene_count: int = 4,
        base_ids: list[str] | None = None,
        theme: str = "cyber_lab",
        aspect: str = "9:16",
        mascot_mode: str = "none",
    ) -> Any:
        return self.client.post(
            "/api/threejs/plan",
            json_body={
                "topic": load_text_arg(topic),
                "source_mode": source_mode,
                "style_tone": style_tone,
                "scene_count": scene_count,
                "base_ids": base_ids or [],
                "theme": theme,
                "aspect": aspect,
                "mascot_mode": mascot_mode,
            },
        )

    @tool_action(
        "quote",
        "估算 Three.js / Blender GPU 渲染导出点数报价",
        args=[
            ArgSpec("spec", "Three.js 剧本 JSON 字符串或 @文件路径", type="object", required=True),
            ArgSpec("aspect", "画幅：9:16 / 16:9", default="9:16", choices=("9:16", "16:9")),
            ArgSpec("fps", "帧率（24~60）", type="integer", default=30),
            ArgSpec("render_engine", "渲染引擎：threejs / blender", default="threejs", choices=("threejs", "blender")),
            ArgSpec("voice_id", "配音音色 ID", default=""),
        ],
        examples=["yc threejs quote --spec @./spec.json --render-engine threejs"],
        requires_auth=False,
    )
    def quote_render(
        self,
        spec: dict[str, Any],
        aspect: str = "9:16",
        fps: int = 30,
        render_engine: str = "threejs",
        voice_id: str = "",
    ) -> Any:
        return self.client.post(
            "/api/threejs/quote",
            json_body={
                "spec": spec,
                "aspect": aspect,
                "fps": fps,
                "render_engine": render_engine,
                "voice_id": voice_id,
            },
        )

    @tool_action(
        "render",
        "提交 Three.js / Blender GPU 3D 视频渲染任务，支持 --wait 自动等待与 --out 下载成片",
        args=[
            ArgSpec("spec", "Three.js 剧本 JSON 字符串或 @文件路径", type="object", required=True),
            ArgSpec("aspect", "画幅：9:16 / 16:9", default="9:16", choices=("9:16", "16:9")),
            ArgSpec("fps", "帧率（24~60）", type="integer", default=30),
            ArgSpec("render_engine", "渲染引擎：threejs / blender", default="threejs", choices=("threejs", "blender")),
            ArgSpec("voice_id", "配音音色 ID", default=""),
            ArgSpec("tts_provider", "配音策略：auto / edge_tts / local_indextts / none", default="auto", choices=("auto", "edge_tts", "local_indextts", "none")),
            ArgSpec("bgm_mode", "背景音乐策略：auto / math_bgm / acestep / none", default="auto", choices=("auto", "math_bgm", "acestep", "none")),
            ArgSpec("wait", "等待渲染完成", type="boolean", default=False),
            ArgSpec("out", "渲染完成后自动下载 MP4 到该路径", is_file=True),
        ],
        examples=["yc threejs render --spec @./spec.json --render-engine threejs --wait --out ./3d_demo.mp4"],
    )
    def submit_render(
        self,
        spec: dict[str, Any],
        aspect: str = "9:16",
        fps: int = 30,
        render_engine: str = "threejs",
        voice_id: str = "",
        tts_provider: str = "auto",
        bgm_mode: str = "auto",
        wait: bool = False,
        out: str | None = None,
    ) -> Any:
        res = self.client.post(
            "/api/threejs/render",
            json_body={
                "spec": spec,
                "aspect": aspect,
                "fps": fps,
                "render_engine": render_engine,
                "voice_id": voice_id,
                "tts_provider": tts_provider,
                "bgm_mode": bgm_mode,
            },
        )
        task_id = res.get("task_id") if isinstance(res, dict) else None
        if wait and task_id:
            res = self.client.poll_until(
                lambda: self.get_task(int(task_id)),
                lambda t: isinstance(t, dict) and str(t.get("status") or "").lower() in _DONE_RENDER_STATES,
                interval=4.0,
                timeout=900.0,
            )
        if out and isinstance(res, dict) and res.get("video_url"):
            dl = self.client.download(str(res["video_url"]), out, auth=False)
            res = {**res, "downloaded": dl}
        return res

    @tool_action(
        "task",
        "查询 Three.js 渲染任务状态",
        args=[ArgSpec("task_id", "渲染任务 ID", type="integer", required=True)],
        examples=["yc threejs task --task-id 305"],
    )
    def get_task(self, task_id: int) -> Any:
        return self.client.get(f"/api/threejs/tasks/{task_id}")

    @tool_action("history", "查看我的 Three.js 渲染历史记录", examples=["yc threejs history"])
    def history(self) -> Any:
        return self.client.get("/api/threejs/history")

    @tool_action("models", "获取官方及个人 Blender 精模 .glb 模型库", examples=["yc threejs models"], requires_auth=False)
    def list_models(self) -> Any:
        return self.client.get("/api/threejs/models", auth=False)

    @tool_action(
        "models-upload",
        "上传 .glb 3D 模型或上传 Blender .blend 源文件在线转换为 .glb",
        args=[ArgSpec("file", "本地 .glb 或 .blend 文件路径", required=True, is_file=True)],
        examples=["yc threejs models-upload --file ./engine.glb"],
    )
    def upload_model(self, file: str) -> Any:
        return self.client.post("/api/threejs/models/upload", files=[("file", file)])
