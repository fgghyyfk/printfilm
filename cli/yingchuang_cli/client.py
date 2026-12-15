"""零第三方依赖 HTTP 客户端：支持 JSON、multipart 文件上传、二进制下载与异步轮询。"""

from __future__ import annotations

import json
import mimetypes
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Callable

from .config import CliConfig


class CliApiError(RuntimeError):
    """服务端 HTTP 异常或网络通信异常，携带结构化字段便于智能体解析。"""

    def __init__(
        self,
        message: str,
        *,
        status_code: int = 0,
        detail: Any = None,
        error_code: str | None = None,
        url: str = "",
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.detail = detail
        self.error_code = error_code
        self.url = url

    def to_dict(self) -> dict[str, Any]:
        """序列化为统一的 JSON 错误结构。"""
        return {
            "ok": False,
            "error": self.message,
            "status_code": self.status_code,
            "error_code": self.error_code,
            "detail": self.detail,
            "url": self.url,
        }


def encode_multipart(
    fields: dict[str, Any] | None = None,
    files: list[tuple[str, str | Path]] | None = None,
) -> tuple[bytes, str]:
    """将表单字段与本地文件路径编码为标准 multipart/form-data 请求体。"""
    boundary = f"----YingChuangCLI{uuid.uuid4().hex}"
    chunks: list[bytes] = []

    for key, value in (fields or {}).items():
        if value is None:
            continue
        values = value if isinstance(value, (list, tuple)) else [value]
        for item in values:
            if item is None:
                continue
            if isinstance(item, bool):
                text = "true" if item else "false"
            elif isinstance(item, (dict, list)):
                text = json.dumps(item, ensure_ascii=False)
            else:
                text = str(item)
            chunks.append(f"--{boundary}\r\n".encode("utf-8"))
            chunks.append(f'Content-Disposition: form-data; name="{key}"\r\n\r\n'.encode("utf-8"))
            chunks.append(text.encode("utf-8"))
            chunks.append(b"\r\n")

    for field_name, raw_path in files or []:
        path = Path(raw_path).expanduser()
        if not path.is_file():
            raise CliApiError(f"本地文件不存在: {path}", status_code=0)
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        data = path.read_bytes()
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(
            f'Content-Disposition: form-data; name="{field_name}"; filename="{path.name}"\r\n'.encode("utf-8")
        )
        chunks.append(f"Content-Type: {mime}\r\n\r\n".encode("utf-8"))
        chunks.append(data)
        chunks.append(b"\r\n")

    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


class YingChuangClient:
    """映创 API 统一 HTTP 客户端，封装鉴权、重试语义、上传与二进制下载。"""

    def __init__(self, config: CliConfig | None = None) -> None:
        self.config = config or CliConfig.load()

    def build_url(self, path: str, params: dict[str, Any] | None = None) -> str:
        """拼接服务端完整 URL 与查询参数。"""
        if path.startswith(("http://", "https://")):
            base = path
        else:
            normalized = path if path.startswith("/") else f"/{path}"
            base = f"{self.config.server_url.rstrip('/')}{normalized}"
        if not params:
            return base
        cleaned: list[tuple[str, str]] = []
        for k, v in params.items():
            if v is None or v == "":
                continue
            if isinstance(v, bool):
                cleaned.append((k, "true" if v else "false"))
            elif isinstance(v, (list, tuple)):
                for sub in v:
                    if sub is not None and sub != "":
                        cleaned.append((k, str(sub)))
            else:
                cleaned.append((k, str(v)))
        if not cleaned:
            return base
        sep = "&" if "?" in base else "?"
        return f"{base}{sep}{urllib.parse.urlencode(cleaned)}"

    def _headers(self, extra: dict[str, str] | None = None, *, auth: bool = True) -> dict[str, str]:
        """构造通用请求头，自动注入 API Key / JWT 与团队空间头。"""
        headers: dict[str, str] = {
            "Accept": "application/json",
            "User-Agent": "yingchuang-cli/1.0.0",
        }
        if auth and self.config.api_key:
            headers["Authorization"] = f"Bearer {self.config.api_key}"
        if self.config.team_id:
            headers["X-Team-Id"] = str(self.config.team_id)
        if extra:
            headers.update(extra)
        return headers

    def _parse_error(self, exc: urllib.error.HTTPError, url: str) -> CliApiError:
        """解析 FastAPI 返回的 JSON/文本错误详情。"""
        raw = b""
        try:
            raw = exc.read()
        except Exception:
            pass
        text = raw.decode("utf-8", errors="replace").strip()
        detail: Any = text or exc.reason
        message = f"HTTP {exc.code}: {exc.reason}"
        try:
            parsed = json.loads(text) if text else None
            if isinstance(parsed, dict) and "detail" in parsed:
                detail = parsed["detail"]
                if isinstance(detail, str):
                    message = detail
                elif isinstance(detail, list) and detail:
                    first = detail[0]
                    if isinstance(first, dict) and first.get("msg"):
                        message = str(first["msg"])
                else:
                    message = json.dumps(detail, ensure_ascii=False)
            elif parsed is not None:
                detail = parsed
        except ValueError:
            if text:
                message = text[:300]
        error_code = exc.headers.get("X-Error-Code") if exc.headers else None
        return CliApiError(
            message,
            status_code=int(exc.code),
            detail=detail,
            error_code=error_code,
            url=url,
        )

    def request_raw(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        form_fields: dict[str, Any] | None = None,
        files: list[tuple[str, str | Path]] | None = None,
        headers: dict[str, str] | None = None,
        auth: bool = True,
        timeout: float | None = None,
    ) -> tuple[bytes, dict[str, str], int]:
        """发送底层 HTTP 请求并返回原始字节、响应头与状态码。"""
        url = self.build_url(path, params=params)
        req_headers = self._headers(headers, auth=auth)
        data: bytes | None = None

        if form_fields is not None or files is not None:
            data, content_type = encode_multipart(form_fields, files)
            req_headers["Content-Type"] = content_type
        elif json_body is not None:
            data = json.dumps(json_body, ensure_ascii=False).encode("utf-8")
            req_headers["Content-Type"] = "application/json; charset=utf-8"

        req = urllib.request.Request(url=url, data=data, headers=req_headers, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=timeout or self.config.timeout) as resp:
                body = resp.read()
                resp_headers = {k.lower(): v for k, v in resp.headers.items()}
                return body, resp_headers, int(resp.status)
        except urllib.error.HTTPError as exc:
            raise self._parse_error(exc, url) from exc
        except urllib.error.URLError as exc:
            raise CliApiError(f"无法连接服务器 {url}: {exc.reason}", status_code=0, url=url) from exc
        except TimeoutError as exc:
            raise CliApiError(f"请求超时 ({timeout or self.config.timeout}s): {url}", status_code=0, url=url) from exc

    def request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        form_fields: dict[str, Any] | None = None,
        files: list[tuple[str, str | Path]] | None = None,
        headers: dict[str, str] | None = None,
        auth: bool = True,
        timeout: float | None = None,
    ) -> Any:
        """发送 HTTP 请求并自动解析 JSON 响应（非 JSON 时返回文本）。"""
        body, resp_headers, _ = self.request_raw(
            method,
            path,
            params=params,
            json_body=json_body,
            form_fields=form_fields,
            files=files,
            headers=headers,
            auth=auth,
            timeout=timeout,
        )
        if not body:
            return {"ok": True}
        content_type = resp_headers.get("content-type", "")
        text = body.decode("utf-8", errors="replace")
        if "json" in content_type or text.lstrip().startswith(("{", "[")):
            try:
                return json.loads(text)
            except ValueError:
                return {"text": text}
        return {"text": text}

    def get(self, path: str, *, params: dict[str, Any] | None = None, auth: bool = True) -> Any:
        return self.request("GET", path, params=params, auth=auth)

    def post(
        self,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        form_fields: dict[str, Any] | None = None,
        files: list[tuple[str, str | Path]] | None = None,
        auth: bool = True,
    ) -> Any:
        return self.request(
            "POST",
            path,
            params=params,
            json_body=json_body,
            form_fields=form_fields,
            files=files,
            auth=auth,
        )

    def put(
        self,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        form_fields: dict[str, Any] | None = None,
        files: list[tuple[str, str | Path]] | None = None,
        auth: bool = True,
    ) -> Any:
        return self.request(
            "PUT",
            path,
            params=params,
            json_body=json_body,
            form_fields=form_fields,
            files=files,
            auth=auth,
        )

    def patch(
        self,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        auth: bool = True,
    ) -> Any:
        return self.request("PATCH", path, params=params, json_body=json_body, auth=auth)

    def delete(self, path: str, *, params: dict[str, Any] | None = None, auth: bool = True) -> Any:
        return self.request("DELETE", path, params=params, auth=auth)

    def download(
        self,
        path_or_url: str,
        output_path: str | Path,
        *,
        method: str = "GET",
        params: dict[str, Any] | None = None,
        json_body: Any = None,
        auth: bool = True,
    ) -> dict[str, Any]:
        """下载服务端接口或静态资源 URL 到本地文件，返回保存路径与字节数。"""
        body, resp_headers, _ = self.request_raw(
            method,
            path_or_url,
            params=params,
            json_body=json_body,
            headers={"Accept": "*/*"},
            auth=auth,
        )
        dest = Path(output_path).expanduser()
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(body)
        return {
            "saved_to": str(dest.resolve()),
            "bytes": len(body),
            "content_type": resp_headers.get("content-type", "application/octet-stream"),
        }

    def poll_until(
        self,
        fetcher: Callable[[], Any],
        is_done: Callable[[Any], bool],
        *,
        interval: float = 3.0,
        timeout: float = 600.0,
        on_tick: Callable[[Any], None] | None = None,
    ) -> Any:
        """通用异步任务轮询器，直到满足结束条件或超时。"""
        deadline = time.monotonic() + max(1.0, timeout)
        while True:
            result = fetcher()
            if on_tick:
                on_tick(result)
            if is_done(result):
                return result
            if time.monotonic() >= deadline:
                raise CliApiError(f"等待任务完成超时（>{timeout:.0f}s）", detail=result)
            time.sleep(max(0.5, interval))
