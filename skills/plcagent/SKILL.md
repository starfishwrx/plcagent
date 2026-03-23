---
name: plcagent
description: Browser automation skill for drafting or submitting replies on the gongkong/gkong forum.
---

# PLCagent Skill

Use this skill when the user wants to reply to a gongkong or gkong forum thread with browser automation.

## Preconditions

- The local workspace contains this repository.
- `.env` is configured with local forum credentials if the command path needs them.
- The operator is responsible for the final content and whether it should be submitted.

## Inputs

- `thread_url` or forum post ID
- reply `content`
- whether to `submit`

## Workflow

1. Validate whether the task should draft only or submit.
2. Use the local automation entrypoint instead of hand-driving the browser.
3. Prefer the Python CLI for agent runs:
   `uv run python -m plcagent.main "帖子URL" "回复内容"`
4. If the user specifically wants the local GUI, start it with:
   `cd gui && npm run gui`
5. Save screenshots and report the final URL or failure.

## Constraints

- Keep credentials local and out of prompts.
- Prefer draft-only mode unless the user explicitly asks to submit.
- If automation fails, include the screenshot path in the response.
