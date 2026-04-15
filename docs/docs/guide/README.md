## What is XXCTF
An adaptable competition platform

XXCTF 是一个面向训练赛、教学赛与小型攻防演练场景的竞赛平台。仓库内包含题目管理、排行榜、通知、队伍模式，以及容器实例型题目扩展能力。

## Quick Start

```bash
git clone <your-repository-url>
cd <project-directory>
docker compose -f single.yml up --build
```

默认通过 `http://127.0.0.1:8000/` 访问平台。
本地开发编排不包含 Nginx，也不提供 HTTPS 与域名入口；宿主机 `80` 端口保留给 FRP 相关插件调试。

## Plugins

- [容器实例插件](./container-runtime.md)

## Architecture
![](./imgs/platform-architecture.png)

## Feature Snapshot

- 题目、用户、队伍与通知的基础平台能力
- 容器实例型题目扩展与动态环境入口
- FRP 调试网络与本地开发编排
- 可替换的主题与静态资源目录

## Preview

**平台首页**

![](./imgs/platform-home.png)

**题目页**

![](./imgs/platform-challenges.png)

## Project Vision

该平台面向网络安全教学、训练营与内部比赛场景，目标是提供一套易部署、易维护、可扩展的竞赛基础设施。

平台支持将线上解题、容器实例和赛时资源管理整合进统一入口，降低比赛组织与环境交付成本。

## Feedback

若在使用过程中发现问题，欢迎整理复现步骤、环境信息和日志后提交 Issue。

## License Notice

本仓库保留原始开源组件的许可证与必要 notices。实际授权与归属信息请以仓库内的 `LICENSE` 及相关第三方说明为准。
