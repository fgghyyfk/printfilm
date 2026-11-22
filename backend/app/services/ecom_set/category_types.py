"""电商图品类数据类（单独成文件：categories 与 categories_more 都引用它，避免循环导入）。"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class Category:
    """一个品类的生成规则。"""

    id: str
    name: str
    noun: str                                   # 封面里的品类词，如「真丝方巾」「连衣裙」
    materials: dict[str, tuple[str, str, str]]  # id → (名称, 质感描述, 模特造型)
    compositions: dict[int, tuple[str, ...]]    # 张数 → 槽位
    sizes: dict[str, str] = field(default_factory=dict)  # id → 名称（丝巾另有系法）
    default_material: str = ""
    default_count: int = 6
    product_word: str = "商品"
