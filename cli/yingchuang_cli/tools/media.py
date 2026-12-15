"""独立媒体生成工具类：文生图、图生图、商品图、文生视频、参考视频、AI 配音与模特库（yc media ...）。"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from ..base import ArgSpec, BaseTool, tool_action

_TERMINAL_STATES = {"succeeded", "failed", "cancelled", "done", "error"}


class MediaTool(BaseTool):
    """独立图片、视频、音频生成工具与参考资产/模特库管理。"""

    name = "media"
    title = "独立媒体生成"
    description = "文生图、图生图、商品图、文生视频、参考视频、AI 配音、模特库与生成历史"
    scope = "media"

    @tool_action("config", "查看当前图片/视频/音频独立生成默认模型配置", examples=["yc media config"])
    def config(self) -> Any:
        return self.client.get("/api/tools/config")

    @tool_action(
        "run",
        "提交独立媒体生成任务（支持 t2i/i2i/i2p/ecom/t2v/v2v/audio），可 --wait 自动等待完成并 --out 下载结果",
        args=[
            ArgSpec(
                "tool_id",
                "工具标识：t2i 文生图 / i2i 图生图 / i2p 商品图 / ecom 电商图 / t2v 文生视频 / v2v 参考视频 / audio 配音",
                required=True,
                choices=("t2i", "i2i", "i2p", "ecom", "t2v", "v2v", "audio"),
            ),
            ArgSpec("prompt", "提示词或配音朗读文本", default=""),
            ArgSpec("negative", "反向提示词", default=""),
            ArgSpec("ratio", "输出画面比例，如 16:9 / 9:16 / 1:1 / 3:4", default=""),
            ArgSpec("resolution", "输出分辨率，如 2k / 4k / 480p / 720p / 1080p", default=""),
            ArgSpec("model_id", "指定模型 ID（留空使用平台默认）", default=""),
            ArgSpec("strength", "图生图参考相似度：低 / 中 / 高", default=""),
            ArgSpec("mode", "商品图模式，如 白底图 / 详情长图 / 场景图", default=""),
            ArgSpec("pack", "电商图片组合方式", default=""),
            ArgSpec("duration", "视频时长，如 5s / 10s", default=""),
            ArgSpec("motion", "视频运动幅度：弱 / 中 / 强", default=""),
            ArgSpec("voice", "配音音色 ID，如 narrator_calm / warm_storyteller / teacher_clear", default="narrator_calm"),
            ArgSpec("video_mode", "视频模式：text_to_video / first_last_frame / omni_reference", default=""),
            ArgSpec("references", "参考素材 JSON 数组字符串（默认 []）", default="[]"),
            ArgSpec("model_asset_id", "固定模特资产 ID", type="integer"),
            ArgSpec("color_ref", "图生图色板参考图序号（0 起）", type="integer"),
            ArgSpec("files", "本地参考图片/视频/音频路径（可重复传入）", type="array", is_file=True),
            ArgSpec("wait", "提交后自动轮询直到生成完成", type="boolean", default=False),
            ArgSpec("poll_interval", "轮询间隔秒数（配合 --wait）", type="number", default=3.0),
            ArgSpec("poll_timeout", "最大等待秒数（配合 --wait）", type="number", default=600.0),
            ArgSpec("out", "任务完成后自动下载首张/主结果到该本地路径", is_file=True),
        ],
        examples=[
            "yc media run --tool-id t2i --prompt '赛博朋克霓虹雨夜猫' --ratio 16:9 --wait --out ./cat.png",
            "yc media run --tool-id audio --prompt '欢迎来到映创智能创作平台' --voice narrator_calm --wait --out ./voice.mp3",
        ],
    )
    def run(
        self,
        tool_id: str,
        prompt: str = "",
        negative: str = "",
        ratio: str = "",
        resolution: str = "",
        model_id: str = "",
        strength: str = "",
        mode: str = "",
        pack: str = "",
        duration: str = "",
        motion: str = "",
        voice: str = "narrator_calm",
        video_mode: str = "",
        references: str = "[]",
        model_asset_id: int | None = None,
        color_ref: int | None = None,
        files: list[str] | None = None,
        wait: bool = False,
        poll_interval: float = 3.0,
        poll_timeout: float = 600.0,
        out: str | None = None,
    ) -> Any:
        fields: dict[str, Any] = {
            "tool_id": tool_id,
            "prompt": prompt,
            "negative": negative,
            "ratio": ratio,
            "resolution": resolution,
            "model_id": model_id,
            "strength": strength,
            "mode": mode,
            "pack": pack,
            "duration": duration,
            "motion": motion,
            "voice": voice,
            "video_mode": video_mode,
            "references": references or "[]",
        }
        if model_asset_id is not None:
            fields["model_asset_id"] = model_asset_id
        if color_ref is not None:
            fields["color_ref"] = color_ref
        upload_files = [("files", p) for p in (files or [])]
        result = self.client.post("/api/tools/run", form_fields=fields, files=upload_files or None)

        if wait and isinstance(result, dict):
            task_id = result.get("task_id")
            status = str(result.get("status") or "").lower()
            if task_id and status not in _TERMINAL_STATES:
                result = self.wait_task(str(task_id), interval=poll_interval, timeout=poll_timeout)

        if out and isinstance(result, dict):
            url = result.get("result_url") or result.get("url")
            if not url and isinstance(result.get("result_urls"), list) and result["result_urls"]:
                url = result["result_urls"][0]
            if url:
                dl = self.client.download(str(url), out, auth=False)
                result = {**result, "downloaded": dl}
        return result

    @tool_action(
        "generate-image",
        "快捷文生图/图生图命令（封装 media run，自动识别 t2i / i2i）",
        args=[
            ArgSpec("prompt", "画面描述提示词", required=True),
            ArgSpec("ratio", "画面比例，如 16:9 / 9:16 / 1:1 / 3:4", default="1:1"),
            ArgSpec("resolution", "分辨率，如 2k / 4k", default="2k"),
            ArgSpec("negative", "反向提示词", default=""),
            ArgSpec("model_id", "指定生图模型 ID", default=""),
            ArgSpec("ref_images", "参考图片本地路径（传入即走图生图 i2i，可多次传入）", type="array", is_file=True),
            ArgSpec("strength", "图生图相似度：低 / 中 / 高", default=""),
            ArgSpec("wait", "等待出图完成", type="boolean", default=True),
            ArgSpec("out", "下载保存路径，例如 ./out.png", is_file=True),
        ],
        examples=["yc media generate-image --prompt '极简陶瓷咖啡杯，棚拍柔光' --ratio 3:4 --out ./cup.png"],
    )
    def generate_image(
        self,
        prompt: str,
        ratio: str = "1:1",
        resolution: str = "2k",
        negative: str = "",
        model_id: str = "",
        ref_images: list[str] | None = None,
        strength: str = "",
        wait: bool = True,
        out: str | None = None,
    ) -> Any:
        tool_id = "i2i" if ref_images else "t2i"
        return self.run(
            tool_id=tool_id,
            prompt=prompt,
            ratio=ratio,
            resolution=resolution,
            negative=negative,
            model_id=model_id,
            strength=strength,
            files=ref_images,
            wait=wait,
            out=out,
        )

    @tool_action(
        "generate-video",
        "快捷文生视频/图生视频命令（封装 media run）",
        args=[
            ArgSpec("prompt", "视频画面与运镜提示词", required=True),
            ArgSpec("duration", "视频时长，如 5s / 10s", default="5s"),
            ArgSpec("ratio", "画面比例，如 16:9 / 9:16", default="16:9"),
            ArgSpec("resolution", "分辨率，如 480p / 720p / 1080p", default="720p"),
            ArgSpec("model_id", "指定视频模型 ID", default=""),
            ArgSpec("first_frame", "首帧参考图路径（可选）", is_file=True),
            ArgSpec("last_frame", "尾帧参考图路径（可选，需配合首帧）", is_file=True),
            ArgSpec("wait", "等待视频生成完成", type="boolean", default=False),
            ArgSpec("out", "下载保存路径，例如 ./clip.mp4", is_file=True),
        ],
        examples=["yc media generate-video --prompt '航拍雪山日出延时摄影' --duration 5s --wait --out ./snow.mp4"],
    )
    def generate_video(
        self,
        prompt: str,
        duration: str = "5s",
        ratio: str = "16:9",
        resolution: str = "720p",
        model_id: str = "",
        first_frame: str | None = None,
        last_frame: str | None = None,
        wait: bool = False,
        out: str | None = None,
    ) -> Any:
        files: list[str] = []
        refs: list[dict[str, Any]] = []
        video_mode = "text_to_video"
        if first_frame:
            refs.append({"role": "first_frame", "file_index": len(files)})
            files.append(first_frame)
            video_mode = "first_last_frame"
        if last_frame:
            refs.append({"role": "last_frame", "file_index": len(files)})
            files.append(last_frame)
            video_mode = "first_last_frame"
        return self.run(
            tool_id="v2v" if files else "t2v",
            prompt=prompt,
            duration=duration,
            ratio=ratio,
            resolution=resolution,
            model_id=model_id,
            video_mode=video_mode,
            references=json.dumps(refs, ensure_ascii=False),
            files=files or None,
            wait=wait,
            out=out,
        )

    @tool_action(
        "generate-audio",
        "快捷 AI 配音 / TTS 语音合成命令",
        args=[
            ArgSpec("text", "要朗读的正文内容", required=True),
            ArgSpec("voice", "音色 ID，默认 narrator_calm", default="narrator_calm"),
            ArgSpec("wait", "等待合成完成", type="boolean", default=True),
            ArgSpec("out", "下载保存路径，例如 ./speech.mp3", is_file=True),
        ],
        examples=["yc media generate-audio --text '你好，欢迎使用映创 CLI' --out ./hello.mp3"],
    )
    def generate_audio(
        self,
        text: str,
        voice: str = "narrator_calm",
        wait: bool = True,
        out: str | None = None,
    ) -> Any:
        return self.run(tool_id="audio", prompt=text, voice=voice, wait=wait, out=out)

    @tool_action(
        "task",
        "查询独立媒体生成异步任务状态",
        args=[ArgSpec("task_id", "任务 ID", required=True)],
        examples=["yc media task --task-id 1024"],
    )
    def get_task(self, task_id: str) -> Any:
        return self.client.get(f"/api/tools/tasks/{task_id}")

    @tool_action(
        "wait",
        "轮询等待独立媒体生成任务直至完成",
        args=[
            ArgSpec("task_id", "任务 ID", required=True),
            ArgSpec("interval", "轮询间隔秒数", type="number", default=3.0),
            ArgSpec("timeout", "超时秒数", type="number", default=600.0),
        ],
        examples=["yc media wait --task-id 1024"],
    )
    def wait_task(self, task_id: str, interval: float = 3.0, timeout: float = 600.0) -> Any:
        return self.client.poll_until(
            lambda: self.get_task(task_id),
            lambda res: isinstance(res, dict) and str(res.get("status") or "").lower() in _TERMINAL_STATES,
            interval=interval,
            timeout=timeout,
        )

    @tool_action(
        "runs",
        "分页查询独立媒体生成历史记录",
        args=[
            ArgSpec("page", "页码（从 1 开始）", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
            ArgSpec("tool_id", "按工具类型筛选（t2i/i2i/t2v/v2v/audio）"),
        ],
        examples=["yc media runs --page 1 --page-size 10"],
    )
    def list_runs(self, page: int = 1, page_size: int = 20, tool_id: str | None = None) -> Any:
        return self.client.get("/api/tools/runs", params={"page": page, "page_size": page_size, "tool_id": tool_id})

    @tool_action(
        "run-detail",
        "获取单条独立生成记录详情",
        args=[ArgSpec("run_id", "生成记录 ID", type="integer", required=True)],
        examples=["yc media run-detail --run-id 88"],
    )
    def get_run(self, run_id: int) -> Any:
        return self.client.get(f"/api/tools/runs/{run_id}")

    @tool_action(
        "estimate",
        "估算独立视频生成费用（不扣费、不提交任务）",
        args=[
            ArgSpec("tool_id", "工具标识：t2v / v2v", default="t2v", choices=("t2v", "v2v")),
            ArgSpec("prompt", "提示词", default=""),
            ArgSpec("duration", "视频时长，如 5s", default="5s"),
            ArgSpec("resolution", "分辨率，如 720p", default="720p"),
            ArgSpec("ratio", "比例，如 16:9", default="16:9"),
            ArgSpec("model_id", "模型 ID", default=""),
            ArgSpec("video_mode", "视频模式", default="text_to_video"),
        ],
        examples=["yc media estimate --duration 5s --resolution 720p"],
    )
    def estimate(
        self,
        tool_id: str = "t2v",
        prompt: str = "",
        duration: str = "5s",
        resolution: str = "720p",
        ratio: str = "16:9",
        model_id: str = "",
        video_mode: str = "text_to_video",
    ) -> Any:
        return self.client.post(
            "/api/tools/estimate",
            json_body={
                "tool_id": tool_id,
                "prompt": prompt,
                "duration": duration,
                "resolution": resolution,
                "ratio": ratio,
                "model_id": model_id,
                "video_mode": video_mode,
                "references": "[]",
            },
        )

    @tool_action(
        "reference-assets",
        "分页查询个人可用参考资产（图片/视频/音频）",
        args=[
            ArgSpec("kind", "筛选媒体类型", choices=("image", "video", "audio")),
            ArgSpec("q", "名称关键词", default=""),
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=24),
        ],
        examples=["yc media reference-assets --kind image --q 主角"],
    )
    def reference_assets(
        self,
        kind: str | None = None,
        q: str = "",
        page: int = 1,
        page_size: int = 24,
    ) -> Any:
        return self.client.get(
            "/api/tools/reference-assets",
            params={"kind": kind, "q": q, "page": page, "page_size": page_size},
        )

    @tool_action("models-list", "查看个人模特库列表", examples=["yc media models-list"])
    def list_models(self) -> Any:
        return self.client.get("/api/tools/models")

    @tool_action(
        "models-generate",
        "一句话 AI 生成原创模特定妆照并加入模特库",
        args=[
            ArgSpec("description", "模特外貌/年龄/发型/气质描述", required=True),
            ArgSpec("name", "模特名称", default=""),
            ArgSpec("make_default", "生成后设为默认模特", type="boolean", default=False),
        ],
        examples=["yc media models-generate --description '25岁东亚女性，自然黑长发，温暖干净笑容' --name 小安"],
    )
    def generate_model(self, description: str, name: str = "", make_default: bool = False) -> Any:
        return self.client.post(
            "/api/tools/models/generate",
            json_body={"description": description, "name": name, "make_default": make_default},
        )

    @tool_action(
        "models-upload",
        "上传本地照片加入个人模特库",
        args=[
            ArgSpec("file", "模特照片路径（JPG/PNG/WebP）", required=True, is_file=True),
            ArgSpec("name", "模特名称", default=""),
            ArgSpec("make_default", "上传后设为默认模特", type="boolean", default=False),
        ],
        examples=["yc media models-upload --file ./model.jpg --name 主推女模 --make-default"],
    )
    def upload_model(self, file: str, name: str = "", make_default: bool = False) -> Any:
        return self.client.post(
            "/api/tools/models/upload",
            form_fields={"name": name, "make_default": make_default},
            files=[("file", file)],
        )

    @tool_action(
        "models-update",
        "将资产加入/移出模特库或设为默认模特",
        args=[
            ArgSpec("asset_id", "资产 ID", type="integer", required=True),
            ArgSpec("is_model", "是否保留在模特库中", type="boolean", default=True),
            ArgSpec("is_default", "设为默认模特", type="boolean", default=False),
        ],
        examples=["yc media models-update --asset-id 42 --is-default"],
    )
    def update_model(self, asset_id: int, is_model: bool = True, is_default: bool = False) -> Any:
        return self.client.put(
            f"/api/tools/models/{asset_id}",
            json_body={"is_model": is_model, "is_default": is_default},
        )
