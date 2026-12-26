# tools

Up: [the repository](../README.md)

## What this is

The tools zone (EE-354, EE-361): what the product is built with rather than what it ships. Today it holds one thing, the vendored source of the libraries Naive depends on or is tested against, read-only reference that agents read and no code imports.

## Where things are

| Path | Holds |
|---|---|
| [`repos/`](./repos/) | Vendored source, one folder per project. `tools/repos/effect` is Effect at the exact pinned version, with `@effect/platform-node-shared`. `tools/repos/xstate` is XState's core package at its pinned version, which runs the machine under every node kind ([EE-549](../docs/decisions/EE-549.json)). Read them; never edit one unless asked and never import from one. Each moves with its pin in the same pull request, and `node packages/daedalus/scripts/vendored.ts` fails when they differ |
| [`repos/module.json`](./repos/module.json) | The vendored tree's place on the architecture graph: the tools zone, realizing D14, marked `vendored`, so every folder below it is part of that one module and no manifest is written inside another project's source |
| [`module.json`](./module.json) | This folder's place on the architecture graph: the tools zone, realizing D14 |

## Run and test

- `node packages/daedalus/scripts/vendored.ts` checks each vendored copy's version against the pin in the root `package.json`, and XState's files against the hash of the same folder in its release. With `--upstream` it asks XState's own repository for that hash. `node test.ts` runs it.
- `node packages/daedalus/src/placement.ts` reads the manifests here: see [the build kit](../packages/daedalus/README.md).

## How it connects

- Read by: agents, as the reference for Effect and for statechart semantics (AGENTS.md, Vendored repositories). The checks leave this tree out: it is not Naive's code.
- Pinned by: the root [`package.json`](../package.json), whose `effect`, `@effect/platform-node-shared` and `xstate` versions `packages/daedalus/scripts/vendored.ts` holds each copy to.
