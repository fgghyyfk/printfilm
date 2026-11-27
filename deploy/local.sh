#!/bin/sh
# 在任意目录管理本机 PRINTFILM 容器。
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
exec docker compose --env-file deploy/.env.docker -f docker-compose.full.yml -f docker-compose.local.yml "$@"
