# Web Game Repo-Local Log Server Reference

This skill prefers a repo-local logging pipeline for JS/TS browser game projects.

It applies to Phaser and also to other browser game stacks such as Pixi, Three.js, custom canvas games, and similar web game runtimes.

## Standard directory layout

For the current repository root:
- `<repo-root>/output/debug/`

All structured debug logs should go there unless the user explicitly wants another location.

## Preferred deployment model

One repository, one local log server.

Pros:
- simplest isolation
- no repo routing logic
- logs stay owned by the current repository
- easiest to debug and maintain

## Required packages

For the provided TypeScript server template, the minimum expected packages are:

Runtime:
- `express`

Typical TypeScript dev dependencies:
- `typescript`
- `tsx` or the repository's existing TS runner
- `@types/express`
- `@types/node`

If the repository already has an established backend stack, adapt the template to that stack instead of forcing duplicate tooling.

## Standard server expectations

A good repo-local browser-game log server should provide:
- a health endpoint such as `GET /health`
- a log ingest endpoint such as `POST /debug/log`
- append-only writes into JSONL files under `output/debug/`
- one file per session, match, replay, or run
- startup port checking with fallback when the default port is busy

## Production note

Treat the log server as development infrastructure, not release runtime infrastructure.

- production builds should not require it
- client logging should be optional and disabled by default
- local debug sessions may enable it explicitly

## Preferred port behavior

Default port:
- `3002`

At startup:
1. try the preferred port
2. if occupied, try the next available local port
3. print the chosen port clearly

Client code should allow URL override for the port, for example:
- `?enablelog=1&logport=3003`

## Standard file format

Prefer JSONL:
- one JSON object per line
- easy to append
- easy to grep
- easy to inspect incrementally

Suggested top-level fields:
- `sessionId`
- `reason`
- `timestamp`
- `frame` or `tick`
- `event`
- `actors`
- `enemies`
- `entities`
- `score`
- `meta`

## Standard reasoning order

1. Verify the repository root.
2. Verify `output/debug/` exists or create it.
3. Verify the repo-local log server exists and is reachable.
4. Verify the browser game is configured to send logs to it.
5. Verify the client and server agree on the same port.
6. Inspect the newest log file.
7. Use `event` records first, then frame/tick records.

## Ignore rule

Preferred repository behavior:
- commit the log server source when it is a real dev tool for the project
- ignore generated logs and runtime artifacts
- do not automatically ignore the whole server directory unless the user explicitly wants a local-only temporary tool

Typical ignore entries:
- `output/debug/`
- `*.jsonl`
- `*.log`

## Useful generic commands

From repository root:
- `mkdir -p output/debug`
- `ls -t output/debug/*.jsonl | head -1`
- `rg '"event"|"reason"' output/debug`
- `sed -n '1,120p' output/debug/<session>.jsonl`

## Template intent

The templates in this skill are based on a working browser game implementation and are intended to be copied and adapted into the current repository, not used as a shared global logging service.
