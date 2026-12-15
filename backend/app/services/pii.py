"""敏感个人信息（PII）脱敏工具：用于管理端列表与日志默认打码。"""

from __future__ import annotations


def mask_email(email: str | None) -> str:
    """将邮箱本地部分打码（保留前 2 位与域名）。"""
    raw = str(email or "").strip()
    if not raw:
        return ""
    if "@" not in raw:
        return raw[:2] + "***"
    local, domain = raw.split("@", 1)
    if len(local) <= 1:
        prefix = "*"
    elif len(local) == 2:
        prefix = local[0] + "*"
    else:
        prefix = local[:2] + "***"
    return f"{prefix}@{domain}"


def mask_phone(phone: str | None) -> str:
    """将手机号中间位打码（如 138****1234）。"""
    raw = str(phone or "").strip()
    if not raw:
        return ""
    if len(raw) >= 7:
        return f"{raw[:3]}****{raw[-4:]}"
    if len(raw) >= 4:
        return f"{raw[:2]}****"
    return "***"
