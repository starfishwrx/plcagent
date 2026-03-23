# Skill: PLCagent

## When to Use

- You need to automate gongkong forum posting or reply workflows
- You already have a valid account and local credentials
- You want a reusable browser automation layer that can be wrapped by OpenCode or OpenClaw

## Inputs

- `thread_url` or `bid`
- `title`
- `content`
- `submit`

## Preconditions

- Local `.env` is configured
- The target account satisfies the site's login requirements
- The operator is responsible for the final content being sent

## Workflow

1. Open the target page
2. Detect whether login is required
3. Fill credentials if needed
4. Locate the editor
5. Fill the content
6. Save a screenshot
7. Optionally submit and return the final URL

## Constraints

- Credentials are kept local and are never committed
- Failures should always leave behind a screenshot for debugging
- The current implementation focuses on reply flow first
