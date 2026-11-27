# 本机部署

本目录配置用于 Apple Silicon 本机源码构建。用户端、管理端、API 只监听 127.0.0.1；PostgreSQL 和 Redis 仅在 Docker 内部通信，避免与其他项目端口冲突。

在仓库根目录运行：

```sh
./deploy/local.sh up -d --build   # 首次构建、启动或更新源码后重建
./deploy/local.sh up -d           # 启动
./deploy/local.sh ps              # 状态
./deploy/local.sh logs -f api     # API 日志
./deploy/local.sh down            # 停止，保留数据库与媒体卷
```

- 用户端：http://localhost:8080
- 管理后台：http://localhost:8081
- API 文档：http://localhost:8000/docs

当前为 `ARK_MOCK=true`，仅用于本地体验，不代表真实 AI 生图/生视频已接通。数据库密码与 SECRET_KEY 已随机生成，保存在被 Git 忽略的 `deploy/.env.docker`（权限 600）。计费关闭。

首次使用在用户端 `/auth` 注册。需要管理员时，将已注册邮箱加入 `deploy/.env.docker` 的 `ADMIN_BOOTSTRAP_EMAILS`，再运行 `./deploy/local.sh up -d --force-recreate api`。

真实生成需按仓库 README 配置 TokenFree Key，并将 `ARK_MOCK=false`，然后重建 API 容器。不要将 Key 发到聊天或提交到 Git。
