"""认证防爆破与敏感入口限流：优先使用 Redis，不可用时退回进程内计数。"""

from __future__ import annotations

import hashlib
import logging
import time

logger = logging.getLogger(__name__)

# 登录防爆破阈值（15 分钟窗口）
LOGIN_IP_LIMIT = 20
LOGIN_IP_WINDOW_SEC = 900
LOGIN_ACCOUNT_FAIL_LIMIT = 5
LOGIN_ACCOUNT_LOCK_SEC = 900

# 找回密码 / 重置密码 / 修改密码限流阈值
FORGOT_IP_LIMIT = 10
RESET_IP_LIMIT = 10
CHANGE_PWD_LIMIT = 10
SENSITIVE_WINDOW_SEC = 900

_memory: dict[str, tuple[int, float]] = {}


def _acct_hash(identifier: str) -> str:
    """对账号标识做哈希，避免在 Redis key 或日志中明文拼接邮箱。"""
    return hashlib.sha256((identifier or "").strip().lower().encode("utf-8")).hexdigest()[:24]


def _memory_get(key: str) -> int:
    now = time.monotonic()
    item = _memory.get(key)
    if not item:
        return 0
    count, until = item
    if until <= now:
        _memory.pop(key, None)
        return 0
    return count


def _memory_incr(key: str, ttl: int) -> int:
    now = time.monotonic()
    for stale in [k for k, (_, until) in _memory.items() if until <= now]:
        _memory.pop(stale, None)
    count, until = _memory.get(key, (0, now + ttl))
    if until <= now:
        count, until = 0, now + ttl
    _memory[key] = (count + 1, until)
    return count + 1


def _memory_delete(key: str) -> None:
    _memory.pop(key, None)


def _redis_client():
    from app.services.password_reset import get_redis_client

    try:
        return get_redis_client()
    except Exception:  # noqa: BLE001
        return None


def _get_count(key: str) -> int:
    client = _redis_client()
    if client is not None:
        try:
            raw = client.get(key)
            return int(raw) if raw is not None else 0
        except Exception as exc:  # noqa: BLE001
            logger.warning("auth_guard redis get failed: %s", exc)
    return _memory_get(key)


def _incr_count(key: str, ttl: int) -> int:
    client = _redis_client()
    if client is not None:
        try:
            count = int(client.incr(key))
            if count == 1:
                client.expire(key, ttl)
            return count
        except Exception as exc:  # noqa: BLE001
            logger.warning("auth_guard redis incr failed: %s", exc)
    return _memory_incr(key, ttl)


def _del_key(key: str) -> None:
    client = _redis_client()
    if client is not None:
        try:
            client.delete(key)
            return
        except Exception as exc:  # noqa: BLE001
            logger.warning("auth_guard redis delete failed: %s", exc)
    _memory_delete(key)


def check_login_allowed(ip: str, email: str) -> tuple[bool, str]:
    """校验本次登录是否触发按 IP 或按账号的失败锁定。"""
    if ip and _get_count(f"auth:login:ip:{ip}") >= LOGIN_IP_LIMIT:
        return False, "登录尝试过于频繁，请 15 分钟后再试"
    if email and _get_count(f"auth:login:acct:{_acct_hash(email)}") >= LOGIN_ACCOUNT_FAIL_LIMIT:
        return False, "密码错误次数过多，账号已临时保护，请 15 分钟后再试"
    return True, ""


def record_login_failure(ip: str, email: str) -> None:
    """记录一次登录失败（按 IP 与按账号双维度计数）。"""
    if ip:
        _incr_count(f"auth:login:ip:{ip}", LOGIN_IP_WINDOW_SEC)
    if email:
        _incr_count(f"auth:login:acct:{_acct_hash(email)}", LOGIN_ACCOUNT_LOCK_SEC)


def clear_login_failures(email: str) -> None:
    """登录成功后清空该账号的连续失败计数。"""
    if email:
        _del_key(f"auth:login:acct:{_acct_hash(email)}")


def forgot_password_allowed(ip: str) -> bool:
    """按 IP 限制找回密码频率，防止滥用 SMTP 发信配额。"""
    if not ip:
        return True
    return _incr_count(f"auth:forgot:ip:{ip}", SENSITIVE_WINDOW_SEC) <= FORGOT_IP_LIMIT


def reset_password_allowed(ip: str) -> bool:
    """按 IP 限制重置密码令牌尝试频率。"""
    if not ip:
        return True
    return _incr_count(f"auth:reset:ip:{ip}", SENSITIVE_WINDOW_SEC) <= RESET_IP_LIMIT


def change_password_allowed(user_id: int, ip: str) -> bool:
    """限制已登录用户修改密码时的当前密码猜测频率。"""
    key = f"auth:chpwd:u{user_id}:{ip or 'local'}"
    return _incr_count(key, SENSITIVE_WINDOW_SEC) <= CHANGE_PWD_LIMIT
