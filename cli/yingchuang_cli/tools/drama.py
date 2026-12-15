"""AI 漫剧、自由画布、数字资产库与创作技能工具类（yc drama ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, load_text_arg, tool_action


class DramaTool(BaseTool):
    """AI 漫剧与自由画布全流程：项目、剧本、AI 编剧、资产库、分集分镜、视频合成与创作技能。"""

    name = "drama"
    title = "AI 漫剧与自由画布"
    description = "漫剧/自由画布项目、剧本摘要与分集生成、角色场景道具资产、分镜规划生片合成、创作 Skills"
    scope = "drama"

    @tool_action(
        "projects-list",
        "分页查询漫剧或自由画布项目列表",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
            ArgSpec("workflow", "筛选工作流：script 漫剧 / canvas 自由画布", choices=("script", "canvas")),
            ArgSpec("q", "标题搜索关键词", default=""),
        ],
        examples=["yc drama projects-list --workflow script"],
    )
    def list_projects(self, page: int = 1, page_size: int = 20, workflow: str | None = None, q: str = "") -> Any:
        return self.client.get(
            "/api/drama/projects",
            params={"page": page, "page_size": page_size, "workflow": workflow, "q": q},
        )

    @tool_action(
        "projects-create",
        "创建新漫剧或自由画布项目",
        args=[
            ArgSpec("title", "项目标题", default="未命名漫剧"),
            ArgSpec("source", "创意大纲/故事梗概（建议 ≥ 20 字，支持 @文件路径）", default=""),
            ArgSpec("workflow", "工作流：script 漫剧分集 / canvas 自由画布", default="script", choices=("script", "canvas")),
            ArgSpec("episode_count", "目标集数（1~120）", type="integer", default=1),
            ArgSpec("image_style_id", "图片画风 ID", default=""),
            ArgSpec("description", "项目简介"),
            ArgSpec("team_id", "所属团队 ID（留空用当前空间）", type="integer"),
        ],
        examples=[
            "yc drama projects-create --title '赛博长安' --source '盛唐长安地底隐藏着一座量子机甲遗迹，少年机关师在除夕夜意外唤醒了沉睡千年的守护者……' --episode-count 3",
        ],
    )
    def create_project(
        self,
        title: str = "未命名漫剧",
        source: str = "",
        workflow: str = "script",
        episode_count: int = 1,
        image_style_id: str = "",
        description: str | None = None,
        team_id: int | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "title": title,
            "source": load_text_arg(source),
            "workflow": workflow,
            "episode_count": episode_count,
            "image_style_id": image_style_id,
        }
        if description is not None:
            body["description"] = description
        if team_id is not None:
            body["team_id"] = team_id
        return self.client.post("/api/drama/projects", json_body=body)

    @tool_action(
        "projects-get",
        "获取漫剧/自由画布项目详情",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc drama projects-get --project-id 42"],
    )
    def get_project(self, project_id: int) -> Any:
        return self.client.get(f"/api/drama/projects/{project_id}")

    @tool_action(
        "projects-update",
        "更新漫剧项目标题、简介或扩展配置",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("title", "新标题"),
            ArgSpec("description", "新简介"),
            ArgSpec("params", "扩展配置 JSON 或 @文件", type="object"),
        ],
        examples=["yc drama projects-update --project-id 42 --title '赛博长安·第一季'"],
    )
    def update_project(
        self,
        project_id: int,
        title: str | None = None,
        description: str | None = None,
        params: dict[str, Any] | None = None,
    ) -> Any:
        body: dict[str, Any] = {}
        if title is not None:
            body["title"] = title
        if description is not None:
            body["description"] = description
        if params is not None:
            body["params"] = params
        return self.client.patch(f"/api/drama/projects/{project_id}", json_body=body)

    @tool_action(
        "projects-delete",
        "删除漫剧项目及关联剧本、资产与分集",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc drama projects-delete --project-id 42"],
    )
    def delete_project(self, project_id: int) -> Any:
        return self.client.delete(f"/api/drama/projects/{project_id}")

    @tool_action(
        "script-get",
        "获取漫剧项目剧本（含创意、摘要与分集正文）",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc drama script-get --project-id 42"],
    )
    def get_script(self, project_id: int) -> Any:
        return self.client.get(f"/api/drama/scripts/{project_id}")

    @tool_action(
        "script-update",
        "更新漫剧项目剧本内容",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "剧本更新载荷 JSON 或 @文件", type="object", required=True),
        ],
        examples=["yc drama script-update --project-id 42 --data @./script.json"],
    )
    def update_script(self, project_id: int, data: dict[str, Any]) -> Any:
        return self.client.patch(f"/api/drama/scripts/{project_id}", json_body=data)

    @tool_action(
        "script-summary",
        "AI 根据项目创意生成结构化剧本摘要与人物大纲",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("creative", "可选覆盖创意文案（支持 @文件路径）"),
            ArgSpec("episode_count", "目标集数", type="integer"),
            ArgSpec("image_style_id", "画风 ID"),
        ],
        examples=["yc drama script-summary --project-id 42 --episode-count 3"],
    )
    def script_summary(
        self,
        project_id: int,
        creative: str | None = None,
        episode_count: int | None = None,
        image_style_id: str | None = None,
    ) -> Any:
        body: dict[str, Any] = {"project_id": project_id}
        if creative is not None:
            body["creative"] = load_text_arg(creative)
        if episode_count is not None:
            body["episode_count"] = episode_count
        if image_style_id is not None:
            body["image_style_id"] = image_style_id
        return self.client.post("/api/drama/agents/script_summary", json_body=body)

    @tool_action(
        "episode-script",
        "AI 生成或优化分集剧本正文",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("episode_number", "指定第几集（1 起）", type="integer"),
            ArgSpec("batch_size", "本次生成集数（1~12）", type="integer", default=1),
            ArgSpec("force", "强制重写已有正文", type="boolean", default=False),
            ArgSpec("draft", "用户草稿文本（支持 @文件路径，配合 optimize 模式）"),
            ArgSpec("generate_mode", "生成模式：optimize / summary / body / full / brief"),
            ArgSpec("creative", "本集创意（支持 @文件路径）"),
            ArgSpec("title", "本集标题"),
        ],
        examples=["yc drama episode-script --project-id 42 --episode-number 1 --generate-mode full"],
    )
    def episode_script(
        self,
        project_id: int,
        episode_number: int | None = None,
        batch_size: int = 1,
        force: bool = False,
        draft: str | None = None,
        generate_mode: str | None = None,
        creative: str | None = None,
        title: str | None = None,
    ) -> Any:
        body: dict[str, Any] = {"project_id": project_id, "batch_size": batch_size, "force": force}
        if episode_number is not None:
            body["episode_number"] = episode_number
        if draft is not None:
            body["draft"] = load_text_arg(draft)
        if generate_mode is not None:
            body["generate_mode"] = generate_mode
        if creative is not None:
            body["creative"] = load_text_arg(creative)
        if title is not None:
            body["title"] = title
        return self.client.post("/api/drama/agents/episode_script", json_body=body)

    @tool_action(
        "add-episode",
        "向项目剧本手动追加一集空白分集",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("title", "分集标题"),
        ],
        examples=["yc drama add-episode --project-id 42 --title '第二集 暗夜追击'"],
    )
    def add_episode(self, project_id: int, title: str | None = None) -> Any:
        body: dict[str, Any] = {"project_id": project_id}
        if title:
            body["title"] = title
        return self.client.post("/api/drama/agents/add_episode", json_body=body)

    @tool_action(
        "ai-chat",
        "与漫剧创作助手对话（头脑风暴、改剧本、拆镜建议）",
        args=[
            ArgSpec("message", "对话消息（支持 @文件路径）", required=True),
            ArgSpec("project_id", "关联项目 ID（可选）", type="integer"),
        ],
        examples=["yc drama ai-chat --project-id 42 --message '帮我把第一集结尾的悬念改得更有反转感'"],
    )
    def ai_chat(self, message: str, project_id: int | None = None) -> Any:
        body: dict[str, Any] = {"message": load_text_arg(message)}
        if project_id is not None:
            body["project_id"] = project_id
        return self.client.post("/api/drama/ai/chat", json_body=body)

    @tool_action(
        "route-intent",
        "识别用户创作意图并推荐最合适的平台入口",
        args=[ArgSpec("message", "用户需求描述", required=True)],
        examples=["yc drama route-intent --message '我想做一条 3 集国风悬疑漫剧'"],
    )
    def route_intent(self, message: str) -> Any:
        return self.client.post("/api/drama/agents/route", json_body={"message": message})

    @tool_action(
        "assets-list",
        "查询漫剧项目或当前空间的角色/场景/道具/音色资产",
        args=[
            ArgSpec("project_id", "项目 ID（留空查当前空间全部）", type="integer"),
            ArgSpec("type", "资产类别筛选，如 character / scene / prop / voice"),
        ],
        examples=["yc drama assets-list --project-id 42"],
    )
    def list_assets(self, project_id: int | None = None, type: str | None = None) -> Any:
        return self.client.get("/api/drama/assets", params={"project_id": project_id, "type": type})

    @tool_action(
        "assets-seed",
        "AI 从项目剧本自动抽取或刷新角色、场景、道具资产",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "可选附加参数 JSON", type="object"),
        ],
        examples=["yc drama assets-seed --project-id 42"],
    )
    def seed_assets(self, project_id: int, data: dict[str, Any] | None = None) -> Any:
        body = {"project_id": project_id, **(data or {})}
        return self.client.post("/api/drama/assets/seed_from_script", json_body=body)

    @tool_action(
        "assets-create",
        "手动创建漫剧项目资产（角色/场景/道具等）",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("name", "资产名称", required=True),
            ArgSpec("type", "业务分类：character / scene / prop / voice / none", default="character"),
            ArgSpec("asset_type", "媒体类型：image / video / audio", default="image"),
            ArgSpec("params", "扩展属性 JSON（如 prompt / description）", type="object"),
        ],
        examples=["yc drama assets-create --project-id 42 --name '陆沉' --type character"],
    )
    def create_asset(
        self,
        project_id: int,
        name: str,
        type: str = "character",
        asset_type: str = "image",
        params: dict[str, Any] | None = None,
    ) -> Any:
        return self.client.post(
            "/api/drama/assets",
            json_body={
                "project_id": project_id,
                "name": name,
                "type": type,
                "asset_type": asset_type,
                "params": params or {},
            },
        )

    @tool_action(
        "assets-upload",
        "为指定漫剧资产上传本地参考图或音频文件",
        args=[
            ArgSpec("asset_id", "资产 ID", type="integer", required=True),
            ArgSpec("file", "本地图片或音频路径", required=True, is_file=True),
        ],
        examples=["yc drama assets-upload --asset-id 108 --file ./hero.png"],
    )
    def upload_asset(self, asset_id: int, file: str) -> Any:
        return self.client.post(f"/api/drama/assets/{asset_id}/upload", files=[("file", file)])

    @tool_action(
        "assets-delete",
        "删除指定漫剧资产",
        args=[ArgSpec("asset_id", "资产 ID", type="integer", required=True)],
        examples=["yc drama assets-delete --asset-id 108"],
    )
    def delete_asset(self, asset_id: int) -> Any:
        return self.client.delete(f"/api/drama/assets/{asset_id}")

    @tool_action(
        "gen-image",
        "为漫剧角色/场景/道具提交 AI 参考图生成任务",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("prompt", "画面描述提示词", required=True),
            ArgSpec("asset_id", "目标资产 ID（可选）", type="integer"),
            ArgSpec("name", "资产名称（新建时使用）"),
            ArgSpec("asset_type_kind", "资产类型：character / scene / prop", default="character"),
            ArgSpec("image_style_id", "画风 ID"),
            ArgSpec("model_id", "模型 ID，如 seedream-5.0"),
            ArgSpec("aspect_ratio", "比例，如 3:4 / 16:9"),
            ArgSpec("resolution", "清晰度，如 2K / 3K / 4K"),
        ],
        examples=["yc drama gen-image --project-id 42 --asset-id 108 --prompt '唐代机关师少年三视图，电影光影'"],
    )
    def generate_image(
        self,
        project_id: int,
        prompt: str,
        asset_id: int | None = None,
        name: str | None = None,
        asset_type_kind: str = "character",
        image_style_id: str | None = None,
        model_id: str | None = None,
        aspect_ratio: str | None = None,
        resolution: str | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "project_id": project_id,
            "prompt": prompt,
            "asset_type_kind": asset_type_kind,
        }
        if asset_id is not None:
            body["asset_id"] = asset_id
        if name is not None:
            body["name"] = name
        if image_style_id is not None:
            body["image_style_id"] = image_style_id
        if model_id is not None:
            body["model_id"] = model_id
        if aspect_ratio is not None:
            body["aspect_ratio"] = aspect_ratio
        if resolution is not None:
            body["resolution"] = resolution
        return self.client.post("/api/drama/generation/image", json_body=body)

    @tool_action(
        "gen-video",
        "为自由画布资产节点提交 AI 视频生成任务",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("asset_id", "目标视频资产节点 ID", type="integer", required=True),
            ArgSpec("prompt", "视频生成提示词（支持 @asset:id 引用）", required=True),
            ArgSpec("model_id", "视频模型 ID"),
            ArgSpec("aspect_ratio", "画幅比例"),
            ArgSpec("resolution", "分辨率"),
            ArgSpec("duration_sec", "时长（秒）", type="integer"),
            ArgSpec("reference_asset_ids", "参考资产 ID 列表（逗号分隔）", type="array"),
        ],
        examples=["yc drama gen-video --project-id 42 --asset-id 201 --prompt '镜头推进，机甲眼部亮起蓝光' --duration-sec 5"],
    )
    def generate_video(
        self,
        project_id: int,
        asset_id: int,
        prompt: str,
        model_id: str | None = None,
        aspect_ratio: str | None = None,
        resolution: str | None = None,
        duration_sec: int | None = None,
        reference_asset_ids: list[str] | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "project_id": project_id,
            "asset_id": asset_id,
            "prompt": prompt,
            "reference_asset_ids": [int(i) for i in (reference_asset_ids or [])],
        }
        if model_id is not None:
            body["model_id"] = model_id
        if aspect_ratio is not None:
            body["aspect_ratio"] = aspect_ratio
        if resolution is not None:
            body["resolution"] = resolution
        if duration_sec is not None:
            body["duration_sec"] = duration_sec
        return self.client.post("/api/drama/generation/video", json_body=body)

    @tool_action(
        "episodes-list",
        "查询漫剧项目下的全部分集及分镜",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc drama episodes-list --project-id 42"],
    )
    def list_episodes(self, project_id: int) -> Any:
        return self.client.get("/api/drama/episodes", params={"project_id": project_id})

    @tool_action(
        "episodes-confirm",
        "确认某集剧本并自动建立分集与初始制作分镜",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("episode_number", "集数（1 起）", type="integer", required=True),
        ],
        examples=["yc drama episodes-confirm --project-id 42 --episode-number 1"],
    )
    def confirm_episode(self, project_id: int, episode_number: int) -> Any:
        return self.client.post(
            "/api/drama/episodes/confirm_from_script",
            json_body={"project_id": project_id, "episode_number": episode_number},
        )

    @tool_action(
        "episodes-get",
        "获取单集制作详情与分镜列表",
        args=[ArgSpec("episode_id", "分集 ID", type="integer", required=True)],
        examples=["yc drama episodes-get --episode-id 12"],
    )
    def get_episode(self, episode_id: int) -> Any:
        return self.client.get(f"/api/drama/episodes/{episode_id}")

    @tool_action(
        "episodes-plan",
        "AI 规划单集精细分镜列表",
        args=[
            ArgSpec("episode_id", "分集 ID", type="integer", required=True),
            ArgSpec("force", "覆盖已有分镜", type="boolean", default=True),
            ArgSpec("skill_ids", "注入的创作 Skill ID 列表（逗号分隔）", type="array"),
        ],
        examples=["yc drama episodes-plan --episode-id 12"],
    )
    def plan_fragments(self, episode_id: int, force: bool = True, skill_ids: list[str] | None = None) -> Any:
        body: dict[str, Any] = {"force": force, "fallback_rules": True}
        if skill_ids is not None:
            body["skill_ids"] = [int(i) for i in skill_ids]
        return self.client.post(f"/api/drama/episodes/{episode_id}/plan_fragments", json_body=body)

    @tool_action(
        "episodes-generate",
        "提交单集分镜视频批量生成任务",
        args=[
            ArgSpec("episode_id", "分集 ID", type="integer", required=True),
            ArgSpec("fragment_ids", "仅生成指定分镜 ID（逗号分隔，留空生成整集）", type="array"),
            ArgSpec("model_id", "视频模型 ID"),
        ],
        examples=["yc drama episodes-generate --episode-id 12"],
    )
    def generate_episode(
        self,
        episode_id: int,
        fragment_ids: list[str] | None = None,
        model_id: str | None = None,
    ) -> Any:
        body: dict[str, Any] = {}
        if fragment_ids:
            body["fragment_ids"] = [int(i) for i in fragment_ids]
        if model_id:
            body["model_id"] = model_id
        return self.client.post(f"/api/drama/episodes/{episode_id}/generate", json_body=body)

    @tool_action(
        "episodes-status",
        "查询单集分镜视频生成进度",
        args=[ArgSpec("episode_id", "分集 ID", type="integer", required=True)],
        examples=["yc drama episodes-status --episode-id 12"],
    )
    def episode_status(self, episode_id: int) -> Any:
        return self.client.get(f"/api/drama/episodes/{episode_id}/generate_status")

    @tool_action(
        "episodes-compose",
        "将本集已生成的分镜视频合成为完整单集成片",
        args=[
            ArgSpec("episode_id", "分集 ID", type="integer", required=True),
            ArgSpec("fragment_ids", "可选指定分镜 ID（逗号分隔）", type="array"),
        ],
        examples=["yc drama episodes-compose --episode-id 12"],
    )
    def compose_episode(self, episode_id: int, fragment_ids: list[str] | None = None) -> Any:
        body = {"fragment_ids": [int(i) for i in fragment_ids]} if fragment_ids else {}
        return self.client.post(f"/api/drama/episodes/{episode_id}/compose", json_body=body)

    @tool_action(
        "episodes-cancel",
        "取消单集进行中的分镜视频生成任务",
        args=[ArgSpec("episode_id", "分集 ID", type="integer", required=True)],
        examples=["yc drama episodes-cancel --episode-id 12"],
    )
    def cancel_episode(self, episode_id: int) -> Any:
        return self.client.post(f"/api/drama/episodes/{episode_id}/cancel_generate")

    @tool_action(
        "canvas-get",
        "获取自由画布节点与连线数据",
        args=[ArgSpec("project_id", "项目 ID", type="integer", required=True)],
        examples=["yc drama canvas-get --project-id 42"],
    )
    def get_canvas(self, project_id: int) -> Any:
        return self.client.get(f"/api/drama/canvas/{project_id}")

    @tool_action(
        "canvas-save",
        "保存自由画布节点与连线布局",
        args=[
            ArgSpec("project_id", "项目 ID", type="integer", required=True),
            ArgSpec("data", "包含 nodes 与 edges 的 JSON 或 @文件", type="object", required=True),
        ],
        examples=["yc drama canvas-save --project-id 42 --data @./canvas.json"],
    )
    def save_canvas(self, project_id: int, data: dict[str, Any]) -> Any:
        body = {"project_id": project_id, "nodes": data.get("nodes", []), "edges": data.get("edges", [])}
        return self.client.post("/api/drama/canvas", json_body=body)

    @tool_action("skills-list", "列出全部内置与自定义导演/编剧创作技能（Skills）", examples=["yc drama skills-list"])
    def list_skills(self) -> Any:
        return self.client.get("/api/drama/skills")

    @tool_action(
        "skills-optimize",
        "使用指定导演/编剧 Skill 优化画面或视频提示词",
        args=[
            ArgSpec("prompt", "原始提示词（支持 @文件路径）", required=True),
            ArgSpec("skill_ids", "选用的 Skill ID 列表（逗号分隔）", type="array"),
            ArgSpec("task", "任务类型，如 video_prompt / image_prompt", default="video_prompt"),
            ArgSpec("project_id", "关联项目 ID（可选）", type="integer"),
        ],
        examples=["yc drama skills-optimize --prompt '主角在雨夜回头看镜头' --task video_prompt"],
    )
    def optimize_prompt(
        self,
        prompt: str,
        skill_ids: list[str] | None = None,
        task: str = "video_prompt",
        project_id: int | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "prompt": load_text_arg(prompt),
            "skill_ids": [int(i) for i in (skill_ids or [])],
            "task": task,
        }
        if project_id is not None:
            body["project_id"] = project_id
        return self.client.post("/api/drama/skills/optimize", json_body=body)

    @tool_action(
        "library-assets",
        "分页查询全局数字资产库",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=24),
            ArgSpec("q", "搜索关键词", default=""),
        ],
        examples=["yc drama library-assets --q 赛博"],
    )
    def list_library_assets(self, page: int = 1, page_size: int = 24, q: str = "") -> Any:
        return self.client.get("/api/drama/library-assets", params={"page": page, "page_size": page_size, "q": q})
