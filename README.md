[English](README.en.md)

# PLCagent

## Overview

PLCagent 是一个基于 Playwright 的工控论坛自动化脚手架，当前聚焦回帖流程：打开帖子页、判断是否需要登录、必要时自动登录、塦充回复内容，并按需提交。

默认入口是 `python -m plcagent.main`。

## Features

- 从本地 `.env` 读取论坛账号和运行参数
- 打开目标帖子页并检测是否需要登录
- 必要时跳转登录并返回原帖子页
- 自动填写回复编辑器内容
- 支持只起茉，不提交
- 运行时自动保存截图到 `artifacts/`

## Project Structure

```text
plcagent/
├── src/plcagent/
│   ├── main.py
│   ├── config.py
│   └── forum_client.py
├── tests/
├── prompts/
├── skill/
├── artifacts/
├── .env.example
├── pyproject.toml
└── README.md
```

## Quick Start

```powershell
uv sync
uv run playwright install chromium
Copy-Item .env.example .env
```

然后在 `.env` 中塦写：

```env
GONGKONG_USERNAME=your_username
GONGKONG_PASSWORD=your_password
HEADLESS=false
ARTIFACTS_DIR=./artifacts
```

## Configuration

当前配置来自 `.env`：

- `GONGKONG_USERNAME`：论坛用户名
- `GONGKONG_PASSWORD`：论坛密码
- `HEADLESS`：是否无头运行，支持 `true` 或 `false`
- `ARTIFACTS_DIR`：截图输出目录，默认 `artifacts`

如果缺少必填变量，程序会直接退出并打印缺失项。

## Usage

只起草，不提交：

```powershell
uv run python -m plcagent.main "<thread_url>" "<reply_content>"
```

起草后直接提交：

```powershell
uv run python -m plcagent.main --submit "<thread_url>" "<reply_content>"
```

命令执行后会输出：

- 使用的账号
- 是否成功起草
- 是否尝试过登录
- 是否已提交
- 最终页面 URL
- 截图路径

## API / Interfaces

这个仓库当前没有 HTTP API，对外接口主要是命令行和内部 Python 模块：

- CLI 入口：`src/plcagent/main.py`
- 配置加载：`src/plcagent/config.py`
- 论坛交互：`src/plcagent/forum_client.py`

自动化流程包含这些步骤：

1. 打开目标帖子页
2. 检查是否已登录
3. 必要时跳转登录页并回到帖子页
4. 定位回复编辑器并写入内容
5. 视 `--submit` 是否存在来决定是否点击提交
6. 保存截图

## Troubleshooting

- 提示缺少环境变量：检查 `.env` 是否存在，并确认账号密码已填写。
- 登录后没有回到帖子页：确认论坛登录页跳转规则没有变化。
- 找不到回复框：页面结构可能已变更，先查看 `artifacts/` 里的截图。
- 提交失败：先不带 `--submit` 运行，确认起茉程正常，再检查论坛页面结构。
- 浏览器启动失败：重新执行 `uv run playwright install chromium`。

## License / Notes

- 账号密码只保存在本地 `.env`，不要提交到仓库。
- 当前实现优先保证回帖流程可跑通，尚未覆盖更复杂的论坛交互场景。
- 任何自动化提交动作都应先确认符合目标站点规则。
