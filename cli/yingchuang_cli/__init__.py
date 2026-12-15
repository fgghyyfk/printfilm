"""映创 YingChuang CLI 工具类库与智能体集成包（零第三方依赖，Python 3.9+）。"""

from __future__ import annotations

__version__ = "1.0.0"
__all__ = ["__version__", "CliConfig", "YingChuangClient", "CliApiError"]

from .client import CliApiError, YingChuangClient
from .config import CliConfig
