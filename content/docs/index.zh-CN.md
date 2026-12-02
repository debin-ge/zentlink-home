---
title: 快速上手
description: 安装 Zentlink，随时随地运行编程 Agent。
nav: 快速上手
---

# 快速上手 {#getting-started}

Zentlink 是一个 Agent 开发环境，用于运行编程 Agent、编辑文件、审查改动和测试你的工作。Agent 运行在你的机器上；桌面端、移动端、网页端和 CLI 客户端让你随时随地工作。在下面选择安装方式。

## 桌面应用（推荐） {#desktop-app-recommended}

从 [zentic.sh/download](https://zentic.sh/download)下载。打开即可使用。

桌面应用自带 daemon 并会自动启动它，无需单独安装。首次启动时你会看到一个简短的启动画面，之后在手机上通过 **设置 → 你的主机 → 配对设备** 连接。

## 接下来 {#where-next}

- [运行并行任务](/docs/parallel-development)：在桌面应用中使用独立的 worktree、审查 diff 并测试改动。
- [连接](/docs/connectivity)：通过中继或 Tailscale 连接。
- [工作区](/docs/workspaces)：Zentlink 所围绕的项目、工作区和会话模型。
- [Provider](/docs/providers)：什么是 Provider，以及 Zentlink 如何封装现有 CLI。
- [编排](/docs/orchestration)：让一个 Agent 把工作委派给其他 Provider 和模型。
- [插件](/docs/plugins)：添加受信任的本地界面、侧边栏操作、daemon 行为和 Composer 附件。
- [自托管网页界面](/docs/web-ui)：从你自己的 daemon 提供浏览器应用。

## 前置条件 {#prerequisites}

Zentlink 管理其他 Agent，本身并不附带 Agent。要让它发挥作用，请先自行安装至少一个 Provider CLI，并确认它能使用你的凭据正常工作。完整列表见[支持的 Provider](/docs/supported-providers)。

