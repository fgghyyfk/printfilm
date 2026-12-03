"""批量预热小学数学 3D 动画课老师配音（36 集 / 216 幕），已缓存的幕直接跳过。

用法（在 backend/ 下或容器 /app 内）：
    python scripts/prewarm_math_audio.py                    # 全量，默认并发 4
    python scripts/prewarm_math_audio.py --grade 3          # 只预热三年级
    python scripts/prewarm_math_audio.py --course g1_01_make10 --concurrency 2
存在失败时退出码为 1，可直接重跑补齐（成功的幕已落盘缓存）。
"""

from __future__ import annotations

import argparse
import asyncio
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services.threejs_studio.math_curriculum import (  # noqa: E402
    MATH_COURSES,
    ensure_scene_audio,
    get_course_audio_manifest,
)


def parse_args() -> argparse.Namespace:
    """解析命令行参数。"""
    parser = argparse.ArgumentParser(description="批量预热数学课老师配音")
    parser.add_argument("--concurrency", type=int, default=4, help="同时合成的幕数（默认 4）")
    parser.add_argument("--grade", type=int, choices=range(1, 7), help="只预热某个年级 1~6")
    parser.add_argument("--course", help="只预热指定课程 ID")
    return parser.parse_args()


def collect_jobs(grade: int | None, course_id: str | None) -> tuple[list[tuple[str, int]], int]:
    """按筛选条件列出待合成的 (course_id, scene_idx)，并返回已缓存跳过的幕数。"""
    jobs: list[tuple[str, int]] = []
    skipped = 0
    for course in MATH_COURSES:
        if grade is not None and course["grade"] != grade:
            continue
        if course_id and course["id"] != course_id:
            continue
        for scene in get_course_audio_manifest(course["id"])["scenes"]:
            if scene["ready"]:
                skipped += 1
            else:
                jobs.append((course["id"], scene["scene_idx"]))
    return jobs, skipped


async def run(args: argparse.Namespace) -> int:
    """并发合成全部待预热幕，实时打印进度与最终统计，返回退出码。"""
    if args.course and not any(c["id"] == args.course for c in MATH_COURSES):
        print(f"课程不存在：{args.course}")
        return 1
    jobs, skipped = collect_jobs(args.grade, args.course)
    total = len(jobs)
    print(f"待合成 {total} 幕，已缓存跳过 {skipped} 幕，并发 {args.concurrency}")
    sem = asyncio.Semaphore(max(1, args.concurrency))
    done = ok = 0
    failures: list[str] = []
    started = time.monotonic()

    async def one(course_id: str, scene_idx: int) -> None:
        """合成单幕并打印进度。"""
        nonlocal done, ok
        async with sem:
            try:
                data = await ensure_scene_audio(course_id, scene_idx)
                ok += 1
                msg = f"{data['duration']:.2f} s"
            except Exception as exc:  # noqa: BLE001 - 预热脚本需继续处理其余幕
                failures.append(f"{course_id} scene {scene_idx}: {exc}")
                msg = f"失败：{exc}"
            done += 1
            print(f"[{done}/{total}] {course_id} scene {scene_idx} -> {msg}", flush=True)

    await asyncio.gather(*(one(cid, idx) for cid, idx in jobs))
    print(f"完成：成功 {ok}，跳过 {skipped}，失败 {len(failures)}，耗时 {time.monotonic() - started:.1f} 秒")
    for line in failures:
        print(f"  ✗ {line}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(run(parse_args())))
