"""CLI 工具包清单加载、动态 ZIP 打包与跨平台一键安装脚本生成服务。"""

from __future__ import annotations

import importlib.util
import io
import json
import sys
import zipfile
from pathlib import Path
from typing import Any

from app.services.api_keys import AVAILABLE_SCOPES


def locate_cli_root() -> Path | None:
    """定位仓库内的 cli/ 目录，兼容本机开发与容器挂载路径。"""
    here = Path(__file__).resolve()
    candidates = [
        here.parents[3] / "cli",  # <repo>/cli
        here.parents[2] / "cli",  # backend/cli
        here.parents[1] / "data" / "cli",  # backend/app/data/cli
        Path("/app/cli"),
    ]
    for path in candidates:
        if (path / "yingchuang_cli" / "registry.py").is_file():
            return path
    return None


def _load_cli_registry():
    """按路径导入 yingchuang_cli.registry 模块，保证后端与 CLI 清单单一真相源。"""
    cli_root = locate_cli_root()
    if cli_root is None:
        return None
    cli_str = str(cli_root)
    if cli_str not in sys.path:
        sys.path.insert(0, cli_str)
    import yingchuang_cli.registry as registry  # type: ignore[import-not-found]

    return registry


def get_cli_manifest(server_url: str) -> dict[str, Any]:
    """返回完整 CLI 工具类清单、模块权限与下载/安装地址。"""
    base = server_url.rstrip("/")
    registry = _load_cli_registry()
    if registry is not None:
        manifest = registry.build_manifest(server_url=base)
    else:
        manifest = {
            "name": "yingchuang-cli",
            "command": "yc",
            "aliases": ["yingchuang", "printfilm"],
            "version": "1.0.0",
            "python_requires": ">=3.9",
            "zero_dependencies": True,
            "server_url": base,
            "module_count": 0,
            "action_count": 0,
            "modules": [],
        }

    return {
        **manifest,
        "scopes": list(AVAILABLE_SCOPES),
        "downloads": {
            "bundle_zip": f"{base}/api/cli/download/bundle",
            "skill_md": f"{base}/api/cli/skill?download=1",
            "install_sh": f"{base}/api/cli/install.sh",
            "install_ps1": f"{base}/api/cli/install.ps1",
        },
    }


def get_cli_skill_markdown(server_url: str) -> str:
    """生成指向当前服务器地址的标准智能体 SKILL.md 文档。"""
    base = server_url.rstrip("/")
    registry = _load_cli_registry()
    if registry is not None:
        return registry.render_skill_markdown(server_url=base)
    return f"# 映创 CLI\n\n请配置 `YINGCHUANG_API_URL={base}` 并运行 `yc --help`。\n"


def build_cli_bundle_zip(server_url: str) -> tuple[bytes, str]:
    """动态将 cli/ 目录打包为可即下即用的 ZIP 压缩包，并附带预置服务端地址的 SKILL.md 与配置样例。"""
    cli_root = locate_cli_root()
    if cli_root is None:
        raise FileNotFoundError("服务端未找到 CLI 工具包目录")

    manifest = get_cli_manifest(server_url)
    version = str(manifest.get("version") or "1.0.0")
    root_folder = f"yingchuang-cli-{version}"
    skill_md = get_cli_skill_markdown(server_url)

    skip_parts = {"__pycache__", ".pytest_cache", ".mypy_cache", "dist", "build", ".egg-info"}
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(cli_root.rglob("*")):
            if not file_path.is_file():
                continue
            rel = file_path.relative_to(cli_root)
            if any(part in skip_parts or part.endswith(".egg-info") for part in rel.parts):
                continue
            if rel.suffix in {".pyc", ".pyo"} or rel.name == ".DS_Store":
                continue
            arcname = f"{root_folder}/{rel.as_posix()}"
            if rel.as_posix() == "SKILL.md":
                zf.writestr(arcname, skill_md.encode("utf-8"))
                continue
            info = zipfile.ZipInfo(arcname)
            info.compress_type = zipfile.ZIP_DEFLATED
            # 保留可执行脚本权限（如 yc）
            mode = 0o755 if rel.as_posix() == "yc" else 0o644
            info.external_attr = (mode & 0xFFFF) << 16
            zf.writestr(info, file_path.read_bytes())

        example_cfg = {
            "server_url": server_url.rstrip("/"),
            "api_key": "yc_live_REPLACE_WITH_YOUR_API_KEY",
            "team_id": "",
            "timeout": 120.0,
        }
        zf.writestr(
            f"{root_folder}/config.example.json",
            (json.dumps(example_cfg, ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        )
        zf.writestr(
            f"{root_folder}/tools-manifest.json",
            (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        )

    return buf.getvalue(), f"{root_folder}.zip"


def render_install_sh(server_url: str) -> str:
    """生成适用于 macOS / Linux 的零依赖一键安装脚本。"""
    base = server_url.rstrip("/")
    return f"""#!/usr/bin/env sh
set -eu

SERVER_URL="${{YINGCHUANG_API_URL:-{base}}}"
INSTALL_DIR="${{HOME}}/.local/lib/yingchuang-cli"
BIN_DIR="${{HOME}}/.local/bin"
TMP_ZIP="$(mktemp -t yingchuang-cli.XXXXXX.zip)"

cleanup() {{
  rm -f "$TMP_ZIP"
}}
trap cleanup EXIT

if ! command -v python3 >/dev/null 2>&1; then
  echo "错误：未检测到 python3（需要 Python 3.9+）。请先安装 Python 3。" >&2
  exit 1
fi

echo "==> 正在从 $SERVER_URL 下载映创 CLI 工具包..."
curl -fsSL "$SERVER_URL/api/cli/download/bundle" -o "$TMP_ZIP"

mkdir -p "$INSTALL_DIR" "$BIN_DIR"
python3 - "$TMP_ZIP" "$INSTALL_DIR" <<'PY'
import shutil, sys, zipfile
from pathlib import Path

zip_path = Path(sys.argv[1])
dest = Path(sys.argv[2])
if dest.exists():
    shutil.rmtree(dest)
dest.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(zip_path) as zf:
    top_names = {{p.split("/", 1)[0] for p in zf.namelist() if "/" in p}}
    strip_prefix = next(iter(top_names)) + "/" if len(top_names) == 1 else ""
    for member in zf.infolist():
        if member.is_dir():
            continue
        rel = member.filename[len(strip_prefix):] if strip_prefix and member.filename.startswith(strip_prefix) else member.filename
        if not rel or ".." in Path(rel).parts:
            continue
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(zf.read(member.filename))
PY

chmod +x "$INSTALL_DIR/yc"
ln -sf "$INSTALL_DIR/yc" "$BIN_DIR/yc"
ln -sf "$INSTALL_DIR/yc" "$BIN_DIR/yingchuang"

if [ -n "${{YINGCHUANG_API_KEY:-}}" ]; then
  "$BIN_DIR/yc" account config-set --server-url "$SERVER_URL" --api-key "$YINGCHUANG_API_KEY" >/dev/null
else
  "$BIN_DIR/yc" account config-set --server-url "$SERVER_URL" >/dev/null
fi

echo "✅ 安装完成！命令路径：$BIN_DIR/yc"
case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *)
    echo "提示：请将 $BIN_DIR 加入 PATH（例如写入 ~/.zshrc 或 ~/.bashrc）："
    echo '  export PATH="$HOME/.local/bin:$PATH"'
    ;;
esac
echo "下一步：运行 'yc account test' 验证连通性，或 'yc skill --install claude' 为智能体安装技能。"
"""


def render_install_ps1(server_url: str) -> str:
    """生成适用于 Windows PowerShell 的零依赖一键安装脚本。"""
    base = server_url.rstrip("/")
    return f"""$ErrorActionPreference = "Stop"
$ServerUrl = if ($env:YINGCHUANG_API_URL) {{ $env:YINGCHUANG_API_URL }} else {{ "{base}" }}
$InstallDir = Join-Path $HOME ".yingchuang\\cli"
$BinDir = Join-Path $HOME ".yingchuang\\bin"
$TmpZip = Join-Path ([System.IO.Path]::GetTempPath()) ("yingchuang-cli-" + [guid]::NewGuid().ToString("N") + ".zip")

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {{
  Write-Error "未检测到 python（需要 Python 3.9+），请先安装 Python 3。"
  exit 1
}}

Write-Host "==> 正在从 $ServerUrl 下载映创 CLI 工具包..."
Invoke-WebRequest -Uri "$ServerUrl/api/cli/download/bundle" -OutFile $TmpZip

if (Test-Path $InstallDir) {{ Remove-Item -Recurse -Force $InstallDir }}
New-Item -ItemType Directory -Force -Path $InstallDir, $BinDir | Out-Null
$ExtractTmp = Join-Path ([System.IO.Path]::GetTempPath()) ("yingchuang-extract-" + [guid]::NewGuid().ToString("N"))
Expand-Archive -Path $TmpZip -DestinationPath $ExtractTmp -Force
$SubDir = Get-ChildItem -Path $ExtractTmp -Directory | Select-Object -First 1
if ($SubDir) {{
  Copy-Item -Path (Join-Path $SubDir.FullName "*") -Destination $InstallDir -Recurse -Force
}} else {{
  Copy-Item -Path (Join-Path $ExtractTmp "*") -Destination $InstallDir -Recurse -Force
}}
Remove-Item -Force $TmpZip
Remove-Item -Recurse -Force $ExtractTmp

$CmdShim = "@echo off`r`npython `"$InstallDir\\yc`" %*`r`n"
Set-Content -Path (Join-Path $BinDir "yc.cmd") -Value $CmdShim -Encoding ASCII
Set-Content -Path (Join-Path $BinDir "yingchuang.cmd") -Value $CmdShim -Encoding ASCII

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not ($UserPath -split ";" | Where-Object {{ $_ -eq $BinDir }})) {{
  [Environment]::SetEnvironmentVariable("Path", "$UserPath;$BinDir", "User")
  $env:Path = "$env:Path;$BinDir"
}}

if ($env:YINGCHUANG_API_KEY) {{
  & python "$InstallDir\\yc" account config-set --server-url $ServerUrl --api-key $env:YINGCHUANG_API_KEY | Out-Null
}} else {{
  & python "$InstallDir\\yc" account config-set --server-url $ServerUrl | Out-Null
}}

Write-Host "✅ 安装完成！请新开终端后运行 yc account test 验证连通性。"
"""
