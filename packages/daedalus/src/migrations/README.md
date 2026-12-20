# Daedalus release migrations

Up: [Daedalus](../../README.md)

Typed codemods and upgrade migrations shipped with each Daedalus release ([EE-371](../../../../docs/decisions/EE-371.json), roadmap item `daedalus-release-migrations`). When a consumer upgrades its pinned Daedalus version, a release migration fixes rule changes automatically instead of only listing new violations.

## Files

| File | Role |
|---|---|
| `schema.ts` | Effect schemas and types for semver versions, migration modes (`check`, `dry-run`, `apply`), file changes, step results, and plans |
| `registry.ts` | Semver ordering, upgrade-path selection, built-in `MIGRATIONS` registry, and `runMigrations` Effect program |
| `codemods/v0_2_to_v0_3.ts` | `0.2.0 -> 0.3.0` codemod normalizing the release pin to `daedalus.manifest.json` (`daedalusVersion`) and leaving roadmap `lifecycle_phase` as declared, because a phase is agreed intent (D12) |
| `cli.ts` | Command-line entrypoint supporting `--root`, `--from`, `--to`, `--check`, `--dry-run`, `--apply`, and `--json` |
| `index.ts` | Barrel exports for the migration framework |
| `migrations-test.ts` | Unit, idempotency, malformed-input, and CLI subprocess tests |

## Usage

```bash
# Preview planned changes (safe default; writes nothing)
node packages/daedalus/src/migrations/cli.ts --root . --to 0.3.0 --dry-run

# Fail with exit code 1 if any migration is still needed
node packages/daedalus/src/migrations/cli.ts --root . --to 0.3.0 --check

# Apply migrations in place (idempotent)
node packages/daedalus/src/migrations/cli.ts --root . --to 0.3.0 --apply
```
