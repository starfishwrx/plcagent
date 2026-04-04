[中文](README.md)

# PLCagent

## Overview

PLCagent is a Playwright-based automation scaffold for gongkong forum reply workflows. The current scope is the reply path: open a thread page, detect whether login is required, log in when needed, fill the reply editor, and optionally submit the reply.

The default entrypoint is `python -m plcagent.main`.

## Features

- Loads forum credentials and runtime settings from a local `.env`
- Opens the target thread page and checks whether login is required
- Logs in when necessary and returns to the original thread
- Fills the reply editor automatically
- Supports draft-only mode without submission
- Saves runtime screenshots to `artifacts/`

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

Then fill `.env` with:

```env
GONGKONG_USERNAME=your_username
GONGKONG_PASSWORD=your_password
HEADLESS=false
ARTIFACTS_DIR=./artifacts
```

## Configuration

The current configuration comes from `.env`:

- `GONGKONG_USERNAME`: forum username
- `GONGKONG_PASSWORD`: forum password
- `HEADLESS`: whether to run headless, accepts `true` or `false`
- `ARTIFACTS_DIR`: screenshot output directory, default `artifacts`

If required variables are missing, the program exits immediately and prints the missing keys.

## Usage

Draft only, without submitting:

```powershell
uv run python -m plcagent.main "<thread_url>" "<reply_content>"
```

Draft and submit:

```powershell
uv run python -m plcagent.main --submit "<thread_url>" "<reply_content>"
```

The command prints:

- the account being used
- whether drafting succeeded
- whether login was attempted
- whether the reply was submitted
- the final page URL
- the screenshot path

## API / Interfaces

This repository does not expose an HTTP API yet. Its public interfaces are the CLI and the internal Python modules:

- CLI entrypoint: `src/plcagent/main.py`
- Config loading: `src/plcagent/config.py`
- Forum automation client: `src/plcagent/forum_client.py`

The automation flow is:

1. open the target thread page
2. check whether login is required
3. log in and return to the thread if needed
4. locate the reply editor and inject content
5. submit only when `--submit` is present
6. save a screenshot

## Troubleshooting

- Missing environment variables: check that `.env` exists and includes the forum username and password.
- Login does not return to the thread: confirm the forum login redirect behavior has not changed.
- Reply editor not found: the page structure may have changed, so inspect the screenshots under `artifacts/`.
- Submission fails: run without `--submit` first to verify the draft path, then inspect the current page structure.
- Browser launch fails: rerun `uv run playwright install chromium`.

## License / Notes

- Credentials should remain local in `.env` and should never be committed.
- The current implementation focuses on making the reply flow reliable before expanding to more complex forum actions.
- Any automated submission should be used only within the target site's rules.
