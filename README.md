# web-game-log-server

`web-game-log-server` is a local debug logging pattern for browser game repositories.

It helps a game repo store structured gameplay logs in local files so debugging can rely on event evidence instead of guesswork.

This is especially useful for code agents. Agents often have a hard time observing fast frame-by-frame changes directly from a running game, especially for physics, collision timing, and AI decision trees.

Local structured logs make it easier to compare runs and check whether behavior matches the intended game design.

## Tested scope

This skill is currently tested only with:
- Codex
- Phaser

Other JS/TS browser game stacks may fit this pattern, but they are not verified here yet.

## What it is for

- capture structured gameplay events locally
- debug actors, enemies, collisions, scoring, and state transitions
- compare local run results against expected gameplay behavior
- keep debug logs owned by the current repository
- JSONL debug logs under `<repo-root>/output/debug/`
- a browser-side batch log client template
- a Node/Express log server template
- simple health and ingest endpoints
- local port fallback when the default port is busy

## Repository layout

This directory contains:

- `SKILL.md`: Codex skill instructions
- `references/log-server.md`: implementation reference
- `templates/browser-batch-log-client.ts`: browser client starter
- `templates/node-express-log-server.ts`: local server starter

## Standard convention

The default convention for a target game repository is:

- log output directory: `<repo-root>/output/debug/`
- file format: newline-delimited JSON (`.jsonl`)
- health endpoint: `GET /health`
- ingest endpoint: `POST /debug/log`
- preferred default port: `3002`

Each repository should own its own local log server.

## How to use in a game repository

1. Copy or adapt the templates from this skill into the target repository.
2. Ensure the target repository has an `output/debug/` directory.
3. Install the required server-side packages in that repository.
4. Start the local log server from the repository root.
5. Wire the game client to send structured records to the server.
6. Enable client logging only in local debug sessions.
7. Inspect the newest `.jsonl` file in `output/debug/` during debugging.

## Required packages

For the included Node/Express TypeScript server template, the expected packages are:

Runtime:
- `express`

Typical TypeScript development dependencies:
- `typescript`
- `tsx` or the repository's existing TS runner
- `@types/express`
- `@types/node`

If the target repository already has a working backend or TypeScript toolchain, adapt the template instead of duplicating tooling.

## Debug URL options

The browser client template is designed to keep logging off by default.

Example debug URL options:

- `?enablelog=1`
- `?enablelog=1&logport=3003`

This keeps production behavior separated from local debugging behavior.

## GitHub notes

- commit the logging source code if it is a real development tool for the project
- ignore generated runtime logs and artifacts
- do not treat the server source as disposable unless the repository owner wants a temporary local-only tool

Typical ignore entries:

- `output/debug/`
- `*.jsonl`
- `*.log`

## Limitations

- not intended as production infrastructure
- not intended as a multi-repository shared service
