# scan

Up: [daedalus](../../README.md)

## What this is

The scans that look for security weaknesses in the code Daedalus builds (EE-729), with the free scanners Torian chose (EE-794). Each scan is a rule of [the registry](../rules/README.md), so it runs in any repository that installs Daedalus, and each place it finds is a result of its own in the SARIF log (EE-730).

```mermaid
flowchart LR
  pin["scanners.ts: one version, one checksum per machine"] --> start["the scanner starts on the repository's files"]
  start --> log["its log, in SARIF 2.1.0"]
  log --> found["each place, by file and line"]
  known["known-secrets.json: made-up keys, only shrinks"] --> verdict
  found --> verdict["pass, or a finding for each place"]
  start -- "did not finish" --> none["could not run, never a pass"]
```

## Where things are

| Path | Holds |
|---|---|
| [`secrets.ts`](./secrets.ts) | The rule `daedalus:scan-secrets`: Gitleaks reads the files git tracks, vendored sources and environment files aside, and a password or key in one stops a change. GitHub skips the tests of a change to documents alone, unless it is labelled `run-ci`, so where they are skipped the preflight runs this scan ([`preflight-keys.ts`](../../scripts/preflight-keys.ts)). Gitleaks passes over lock files, pictures and a few more by their name, so the rule gives it copies of those under other names. A key inside something packed, such as a Word file, is not seen. It reads the files as they are now, not their old versions |
| [`known-secrets.json`](./known-secrets.json) | The made-up keys of tests and examples, each with why it is no key. It may only shrink (EE-409) |
| [`packages.ts`](./packages.ts) | The rule `daedalus:scan-packages`: OSV-Scanner compares the packages in the lock files of npm, pnpm, yarn and bun with the public list at osv.dev. It reports and stops nothing, because a weakness made public today would otherwise stop every change |
| [`scanners.ts`](./scanners.ts), [`pinned.ts`](./pinned.ts) | Which scanners, at which version and checksum, and the one way Daedalus fetches a program npm does not carry. [`tla.ts`](../../scripts/tla.ts) uses it too |
| [`read.ts`](./read.ts), [`answer.ts`](./answer.ts) | Reading a scanner's log, and what a scan prints |
| [`packages.recording.md`](./packages.recording.md) | A real run against osv.dev |

## Run and test

- `node packages/daedalus/src/scan/secrets.ts [--root <folder>] [--fix] [--findings]`: prints each place by file, line and kind, and never the key. `--fix` lowers the list and never adds to it. `node test.ts` runs it on this repository.
- `node packages/daedalus/src/scan/packages.ts [--root <folder>] [--findings]`: prints each known weakness with its lock file. The names and versions of the packages go to osv.dev, and nothing else does.
- `node packages/daedalus/src/scan/scan-test.ts` tests both with stand-in scanners; `node test.ts` runs it. The cases `seed-scan-secrets.json` and `seed-scan-packages.json` in [`corpus/cases/`](../../corpus/cases/) run the real scanners on a clean repository and on a planted fault.
- When a scan finds a real key: replace it where it was given out, then take it out of the file. Old versions of the file still hold it.

## How it connects

- Called by: [the rule registry](../rules/README.md), [the canary](../testing/README.md) and the root test runner.
- Calls: Gitleaks and OSV-Scanner, each downloaded on first use to `~/.cache/naive`.
