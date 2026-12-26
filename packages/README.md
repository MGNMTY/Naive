# packages

Up: [repository](../README.md)

## What this is

The box itself. `naive/` is the framework that defines the node kinds of a business's graph, the edges between them and the store underneath, and `create-venture/` is the generator that makes a new box.

The two products this repository ships (EE-118): Naive, the venture development framework, and create-venture, the generator that starts a workspace and a venture on it, as `create-next-app` does for Next.js. The root `package.json` is still the installable `naive-framework` package, because a git dependency installs the repository root. Its `exports` and its `naive` and `mentura` bins point at `dist/`, the compiled copy that `node packages/daedalus/scripts/build.ts` writes from the files here (EE-159), so an installed Naive runs JavaScript and needs no loader.

## Where things are

| Path | Holds |
|---|---|
| [`create-venture/`](./create-venture/README.md) | The generator: `npx create-venture`, a workspace and a first venture. |
| [`daedalus/`](./daedalus/README.md) | The build kit (EE-359): the build-method extension, the architecture graph, the placement check, and the canary corpus and health run that test the kit itself. |
| [`effect-base/`](./effect-base/README.md) | The Effect primitives Naive and Daedalus share (EE-539): errors, files, processes, tracing and running an effect. |
| [`naive/`](./naive/README.md) | The framework: its code, Lean proofs, venture package library, venture template and tests. |
| [`statechart/`](./statechart/README.md) | The state rules every node kind runs on (EE-539): the machine, its timers, propagation and its words. |

## Not built

- No folder here is an npm workspace package. `packages/naive/` has no `package.json` of its own: publishing from it waits for a registry name.
