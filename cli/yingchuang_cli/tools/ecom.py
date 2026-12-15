"""电商工作台与商品带货工具类：套图规划、精修/SKU/翻译/风格复刻/买家秀批量任务、商品库与场景元素库（yc ecom ...）。"""

from __future__ import annotations

import json
from typing import Any

from ..base import ArgSpec, BaseTool, tool_action

_DONE_JOB_STATES = {"done", "succeeded", "completed", "partial", "failed", "cancelled"}


class EcomTool(BaseTool):
    """电商图与带货视频全套件：商品库、一图出套图、批量任务底座与带货视频转化。"""

    name = "ecom"
    title = "电商图与带货工作台"
    description = "一图出套图、电商精修/SKU替换/风格复刻/外文翻译/买家秀批量任务、商品库与带货视频"
    scope = "ecom"

    @tool_action("set-options", "获取一图出套图支持的品类、平台、画幅、清晰度与价格选项", examples=["yc ecom set-options"])
    def set_options(self) -> Any:
        return self.client.get("/api/tools/ecom-set/options")

    @tool_action(
        "set-plan",
        "上传商品图或选用商品库，AI 规划整套电商主图/详情图方案",
        args=[
            ArgSpec("file", "商品原图路径（传 product_id 时可省略）", is_file=True),
            ArgSpec("name", "商品名称", default=""),
            ArgSpec("platform", "目标平台：taobao / xhs / amazon / douyin 等", default="taobao"),
            ArgSpec("style", "视觉风格，如 minimal / luxury / lifestyle", default="minimal"),
            ArgSpec("count", "规划张数", type="integer", default=6),
            ArgSpec("notes", "卖点或补充说明", default=""),
            ArgSpec("language", "画面文案语言：zh / en / ja / ko 等", default="zh"),
            ArgSpec("clarity", "清晰度：2k / 4k", default="2k"),
            ArgSpec("category", "品类：general / scarf 等", default="general"),
            ArgSpec("frame", "输出画幅，如 taobao_34 / main_11 / xhs_34", default=""),
            ArgSpec("product_id", "「我的商品」ID（替代直接传图）", type="integer"),
            ArgSpec("scene_key", "场景库 key", default=""),
            ArgSpec("element_keys", "元素库 key（逗号分隔）", default=""),
            ArgSpec("image_engine", "出图模型：seedream / gpt-image-2", default="seedream"),
            ArgSpec("no_text", "生成纯画面不叠加文字", type="boolean", default=False),
        ],
        examples=["yc ecom set-plan --file ./bag.jpg --name '极简真皮托特包' --platform taobao --count 6"],
    )
    def set_plan(
        self,
        file: str | None = None,
        name: str = "",
        platform: str = "taobao",
        style: str = "minimal",
        count: int = 6,
        notes: str = "",
        language: str = "zh",
        clarity: str = "2k",
        category: str = "general",
        frame: str = "",
        product_id: int | None = None,
        scene_key: str = "",
        element_keys: str = "",
        image_engine: str = "seedream",
        no_text: bool = False,
    ) -> Any:
        fields: dict[str, Any] = {
            "name": name,
            "platform": platform,
            "style": style,
            "count": count,
            "notes": notes,
            "language": language,
            "clarity": clarity,
            "category": category,
            "frame": frame,
            "scene_key": scene_key,
            "element_keys": element_keys,
            "image_engine": image_engine,
            "no_text": no_text,
        }
        if product_id is not None:
            fields["product_id"] = product_id
        files = [("file", file)] if file else None
        return self.client.post("/api/tools/ecom-set/plan", form_fields=fields, files=files)

    @tool_action(
        "set-list",
        "分页查询我的电商套图历史",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=12),
        ],
        examples=["yc ecom set-list"],
    )
    def set_list(self, page: int = 1, page_size: int = 12) -> Any:
        return self.client.get("/api/tools/ecom-set", params={"page": page, "page_size": page_size})

    @tool_action(
        "set-get",
        "获取电商套图详情与各张生成进度",
        args=[ArgSpec("set_id", "套图 ID", type="integer", required=True)],
        examples=["yc ecom set-get --set-id 25"],
    )
    def set_get(self, set_id: int) -> Any:
        return self.client.get(f"/api/tools/ecom-set/{set_id}")

    @tool_action(
        "set-generate",
        "启动已规划套图的批量出图，支持 --wait 自动等待全部完成",
        args=[
            ArgSpec("set_id", "套图 ID", type="integer", required=True),
            ArgSpec("wait", "等待套图出图完成", type="boolean", default=False),
            ArgSpec("out_zip", "完成后自动下载套图 ZIP 到该路径", is_file=True),
        ],
        examples=["yc ecom set-generate --set-id 25 --wait --out-zip ./ecom_set_25.zip"],
    )
    def set_generate(self, set_id: int, wait: bool = False, out_zip: str | None = None) -> Any:
        res = self.client.post(f"/api/tools/ecom-set/{set_id}/generate")
        if wait:
            res = self.client.poll_until(
                lambda: self.set_get(set_id),
                lambda s: isinstance(s, dict) and str(s.get("status") or "").lower() in _DONE_JOB_STATES,
                interval=4.0,
                timeout=900.0,
            )
        if out_zip:
            dl = self.client.download(f"/api/tools/ecom-set/{set_id}/download", out_zip)
            if isinstance(res, dict):
                res = {**res, "downloaded": dl}
        return res

    @tool_action(
        "set-regenerate",
        "重做套图中的指定单张图片",
        args=[
            ArgSpec("set_id", "套图 ID", type="integer", required=True),
            ArgSpec("idx", "图片序号（从 0 开始）", type="integer", required=True),
            ArgSpec("note", "可选重做修改指令", default=""),
        ],
        examples=["yc ecom set-regenerate --set-id 25 --idx 0 --note '背景更简洁明亮'"],
    )
    def set_regenerate(self, set_id: int, idx: int, note: str = "") -> Any:
        body = {"note": note} if note else {}
        return self.client.post(f"/api/tools/ecom-set/{set_id}/items/{idx}/regenerate", json_body=body)

    @tool_action(
        "set-translate",
        "将已有套图翻译为其他语言版本（跨境电商出海）",
        args=[
            ArgSpec("set_id", "源套图 ID", type="integer", required=True),
            ArgSpec("language", "目标语言代码，如 en / ja / ko / de / fr", required=True),
        ],
        examples=["yc ecom set-translate --set-id 25 --language en"],
    )
    def set_translate(self, set_id: int, language: str) -> Any:
        return self.client.post(f"/api/tools/ecom-set/{set_id}/translate", json_body={"language": language})

    @tool_action(
        "set-download",
        "下载套图全部成品 ZIP 包",
        args=[
            ArgSpec("set_id", "套图 ID", type="integer", required=True),
            ArgSpec("out", "本地 ZIP 保存路径", required=True, is_file=True),
        ],
        examples=["yc ecom set-download --set-id 25 --out ./set25.zip"],
    )
    def set_download(self, set_id: int, out: str) -> Any:
        return self.client.download(f"/api/tools/ecom-set/{set_id}/download", out)

    @tool_action(
        "set-to-project",
        "将电商套图一键转为带货短视频项目",
        args=[
            ArgSpec("set_id", "套图 ID", type="integer", required=True),
            ArgSpec("data", "可选带货视频配置 JSON", type="object"),
        ],
        examples=["yc ecom set-to-project --set-id 25"],
    )
    def set_to_project(self, set_id: int, data: dict[str, Any] | None = None) -> Any:
        return self.client.post(f"/api/tools/ecom-set/{set_id}/project", json_body=data or {})

    @tool_action("jobs-options", "获取电商批量任务（精修/SKU/翻译/风格复刻/买家秀）选项与价格", examples=["yc ecom jobs-options"])
    def jobs_options(self) -> Any:
        return self.client.get("/api/tools/ecom-jobs/options")

    @tool_action(
        "jobs-create",
        "创建电商批量处理任务（refine 精修 / sku SKU替换 / translate 外部图翻译 / style 风格复刻 / buyer_show 买家秀）",
        args=[
            ArgSpec("kind", "任务类型", required=True, choices=("refine", "sku", "translate", "style", "buyer_show")),
            ArgSpec("files", "商品原图本地路径（可重复传入或逗号分隔）", type="array", required=True, is_file=True),
            ArgSpec("params", "业务参数 JSON 字符串或 @文件（如 clarity/target_lang/scene 等）", type="object"),
            ArgSpec("title", "任务标题", default=""),
            ArgSpec("style_file", "参考设计图路径（style 模式必填）", is_file=True),
            ArgSpec("model_file", "参考模特图路径（buyer_show 可选）", is_file=True),
            ArgSpec("scene_file", "参考场景图路径（sku 必填 / buyer_show 可选）", is_file=True),
            ArgSpec("wait", "等待批量任务全部完成", type="boolean", default=False),
            ArgSpec("out_zip", "完成后自动下载成品 ZIP 路径", is_file=True),
        ],
        examples=[
            "yc ecom jobs-create --kind refine --files ./shoe1.jpg --title '运动鞋精修' --wait --out-zip ./refined.zip",
            "yc ecom jobs-create --kind translate --files ./cn_detail.jpg --params '{\"target_lang\":\"en\"}' --wait",
        ],
    )
    def jobs_create(
        self,
        kind: str,
        files: list[str],
        params: dict[str, Any] | None = None,
        title: str = "",
        style_file: str | None = None,
        model_file: str | None = None,
        scene_file: str | None = None,
        wait: bool = False,
        out_zip: str | None = None,
    ) -> Any:
        upload_files: list[tuple[str, str]] = [("files", p) for p in files]
        if style_file:
            upload_files.append(("style_files", style_file))
        if model_file:
            upload_files.append(("model_files", model_file))
        if scene_file:
            upload_files.append(("scene_files", scene_file))
        res = self.client.post(
            f"/api/tools/ecom-jobs/{kind}",
            form_fields={"params": json.dumps(params or {}, ensure_ascii=False), "title": title},
            files=upload_files,
        )
        job_id = res.get("id") if isinstance(res, dict) else None
        if wait and job_id:
            res = self.client.poll_until(
                lambda: self.jobs_get(int(job_id)),
                lambda j: isinstance(j, dict) and str(j.get("status") or "").lower() in _DONE_JOB_STATES,
                interval=4.0,
                timeout=900.0,
            )
        if out_zip and job_id:
            dl = self.client.download(f"/api/tools/ecom-jobs/{job_id}/download", out_zip)
            if isinstance(res, dict):
                res = {**res, "downloaded": dl}
        return res

    @tool_action(
        "jobs-list",
        "分页查询电商批量任务历史",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=12),
            ArgSpec("kind", "按类型筛选：refine / sku / translate / style / buyer_show"),
        ],
        examples=["yc ecom jobs-list --kind refine"],
    )
    def jobs_list(self, page: int = 1, page_size: int = 12, kind: str | None = None) -> Any:
        return self.client.get("/api/tools/ecom-jobs", params={"page": page, "page_size": page_size, "kind": kind})

    @tool_action(
        "jobs-get",
        "查询单个电商批量任务详情及各张结果",
        args=[ArgSpec("job_id", "任务 ID", type="integer", required=True)],
        examples=["yc ecom jobs-get --job-id 19"],
    )
    def jobs_get(self, job_id: int) -> Any:
        return self.client.get(f"/api/tools/ecom-jobs/{job_id}")

    @tool_action(
        "jobs-retry",
        "重试电商批量任务中失败的单张图片",
        args=[
            ArgSpec("job_id", "任务 ID", type="integer", required=True),
            ArgSpec("idx", "图片序号（0 起）", type="integer", required=True),
        ],
        examples=["yc ecom jobs-retry --job-id 19 --idx 2"],
    )
    def jobs_retry(self, job_id: int, idx: int) -> Any:
        return self.client.post(f"/api/tools/ecom-jobs/{job_id}/items/{idx}/retry")

    @tool_action(
        "jobs-download",
        "下载电商批量任务成品 ZIP 包",
        args=[
            ArgSpec("job_id", "任务 ID", type="integer", required=True),
            ArgSpec("out", "本地 ZIP 保存路径", required=True, is_file=True),
        ],
        examples=["yc ecom jobs-download --job-id 19 --out ./job19.zip"],
    )
    def jobs_download(self, job_id: int, out: str) -> Any:
        return self.client.download(f"/api/tools/ecom-jobs/{job_id}/download", out)

    @tool_action("products-list", "查询我的商品资料库列表", examples=["yc ecom products-list"])
    def products_list(self) -> Any:
        return self.client.get("/api/tools/ecom-products")

    @tool_action(
        "products-get",
        "查看指定商品详情与颜色款/材质/AI提炼资料",
        args=[ArgSpec("product_id", "商品 ID", type="integer", required=True)],
        examples=["yc ecom products-get --product-id 7"],
    )
    def products_get(self, product_id: int) -> Any:
        return self.client.get(f"/api/tools/ecom-products/{product_id}")

    @tool_action(
        "products-extract-knowledge",
        "AI 读取参考详情图，自动提炼商品卖点、材质与受众资料",
        args=[ArgSpec("product_id", "商品 ID", type="integer", required=True)],
        examples=["yc ecom products-extract-knowledge --product-id 7"],
    )
    def extract_knowledge(self, product_id: int) -> Any:
        return self.client.post(f"/api/tools/ecom-products/{product_id}/knowledge/extract")

    @tool_action("scenes-list", "查询电商场景库", examples=["yc ecom scenes-list"])
    def scenes_list(self) -> Any:
        return self.client.get("/api/tools/ecom-scenes")

    @tool_action(
        "elements-list",
        "分页查询电商元素库（系统预置 + 自定义元素）",
        args=[
            ArgSpec("page", "页码", type="integer", default=1),
            ArgSpec("page_size", "每页条数", type="integer", default=24),
        ],
        examples=["yc ecom elements-list"],
    )
    def elements_list(self, page: int = 1, page_size: int = 24) -> Any:
        return self.client.get("/api/tools/ecom-elements", params={"page": page, "page_size": page_size})

    @tool_action("recent", "查询电商工作台近期记录", examples=["yc ecom recent"])
    def hub_recent(self) -> Any:
        return self.client.get("/api/tools/ecom/recent")
