"""SQL 查询安全辅助：转义 LIKE / ILIKE 通配符，防止通配符扫描滥用。"""

from __future__ import annotations


def escape_like(value: str) -> str:
    """转义反斜杠、百分号和下划线，配合 .ilike(..., escape='\\\\') 使用。"""
    return (value or "").replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
