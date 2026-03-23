# PLCagent

PLCagent is a Playwright-based automation repo for gongkong/gkong forum reply workflows. The repository now has two operator-facing paths:

- Python CLI: better for OpenClaw or scripted runs
- Node local GUI in `gui/`: better for manual local execution with a simple browser form

## What Is In This Repo

- `src/plcagent/`: Python automation scaffold for agent-driven runs
- `skills/plcagent/SKILL.md`: workspace-ready OpenClaw skill folder
- `gui/reply.js`: Node CLI wrapper for the local reply flow
- `gui/server.js` + `gui/public/`: local GUI version

## Quick Setup

### Python / OpenClaw path

```bash
uv sync
uv run playwright install chromium
cp .env.example .env
```

Fill in `.env` with your local credentials:

```env
GONGKONG_USERNAME=your_username
GONGKONG_PASSWORD=your_password
HEADLESS=false
ARTIFACTS_DIR=./artifacts
```

### Node local GUI path

```bash
cd gui
npm install
npx playwright install chromium
```

If you prefer env vars instead of typing credentials into the GUI every time, you can also set:

```bash
set GONGKONG_USERNAME=your_username
set GONGKONG_PASSWORD=your_password
```

Windows PowerShell:

```powershell
$env:GONGKONG_USERNAME="your_username"
$env:GONGKONG_PASSWORD="your_password"
```

## Usage

### Python CLI

Draft only:

```bash
uv run python -m plcagent.main "帖子URL" "回复内容"
```

Draft and submit:

```bash
uv run python -m plcagent.main --submit "帖子URL" "回复内容"
```

### Node CLI

Draft only:

```bash
cd gui
node reply.js --post 507427 --content "你好，这里是回复内容"
```

Draft and submit:

```bash
cd gui
node reply.js --post 507427 --content "你好，这里是回复内容" --submit
```

### Local GUI

```bash
cd gui
npm run gui
```

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000), fill in the account, post ID, and reply content, and choose whether to auto-submit.

Screenshots are written to `artifacts/`.

## OpenClaw Beginner Steps

These steps follow the official OpenClaw install and skills flow:

1. Install OpenClaw with Node 22.16+ or Node 24 preferred, then run `openclaw onboard --install-daemon`.
2. Clone this repository into the workspace you want OpenClaw to use.
3. Put the skill folder into your OpenClaw workspace as `<workspace>/skills/plcagent/SKILL.md`, or keep this repo itself inside that workspace and copy `skills/plcagent/`.
4. Start a new session so the workspace skill is reloaded.
5. Verify the skill is visible with `openclaw skills list`.
6. Run a first test such as `openclaw agent --message "用 plcagent 帮我草拟一个工控网论坛回复，不要提交"` and check the screenshots/artifacts it returns.

Useful official references:

- OpenClaw GitHub: [github.com/openclaw/openclaw](https://github.com/openclaw/openclaw)
- Onboarding CLI: [docs.openclaw.ai/start/wizard](https://docs.openclaw.ai/start/wizard)
- Skills loading: [docs.openclaw.ai/skills](https://docs.openclaw.ai/skills)
- Skills CLI: [docs.openclaw.ai/cli/skills](https://docs.openclaw.ai/cli/skills)
- ClawHub registry: [docs.openclaw.ai/clawhub](https://docs.openclaw.ai/clawhub)

## Project Layout

```text
plcagent/
├── .env.example
├── project_brief.md
├── pyproject.toml
├── gui/
│   ├── package.json
│   ├── reply.js
│   ├── server.js
│   └── public/
├── skills/
│   └── plcagent/
│       └── SKILL.md
├── src/
│   └── plcagent/
└── tests/
```

## Notes

- Credentials stay local and should not be committed.
- The Python flow currently targets OpenClaw/script usage.
- The GUI path is intended for local operators who want a visible form and screenshot feedback.
