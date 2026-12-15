"""统一任务中心工具类（yc tasks ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, tool_action

_TERMINAL_STATES = {"succeeded", "failed", "cancelled", "done"}


class TasksTool(BaseTool):
    """查询、轮询等待与取消平台统一异步任务（TaskRun）及生成历史。"""

    name = "tasks"
    title = "统一任务中心"
    description = "分页查询、轮询等待与取消所有异步生成任务及统一生成历史"
    scope = "tasks"

    @tool_action(
        "list",
        "分页查询当前用户的统一任务运行记录",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
            ArgSpec("domain", "业务域筛选：kepu / drama / studio / tools"),
            ArgSpec("status", "状态筛选：pending / running / awaiting_poll / succeeded / failed / cancelled"),
        ],
        examples=["yc tasks list --status running"],
    )
    def list_tasks(
        self,
        page: int = 1,
        page_size: int = 20,
        domain: str | None = None,
        status: str | None = None,
    ) -> Any:
        return self.client.get(
            "/api/tasks",
            params={"page": page, "page_size": page_size, "domain": domain, "status": status},
        )

    @tool_action(
        "get",
        "获取单个统一任务详情（含当前步骤、进度、计费与输出）",
        args=[ArgSpec("task_id", "任务 ID", type="integer", required=True)],
        examples=["yc tasks get --task-id 501"],
    )
    def get_task(self, task_id: int) -> Any:
        return self.client.get(f"/api/tasks/{task_id}")

    @tool_action(
        "wait",
        "阻塞轮询等待任意统一任务直至完成/失败/取消",
        args=[
            ArgSpec("task_id", "任务 ID", type="integer", required=True),
            ArgSpec("interval", "轮询间隔秒数", type="number", default=3.0),
            ArgSpec("timeout", "超时秒数", type="number", default=900.0),
        ],
        examples=["yc tasks wait --task-id 501 --interval 3"],
    )
    def wait_task(self, task_id: int, interval: float = 3.0, timeout: float = 900.0) -> Any:
        return self.client.poll_until(
            lambda: self.get_task(task_id),
            lambda t: isinstance(t, dict) and str(t.get("status") or "").lower() in _TERMINAL_STATES,
            interval=interval,
            timeout=timeout,
        )

    @tool_action(
        "cancel",
        "请求取消排队或执行中的统一任务",
        args=[ArgSpec("task_id", "任务 ID", type="integer", required=True)],
        examples=["yc tasks cancel --task-id 501"],
    )
    def cancel_task(self, task_id: int) -> Any:
        return self.client.post(f"/api/tasks/{task_id}/cancel")

    @tool_action(
        "generations",
        "分页查询统一生成历史记录",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc tasks generations --page 1"],
    )
    def list_generations(self, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get("/api/tasks/generations", params={"page": page, "page_size": page_size})

    @tool_action(
        "generation-get",
        "获取单条统一生成记录详情",
        args=[ArgSpec("task_id", "任务 ID", type="integer", required=True)],
        examples=["yc tasks generation-get --task-id 501"],
    )
    def get_generation(self, task_id: int) -> Any:
        return self.client.get(f"/api/tasks/generations/{task_id}")
