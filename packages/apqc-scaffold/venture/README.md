# venture

Up: [apqc-scaffold](../README.md)

## What this is

Example ventures for the APQC 1.1.1 scaffold. Each venture is its own workspace package. It depends on `@naive/engine` and never the other way around. Acme is the one example.

## Where things are

| Path | Holds |
|---|---|
| [`acme/`](./acme/README.md) | `@ventures/acme`. Records, reserved code files and `public/`. |

## Run and test

- `npm run typecheck -w @ventures/acme` typechecks Acme.
- The checker and the proofs run from `@naive/engine` and read this tree. See [engine](../engine/README.md).

## How it connects

- Called by: an app may import `venture.json`, `public/*` and `route.ts` only.
- Calls: `@naive/engine`.
