"""团队协作空间工具类（yc team ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, tool_action


class TeamTool(BaseTool):
    """团队空间管理：团队列表/创建、成员与邀请、团队漫剧项目、团队用量与编辑锁。"""

    name = "team"
    title = "团队协作空间"
    description = "管理团队空间、成员权限、团队邀请、团队钱包用量与共享漫剧项目"
    scope = "team"

    @tool_action(
        "list",
        "分页查询我加入的团队列表",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc team list"],
    )
    def list_teams(self, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get("/api/teams", params={"page": page, "page_size": page_size})

    @tool_action(
        "create",
        "创建新团队协作空间",
        args=[
            ArgSpec("name", "团队名称", required=True),
            ArgSpec("description", "团队简介", default=""),
        ],
        examples=["yc team create --name '动画一部'"],
    )
    def create_team(self, name: str, description: str = "") -> Any:
        return self.client.post("/api/teams", json_body={"name": name, "description": description})

    @tool_action(
        "get",
        "获取指定团队空间摘要信息",
        args=[ArgSpec("team_id", "团队 ID", type="integer", required=True)],
        examples=["yc team get --team-id 5"],
    )
    def get_team(self, team_id: int) -> Any:
        return self.client.get(f"/api/teams/{team_id}")

    @tool_action(
        "members",
        "分页查询团队成员列表",
        args=[
            ArgSpec("team_id", "团队 ID", type="integer", required=True),
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc team members --team-id 5"],
    )
    def list_members(self, team_id: int, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get(f"/api/teams/{team_id}/members", params={"page": page, "page_size": page_size})

    @tool_action(
        "invite",
        "邀请新成员加入团队",
        args=[
            ArgSpec("team_id", "团队 ID", type="integer", required=True),
            ArgSpec("email", "受邀人邮箱", required=True),
            ArgSpec("role", "角色：member / admin", default="member", choices=("member", "admin")),
        ],
        examples=["yc team invite --team-id 5 --email designer@example.com --role member"],
    )
    def create_invitation(self, team_id: int, email: str, role: str = "member") -> Any:
        return self.client.post(f"/api/teams/{team_id}/invitations", json_body={"email": email, "role": role})

    @tool_action(
        "wallet",
        "查看团队付款账户余额",
        args=[ArgSpec("team_id", "团队 ID", type="integer", required=True)],
        examples=["yc team wallet --team-id 5"],
    )
    def team_wallet(self, team_id: int) -> Any:
        return self.client.get(f"/api/teams/{team_id}/wallet")

    @tool_action(
        "usage",
        "查看团队月度用量汇总",
        args=[ArgSpec("team_id", "团队 ID", type="integer", required=True)],
        examples=["yc team usage --team-id 5"],
    )
    def team_usage(self, team_id: int) -> Any:
        return self.client.get(f"/api/teams/{team_id}/usage/summary")

    @tool_action(
        "projects",
        "查询团队空间下的漫剧项目列表",
        args=[
            ArgSpec("team_id", "团队 ID", type="integer", required=True),
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc team projects --team-id 5"],
    )
    def team_projects(self, team_id: int, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get(f"/api/teams/{team_id}/drama/projects", params={"page": page, "page_size": page_size})

    @tool_action(
        "locks",
        "查询团队项目的编辑锁占用状态",
        args=[ArgSpec("team_id", "团队 ID", type="integer", required=True)],
        examples=["yc team locks --team-id 5"],
    )
    def list_locks(self, team_id: int) -> Any:
        return self.client.get(f"/api/teams/{team_id}/edit-locks")
