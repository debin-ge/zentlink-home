---
title: Getting started
description: Install Zentlink and start running coding agents from anywhere.
nav: Getting started
order: 1
category: Getting started
---

# Getting started

Zentlink is an agentic development environment for running coding agents, editing files, reviewing changes, and testing your work. Agents run on your machines; desktop, mobile, web, and CLI clients let you work from anywhere. Choose how to install it below.

## Desktop app (recommended)

Download from [zentic.sh/download](https://zentic.sh/download). Open it and you're done.

The desktop app bundles its own daemon and starts it automatically, no separate install required. On first launch you'll see a brief startup screen, then connect from your phone using **Settings → your host → Pair Device**.

## Where next

- [Run parallel tasks](/docs/parallel-development), use separate worktrees, review diffs, and test changes in the desktop app.
- [Connectivity](/docs/connectivity), connect through the relay or Tailscale.
- [Workspaces](/docs/workspaces), the project, workspace, and session model Zentlink is built around.
- [Providers](/docs/providers), what a provider is and how Zentlink wraps existing CLIs.
- [Orchestration](/docs/orchestration), let one agent delegate work to other providers and models.
- [Plugins](/docs/plugins), add trusted local surfaces, sidebar actions, daemon behavior, and composer attachments.
- [Self-hosting the web UI](/docs/web-ui), serve the browser app from your own daemon.

## Prerequisites

Zentlink manages other agents, it doesn't ship one. Before it's useful, install at least one provider CLI yourself and make sure it works with your credentials. See [Supported providers](/docs/supported-providers) for the full list.

