"""剧本与口播去 AI 味写作工具类（yc writing ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, load_text_arg, tool_action


class WritingTool(BaseTool):
    """剧本、台词与口播去 AI 味体检与大模型润色工具类。"""

    name = "writing"
    title = "去 AI 味写作工具"
    description = "0 成本去 AI 味规则体检与大模型自然化润色/审稿标注"
    scope = "writing"

    @tool_action(
        "deai-lint",
        "0 成本规则体检：即时扫描模板句式、空洞热词与 AI 味表达（不调用大模型、不扣费）",
        args=[
            ArgSpec("text", "待体检正文（支持 @文件路径 读取本地文本）", required=True),
            ArgSpec("mode", "文本场景：drama 短剧 / short_video 短视频口播 / en 英文", default="drama", choices=("drama", "short_video", "en")),
        ],
        examples=[
            "yc writing deai-lint --text '不仅如此，更值得一提的是，这不仅是一次蜕变，更是命运的抉择。' --mode drama",
            "yc writing deai-lint --text @./ep1.txt --mode drama",
        ],
        requires_auth=False,
    )
    def deai_lint(self, text: str, mode: str = "drama") -> Any:
        return self.client.post(
            "/api/writing/deai-lint",
            json_body={"text": load_text_arg(text), "mode": mode},
            auth=False,
        )

    @tool_action(
        "deai-polish",
        "大模型去 AI 味润色或逐条标出问题（保留场标题、△动作、@asset 与 [[关键词]]）",
        args=[
            ArgSpec("text", "待润色正文（支持 @文件路径）", required=True),
            ArgSpec("mode", "文本场景：drama / short_video / en", default="drama", choices=("drama", "short_video", "en")),
            ArgSpec("only_annotate", "仅标出问题与改法，不直接改写正文", type="boolean", default=False),
            ArgSpec("project_id", "可选关联漫剧项目 ID（用于用量归属）", type="integer"),
        ],
        examples=[
            "yc writing deai-polish --text @./script.txt --mode drama",
            "yc writing deai-polish --text @./voiceover.txt --mode short_video --only-annotate",
        ],
    )
    def deai_polish(
        self,
        text: str,
        mode: str = "drama",
        only_annotate: bool = False,
        project_id: int | None = None,
    ) -> Any:
        body: dict[str, Any] = {
            "text": load_text_arg(text),
            "mode": mode,
            "only_annotate": only_annotate,
        }
        if project_id is not None:
            body["project_id"] = project_id
        return self.client.post("/api/writing/deai-polish", json_body=body)
