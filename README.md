# PLCagent

PLCagent is a Playwright-based automation scaffold for gongkong forum workflows.

## Current Scope

- Load credentials from a local `.env`
- Open a target thread page
- Detect whether the reply editor requires login
- Log in when needed
- Fill the reply editor with provided content
- Optionally click submit
- Save screenshots to `artifacts/`

## Setup

```bash
uv sync
uv run playwright install chromium
cp .env.example .env
```

Then fill in `.env` with your local credentials.

## Usage

Draft only:

```bash
uv run python -m plcagent.main "帖子URL" "回复内容"
```

Draft and submit:

```bash
uv run python -m plcagent.main --submit "帖子URL" "回复内容"
```

## Project Layout

```text
plcagent/
├── .env.example
├── project_brief.md
├── pyproject.toml
├── skill/
│   └── plcagent_skill.md
├── src/
│   └── plcagent/
└── tests/
```

## Notes

- Credentials stay local in `.env`
- Runtime screenshots are written to `artifacts/`
- The current implementation focuses on the reply flow first
