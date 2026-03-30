---
name: "web-game-log-server"
description: "Use when a browser game repository needs a repo-local gameplay log server, structured JSONL logs in output/debug, URL-gated client logging, or evidence-driven debugging for actors, enemies, collisions, scoring, routes, and state transitions. Applies to Phaser and other JS/TS web game projects."
---

# Web Game Log Server

Use this skill when a browser game repository needs a reusable local gameplay log pipeline.

This skill is intentionally scoped to:
- JS/TS browser game projects
- one repository at a time
- one repo-local log server per project

It applies to:
- Phaser
- Pixi
- Three.js browser games
- custom canvas games
- other JS/TS browser game projects with a local Node-based dev workflow

It does **not** assume one shared server for many repositories.

## Standard convention

For the current repository:
- structured logs belong under `<repo-root>/output/debug/`
- logs should be stored as newline-delimited JSON (`.jsonl`)
- use one file per session, match, replay, or run
- expose a simple health endpoint
- expose a simple ingest endpoint

Default expectations:
- log directory: `<repo-root>/output/debug/`
- health endpoint: `/health`
- ingest endpoint: `/debug/log` or `/debug/battle-log`
- preferred default port: `3002`

## Included templates

This skill includes reusable starter templates derived from a working JS/TS browser game implementation:
- `templates/node-express-log-server.ts`
- `templates/browser-batch-log-client.ts`

Use these as the default starting point unless the repository already has a better standardized implementation.

## Required packages

For the included Node/Express TypeScript server template, install:

Runtime:
- `express`

Typical TypeScript dev dependencies:
- `typescript`
- `tsx` or another TS runner already used by the repo
- `@types/express`
- `@types/node`

If the repository already has a working Node + TypeScript server toolchain, reuse that toolchain instead of installing duplicates.

## Production note

This log server is a local dev/debug tool.

- do not make production builds depend on it
- keep client logging disabled by default
- enable it only in local debug or explicitly gated environments

## Port handling rule

Each repository should prefer a stable default log-server port, usually `3002`.

At startup:
- check whether the preferred port is available
- if it is available, start the repo-local log server there
- if not, choose the next available port
- log the actual chosen port clearly to stdout

Because this skill is single-repo scoped, port fallback is only for local conflict handling. It is not for multi-repo shared routing.

Client code should support a URL override such as:
- `?enablelog=1&logport=3003`

That keeps the template simple while still allowing local fallback when the default port is busy.

## What this skill is for

Use it to:
- add a repo-local debug log server to a browser game repo
- normalize log output into `<repo-root>/output/debug/`
- define a structured JSONL event format
- wire browser game scenes or runtime code to POST log batches to the local server
- debug gameplay using event records and frame/tick snapshots instead of guesswork
- trace actors, enemies, collisions, scoring, item collection, state changes, routes, and match-end logic

## Preferred workflow

1. Confirm the current repository root.
2. Read `references/log-server.md`.
3. Check whether the repo already has a suitable repo-local log server.
4. If not, create one using the included templates.
5. Ensure the repository root contains `output/debug/`.
6. Ensure the running browser game can send structured logs to the server.
7. If the default port is busy, use the next available port and make the client point to it.
8. When debugging, inspect the newest `.jsonl` file in `output/debug/`.
9. Prefer structured event records first; use frame or tick snapshots as supporting evidence.

## Logging contract

Prefer JSONL records shaped like one of these categories:
- `create`
- `event`
- `frame`
- `tick`
- `summary`

Common fields:
- `sessionId`
- `frame` or `tick`
- `timestamp`
- `event`
- `actors`
- `enemies`
- `entities`
- `position`
- `tile`
- `state` or `mode`
- `score`
- counters and timers

The exact schema may vary by game, but it should stay structured and machine-readable.

## Reasoning discipline

- Prefer a repo-owned standard logging contract over hidden ad-hoc logging.
- Prefer simulation logs over screenshots when both exist.
- Do not guess from visuals if the logs can prove the answer.
- Distinguish simulation bugs from render-only bugs.
- Verify the current client is actually pointing at the active local log-server port.

## Ignore rule

Default rule:
- ignore generated log output and runtime artifacts
- do not ignore the log server source code by default
- only ignore the server source itself if the user explicitly wants it treated as a temporary local-only tool

Typical ignore targets:
- `output/debug/`
- `*.jsonl`
- `*.log`
- temporary runtime files created only for local debugging

## Expected output style

Keep the answer short and evidence-driven:
- identify whether the repo already had a usable log server
- if not, say what was added
- identify the log file used
- summarize the key evidence
- name the likely code area responsible
