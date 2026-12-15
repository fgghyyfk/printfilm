"""数字资产市场（作品广场、版权档案与招募需求）工具类（yc marketplace ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, tool_action


class MarketplaceTool(BaseTool):
    """数字资产市场能力查询、作品广场浏览、草稿发布、权属档案与招募需求管理。"""

    name = "marketplace"
    title = "数字资产市场"
    description = "作品广场浏览与发布、版权权属档案管理、创作招募需求查询"
    scope = "marketplace"

    @tool_action("capabilities", "查看数字资产市场是否启用及配置状态", examples=["yc marketplace capabilities"], requires_auth=False)
    def capabilities(self) -> Any:
        return self.client.get("/api/marketplace/capabilities", auth=False)

    @tool_action("categories", "获取数字资产市场作品分类列表", examples=["yc marketplace categories"], requires_auth=False)
    def categories(self) -> Any:
        return self.client.get("/api/marketplace/categories", auth=False)

    @tool_action(
        "works-list",
        "分页浏览作品广场公开作品",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
            ArgSpec("q", "搜索关键词", default=""),
            ArgSpec("category", "分类筛选", default=""),
        ],
        examples=["yc marketplace works-list --page 1"],
        requires_auth=False,
    )
    def list_works(self, page: int = 1, page_size: int = 20, q: str = "", category: str = "") -> Any:
        return self.client.get(
            "/api/marketplace/works",
            params={"page": page, "page_size": page_size, "q": q, "category": category},
            auth=False,
        )

    @tool_action(
        "works-get",
        "获取单视频作品详情",
        args=[ArgSpec("work_id", "作品 ID", type="integer", required=True)],
        examples=["yc marketplace works-get --work-id 10"],
        requires_auth=False,
    )
    def get_work(self, work_id: int) -> Any:
        return self.client.get(f"/api/marketplace/works/{work_id}", auth=False)

    @tool_action(
        "works-create",
        "创建单视频作品上架草稿",
        args=[ArgSpec("data", "作品草稿 JSON 或 @文件", type="object", required=True)],
        examples=["yc marketplace works-create --data @./work.json"],
    )
    def create_work(self, data: dict[str, Any]) -> Any:
        return self.client.post("/api/marketplace/works", json_body=data)

    @tool_action(
        "works-submit",
        "提交作品与版权审核",
        args=[ArgSpec("work_id", "作品 ID", type="integer", required=True)],
        examples=["yc marketplace works-submit --work-id 10"],
    )
    def submit_work(self, work_id: int) -> Any:
        return self.client.post(f"/api/marketplace/works/{work_id}/submit")

    @tool_action(
        "recruits-list",
        "分页浏览公开创作招募需求",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc marketplace recruits-list"],
        requires_auth=False,
    )
    def list_recruits(self, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get("/api/marketplace/recruits", params={"page": page, "page_size": page_size}, auth=False)

    @tool_action(
        "recruits-get",
        "获取指定招募需求详情",
        args=[ArgSpec("post_id", "招募需求 ID", type="integer", required=True)],
        examples=["yc marketplace recruits-get --post-id 3"],
        requires_auth=False,
    )
    def get_recruit(self, post_id: int) -> Any:
        return self.client.get(f"/api/marketplace/recruits/{post_id}", auth=False)
