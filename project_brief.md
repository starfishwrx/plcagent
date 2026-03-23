# PLCagent Project Brief

## One-line Definition

PLCagent is an OpenCode/OpenClaw-friendly browser automation skill for gongkong forum posting and reply workflows.

## Target Flow

- Open a target forum page
- Reuse locally configured credentials
- Handle login when needed
- Fill title, body, or reply content automatically
- Save artifacts for debugging
- Optionally submit the form

## Why This Exists

- The core value is workflow integration, not raw model output
- The first milestone is a reliable browser loop, not full autonomy
- A working draft flow reduces risk before adding more automation

## Current Milestone

- Reply page detection works
- Rich text reply editor filling works
- Local `--submit` mode is wired in
- Screenshots are saved for inspection
- A local browser GUI entrypoint is available for manual operators

## Next Milestones

1. Stabilize login detection across more page states
2. Add thread creation flow with `bid`, title, and body
3. Add selector validation and better failure diagnostics
4. Package the workflow as a reusable skill entrypoint
5. Unify the Python agent flow and the local GUI flow behind one tested automation core
