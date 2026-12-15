"""允许通过 `python3 -m yingchuang_cli` 直接运行映创 CLI。"""

from .main import main

if __name__ == "__main__":
    raise SystemExit(main())
