"""钱包余额、报价与用量账单工具类（yc billing ...）。"""

from __future__ import annotations

from typing import Any

from ..base import ArgSpec, BaseTool, tool_action


class BillingTool(BaseTool):
    """查询钱包余额、媒体生成报价、批次余额预检、月度用量与扣费明细。"""

    name = "billing"
    title = "钱包、报价与账单"
    description = "余额查询、媒体价格估算、月度用量汇总、扣费明细与充值订单查询"
    scope = "billing"

    @tool_action("wallet", "获取当前个人钱包余额与冻结金额", examples=["yc billing wallet"])
    def wallet(self) -> Any:
        return self.client.get("/api/billing/wallet")

    @tool_action("skus", "获取充值套餐列表", examples=["yc billing skus"], requires_auth=False)
    def list_skus(self) -> Any:
        return self.client.get("/api/billing/skus", auth=False)

    @tool_action(
        "quote",
        "估算图片/视频媒体生成价格（不扣费）",
        args=[ArgSpec("data", "报价请求 JSON（如 kind/model_id/resolution/duration）", type="object", required=True)],
        examples=["yc billing quote --data '{\"kind\":\"image\",\"resolution\":\"2k\"}'"],
        requires_auth=False,
    )
    def quote_media(self, data: dict[str, Any]) -> Any:
        return self.client.post("/api/billing/media/quote", json_body=data)

    @tool_action(
        "preflight",
        "预检任务批次所需余额是否充足",
        args=[ArgSpec("estimate_fen", "预计扣费金额（分）", type="integer", default=0)],
        examples=["yc billing preflight --estimate-fen 100"],
    )
    def preflight(self, estimate_fen: int = 0) -> Any:
        return self.client.get("/api/billing/preflight", params={"estimate_fen": estimate_fen})

    @tool_action("usage-summary", "获取本月个人用量汇总", examples=["yc billing usage-summary"])
    def usage_summary(self) -> Any:
        return self.client.get("/api/billing/usage/summary")

    @tool_action(
        "usage-events",
        "分页查询个人扣费记录明细",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc billing usage-events --page 1 --page-size 10"],
    )
    def usage_events(self, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get("/api/billing/usage/events", params={"page": page, "page_size": page_size})

    @tool_action(
        "orders",
        "查询个人充值订单列表",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=20),
        ],
        examples=["yc billing orders"],
    )
    def list_orders(self, page: int = 1, page_size: int = 20) -> Any:
        return self.client.get("/api/billing/orders", params={"page": page, "page_size": page_size})
