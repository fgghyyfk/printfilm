"""AI 短视频（科普/图文/数字人口播）全流程流水线工具类（yc short-video ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, load_json_arg, load_text_arg, tool_action

_IDLE_PROJECT_STATES = {
    "DRAFT",
    "SCRIPT_READY",
    "IMAGE_READY",
    "VIDEO_READY",
    "DONE",
    "FAILED",
    "CANCELLED",
    "REJECTED",
}


class ShortVideoTool(BaseTool):
    """AI 短视频、科普分步流水线、分镜编辑重绘与数字人口播工具类。"""

    name = "short-video"
    title = "AI 短视频与数字人口播"
    description = "模板、音色、扩写、项目全流程（拆镜→生图→生视频→配音→合成）及数字人口播"
    scope = "short_video"

    @tool_action("templates", "获取可用短视频创作模板列表", examples=["yc short-video templates"], requires_auth=False)
    def list_templates(self) -> Any:
        return self.client.get("/api/templates", auth=False)

    @tool_action(
        "template-get",
        "获取指定创作模板详情",
        args=[ArgSpec("template_id", "模板 ID", required=True)],
        examples=["yc short-video template-get --template-id 3d_anime"],
        requires_auth=False,
    )
    def get_template(self, template_id: str) -> Any:
        return self.client.get(f"/api/templates/{template_id}", auth=False)

    @tool_action("voices", "获取可选配音音色目录", examples=["yc short-video voices"], requires_auth=False)
    def list_voices(self) -> Any:
        return self.client.get("/api/voices", auth=False)

    @tool_action(
        "voice-preview",
        "试听指定配音音色并返回试听音频地址",
        args=[
            ArgSpec("voice_id", "音色 ID", required=True),
            ArgSpec("scene", "使用场景：kepu / daihuo / drama", default="kepu", choices=("kepu", "daihuo", "drama")),
        ],
        examples=["yc short-video voice-preview --voice-id narrator_calm"],
    )
    def preview_voice(self, voice_id: str, scene: str = "kepu") -> Any:
        return self.client.post("/api/voices/preview", json_body={"voice_id": voice_id, "scene": scene})

    @tool_action("media-models", "获取可选图像和视频模型与价格目录", examples=["yc short-video media-models"], requires_auth=False)
    def list_media_models(self) -> Any:
        return self.client.get("/api/media-models", auth=False)

    @tool_action(
        "expand",
        "AI 扩写短视频选题或润色口播文案",
        args=[
            ArgSpec("topic", "主题或草稿文案（支持 @文件路径）", required=True),
            ArgSpec("mode", "模式：theme 选题扩写 / script 口播稿扩展", default="theme", choices=("theme", "script")),
        ],
        examples=["yc short-video expand --topic '为什么深海鱼不会把自己压扁' --mode theme"],
    )
    def expand(self, topic: str, mode: str = "theme") -> Any:
        return self.client.post("/api/content/expand", json_body={"topic": load_text_arg(topic), "mode": mode})

    @tool_action(
        "create",
        "创建短视频/数字人口播项目",
        args=[
            ArgSpec("template_id", "模板 ID（可通过 yc short-video templates 查询）", required=True),
            ArgSpec("source_text", "选题想法或完整口播文案（支持 @文件路径）", required=True),
            ArgSpec("title", "作品标题", default="未命名作品"),
            ArgSpec("source_type", "输入类型：theme 选题 / script 口播稿", default="theme", choices=("theme", "script")),
            ArgSpec("pipeline_mode", "流水线模式：full / image_text / avatar / threejs_base", default="full", choices=("full", "image_text", "avatar", "threejs_base")),
            ArgSpec("target_duration_sec", "目标时长（15~180 秒）", type="integer", default=60),
            ArgSpec("resolution_mode", "清晰度档位：preview / hd", default="preview", choices=("preview", "hd")),
            ArgSpec("output_ratio", "画幅比例，如 9:16 / 16:9", default=""),
            ArgSpec("voice_id", "配音音色 ID", default=""),
            ArgSpec("image_model", "指定生图模型", default=""),
            ArgSpec("video_model", "指定视频模型", default=""),
            ArgSpec("extra_json", "附加项目字段 JSON 字符串或 @文件", type="object"),
        ],
        examples=[
            "yc short-video create --template-id 3d_anime --title '黑洞是怎么形成的' --source-text '用60秒通俗讲清黑洞形成过程' --pipeline-mode full",
        ],
    )
    def create_project(
        self,
        template_id: str,
        source_text: str,
        title: str = "未命名作品",
        source_type: str = "theme",
        pipeline_mode: str = "full",
        target_duration_sec: int = 60,
        resolution_mode: str = "preview",
        output_ratio: str = "",
        voice_id: str = "",
        image_model: str = "",
        video_model: str = "",
        extra_json: dict[str, Any] | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "template_id": template_id,
            "title": title,
            "source_type": source_type,
            "source_text": load_text_arg(source_text),
            "pipeline_mode": pipeline_mode,
            "target_duration_sec": target_duration_sec,
            "resolution_mode": resolution_mode,
        }
        if output_ratio:
            body["output_ratio"] = output_ratio
        if voice_id:
            body["voice_id"] = voice_id
        if image_model:
            body["image_model"] = image_model
        if video_model:
            body["video_model"] = video_model
        if isinstance(extra_json, dict):
            body.update(extra_json)
        return self.client.post("/api/projects", json_body=body)

    @tool_action(
        "list",
        "分页查询我的短视频项目列表",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
            ArgSpec("q", "标题搜索关键词", default=""),
            ArgSpec("status", "状态筛选", default=""),
        ],
        examples=["yc short-video list --page 1 --page-size 10"],
    )
    def list_projects(self, page: int = 1, page_size: int = 20, q: str = "", status: str = "") -> Any:
        return self.client.get("/api/projects", params={"page": page, "page_size": page_size, "q": q, "status": status})

    @tool_action(
        "get",
        "获取短视频项目详情及全部分镜状态",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc short-video get --project-id 15"],
    )
    def get_project(self, project_id: int) -> Any:
        return self.client.get(f"/api/projects/{project_id}")

    @tool_action(
        "update",
        "修改短视频项目配置或文案",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("title", "新标题"),
            ArgSpec("source_text", "新文案（支持 @文件路径）"),
            ArgSpec("voice_id", "配音音色 ID"),
            ArgSpec("patch_json", "更多更新字段 JSON 或 @文件", type="object"),
        ],
        examples=["yc short-video update --project-id 15 --title '黑洞科普终版'"],
    )
    def update_project(
        self,
        project_id: int,
        title: str | None = None,
        source_text: str | None = None,
        voice_id: str | None = None,
        patch_json: dict[str, Any] | None = None,
    ) -> Any:
        body: dict[str, Any] = dict(patch_json or {})
        if title is not None:
            body["title"] = title
        if source_text is not None:
            body["source_text"] = load_text_arg(source_text)
        if voice_id is not None:
            body["voice_id"] = voice_id
        return self.client.patch(f"/api/projects/{project_id}", json_body=body)

    @tool_action(
        "delete",
        "删除指定短视频项目及关联素材",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc short-video delete --project-id 15"],
    )
    def delete_project(self, project_id: int) -> Any:
        return self.client.delete(f"/api/projects/{project_id}")

    @tool_action(
        "generate",
        "推进短视频下一阶段生成（拆镜→生图→生视频/配音），支持 --wait 自动等待本阶段结束",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("restart", "重新生成分镜脚本", type="boolean", default=False),
            ArgSpec("wait", "等待当前阶段生成完成", type="boolean", default=False),
            ArgSpec("poll_interval", "轮询间隔秒数", type="number", default=4.0),
            ArgSpec("poll_timeout", "最大等待秒数", type="number", default=900.0),
        ],
        examples=["yc short-video generate --project-id 15 --wait"],
    )
    def generate_project(
        self,
        project_id: int,
        restart: bool = False,
        wait: bool = False,
        poll_interval: float = 4.0,
        poll_timeout: float = 900.0,
    ) -> Any:
        res = self.client.post(f"/api/projects/{project_id}/generate", params={"restart": restart})
        if not wait:
            return res
        return self.client.poll_until(
            lambda: self.get_project(project_id),
            lambda p: isinstance(p, dict) and str(p.get("status") or "").upper() in _IDLE_PROJECT_STATES,
            interval=poll_interval,
            timeout=poll_timeout,
        )

    @tool_action(
        "cancel",
        "取消进行中的短视频生成任务",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc short-video cancel --project-id 15"],
    )
    def cancel_project(self, project_id: int) -> Any:
        return self.client.post(f"/api/projects/{project_id}/cancel")

    @tool_action(
        "compose",
        "提交短视频 FFmpeg 成片合成任务，支持 --wait 与 --out 下载成片 MP4",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("wait", "等待合成完成", type="boolean", default=False),
            ArgSpec("out", "合成完成后自动下载成片 MP4 的路径", is_file=True),
        ],
        examples=["yc short-video compose --project-id 15 --wait --out ./final.mp4"],
    )
    def compose_project(self, project_id: int, wait: bool = False, out: str | None = None) -> Any:
        res = self.client.post(f"/api/projects/{project_id}/compose")
        if wait:
            res = self.client.poll_until(
                lambda: self.get_project(project_id),
                lambda p: isinstance(p, dict) and str(p.get("status") or "").upper() in {"DONE", "FAILED", "CANCELLED"},
                interval=4.0,
                timeout=900.0,
            )
        if out and isinstance(res, dict) and res.get("final_video_url"):
            dl = self.client.download(str(res["final_video_url"]), out, auth=False)
            res = {**res, "downloaded": dl}
        return res

    @tool_action(
        "publish",
        "将已合成完成的短视频发布到公开作品列表",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc short-video publish --project-id 15"],
    )
    def publish_project(self, project_id: int) -> Any:
        return self.client.post(f"/api/projects/{project_id}/publish")

    @tool_action(
        "download-zip",
        "批量打包下载多个短视频项目的成片为 ZIP 文件",
        args=[
            ArgSpec("ids", "项目 ID 列表（逗号分隔或多次传入）", type="array", required=True),
            ArgSpec("out", "本地 ZIP 保存路径", required=True, is_file=True),
        ],
        examples=["yc short-video download-zip --ids 15,16 --out ./videos.zip"],
    )
    def download_zip(self, ids: list[str], out: str) -> Any:
        int_ids = [int(i) for i in ids]
        return self.client.download("/api/projects/download-zip", out, method="POST", json_body={"ids": int_ids})

    @tool_action(
        "shot-add",
        "为短视频项目追加一条分镜",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "分镜字段 JSON 或 @文件", type="object"),
        ],
        examples=["yc short-video shot-add --project-id 15 --data '{\"narration\":\"总结一下\",\"duration\":5}'"],
    )
    def add_shot(self, project_id: int, data: dict[str, Any] | None = None) -> Any:
        return self.client.post(f"/api/projects/{project_id}/shots", json_body=data or {})

    @tool_action(
        "shot-update",
        "修改单个短视频分镜的旁白、画面提示词、时长或运镜",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_id", "分镜 ID", type="integer", required=True),
            ArgSpec("narration", "旁白文本"),
            ArgSpec("img_prompt", "画面生图提示词"),
            ArgSpec("video_prompt", "镜头视频提示词"),
            ArgSpec("duration", "分镜时长（秒）", type="number"),
            ArgSpec("patch_json", "更多分镜字段 JSON", type="object"),
        ],
        examples=["yc short-video shot-update --project-id 15 --shot-id 101 --narration '新的旁白文案'"],
    )
    def update_shot(
        self,
        project_id: int,
        shot_id: int,
        narration: str | None = None,
        img_prompt: str | None = None,
        video_prompt: str | None = None,
        duration: float | None = None,
        patch_json: dict[str, Any] | None = None,
    ) -> Any:
        body: dict[str, Any] = dict(patch_json or {})
        if narration is not None:
            body["narration"] = narration
        if img_prompt is not None:
            body["img_prompt"] = img_prompt
        if video_prompt is not None:
            body["video_prompt"] = video_prompt
        if duration is not None:
            body["duration"] = duration
        return self.client.patch(f"/api/projects/{project_id}/shots/{shot_id}", json_body=body)

    @tool_action(
        "shot-reorder",
        "按指定 ID 顺序重排分镜",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_ids", "分镜 ID 顺序列表（逗号分隔）", type="array", required=True),
        ],
        examples=["yc short-video shot-reorder --project-id 15 --shot-ids 102,101,103"],
    )
    def reorder_shots(self, project_id: int, shot_ids: list[str]) -> Any:
        return self.client.post(f"/api/projects/{project_id}/shots/reorder", json_body={"shot_ids": [int(i) for i in shot_ids]})

    @tool_action(
        "shot-upload-image",
        "上传本地图片替换指定分镜画面",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_id", "分镜 ID", type="integer", required=True),
            ArgSpec("file", "本地图片路径", required=True, is_file=True),
        ],
        examples=["yc short-video shot-upload-image --project-id 15 --shot-id 101 --file ./shot1.png"],
    )
    def upload_shot_image(self, project_id: int, shot_id: int, file: str) -> Any:
        return self.client.post(f"/api/projects/{project_id}/shots/{shot_id}/image", files=[("file", file)])

    @tool_action(
        "shot-regen-image",
        "重绘单个分镜画面",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_id", "分镜 ID", type="integer", required=True),
        ],
        examples=["yc short-video shot-regen-image --project-id 15 --shot-id 101"],
    )
    def regen_shot_image(self, project_id: int, shot_id: int) -> Any:
        return self.client.post(f"/api/projects/{project_id}/shots/{shot_id}/regen-image")

    @tool_action(
        "shot-regen-video",
        "重新生成单个分镜视频",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_id", "分镜 ID", type="integer", required=True),
        ],
        examples=["yc short-video shot-regen-video --project-id 15 --shot-id 101"],
    )
    def regen_shot_video(self, project_id: int, shot_id: int) -> Any:
        return self.client.post(f"/api/projects/{project_id}/shots/{shot_id}/regen-video")

    @tool_action(
        "shot-regen-audio",
        "重新生成单个分镜配音",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("shot_id", "分镜 ID", type="integer", required=True),
            ArgSpec("voice_id", "可选覆盖音色 ID", default=""),
        ],
        examples=["yc short-video shot-regen-audio --project-id 15 --shot-id 101"],
    )
    def regen_shot_audio(self, project_id: int, shot_id: int, voice_id: str = "") -> Any:
        body = {"voice_id": voice_id} if voice_id else {}
        return self.client.post(f"/api/projects/{project_id}/shots/{shot_id}/regen-audio", json_body=body)

    @tool_action(
        "regen-all-audio",
        "重生成整片配音",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc short-video regen-all-audio --project-id 15"],
    )
    def regen_all_audio(self, project_id: int) -> Any:
        return self.client.post(f"/api/projects/{project_id}/regen-audio")

    @tool_action("avatar-options", "获取数字人口播引擎、景别与形象风格选项", examples=["yc short-video avatar-options"], requires_auth=False)
    def avatar_options(self) -> Any:
        return self.client.get("/api/avatar/options", auth=False)

    @tool_action("avatar-status", "查询数字人口播 GPU 推理服务状态", examples=["yc short-video avatar-status"])
    def avatar_status(self) -> Any:
        return self.client.get("/api/avatar/status")

    @tool_action(
        "avatar-upload",
        "上传数字人口播半身人像或人脸参考照",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("file", "人像照片路径", required=True, is_file=True),
        ],
        examples=["yc short-video avatar-upload --project-id 15 --file ./portrait.jpg"],
    )
    def avatar_upload(self, project_id: int, file: str) -> Any:
        return self.client.post(f"/api/projects/{project_id}/avatar-image", files=[("file", file)])

    @tool_action(
        "avatar-look",
        "按所选风格为数字人项目生成半身形象照",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "形象生成参数 JSON（可选）", type="object"),
        ],
        examples=["yc short-video avatar-look --project-id 15"],
    )
    def avatar_look(self, project_id: int, data: dict[str, Any] | None = None) -> Any:
        return self.client.post(f"/api/projects/{project_id}/avatar-look", json_body=data or {})

    @tool_action(
        "avatar-batch",
        "提交数字人口播批量生成任务",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "批量参数 JSON", type="object"),
        ],
        examples=["yc short-video avatar-batch --project-id 15"],
    )
    def avatar_batch(self, project_id: int, data: dict[str, Any] | None = None) -> Any:
        return self.client.post(f"/api/projects/{project_id}/avatar-batch", json_body=data or {})

    @tool_action("works", "查看公开科普成片作品列表", examples=["yc short-video works"], requires_auth=False)
    def list_works(self) -> Any:
        return self.client.get("/api/works", auth=False)
