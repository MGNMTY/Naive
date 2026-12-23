// Release migration 0.2.0 -> 0.3.0 (EE-371, EE-478, daedalus-release-migrations):
// 1. Normalizes the Daedalus release pin to daedalus.manifest.json (daedalusVersion: "0.3.0"), syncing legacy
//    company/daedalus.json when present so legacy readers stay consistent during transition.
// 2. Leaves each roadmap item lifecycle_phase as declared (or undeclared): the phase is agreed intent, so the
//    migration never fills one in.
// Strictly idempotent: running apply twice produces zero changes on the second run.
import { Effect } from "effect";
import { join } from "node:path";
import { CannotRun } from "../../../../kernel/src/ports/errors.ts";
import { VentureFs } from "../../../../kernel/src/ports/fs.ts";
import { MANIFEST_PIN, PIN } from "../../testing/release.ts";
import type { FileChange, MigrationDefinition, MigrationMode, MigrationStepResult } from "../schema.ts";

const TARGET_VERSION = "0.3.0";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

const parseJsonObject = (path: string, text: string): Effect.Effect<Record<string, unknown>, CannotRun> =>
  Effect.try({
    try: (): unknown => JSON.parse(text),
    catch: () => new CannotRun({ message: `${path} is not valid JSON` }),
  }).pipe(
    Effect.flatMap((raw) =>
      isRecord(raw)
        ? Effect.succeed(raw)
        : Effect.fail(new CannotRun({ message: `${path} must be a JSON object` })),
    ),
  );

const formatJson = (obj: Record<string, unknown>): string => `${JSON.stringify(obj, null, 2)}\n`;

const insertDaedalusVersion = (
  manifest: Record<string, unknown>,
  version: string,
): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  let inserted = false;
  for (const [k, v] of Object.entries(manifest)) {
    if (k === "daedalusVersion") {
      out[k] = version;
      inserted = true;
    } else {
      out[k] = v;
      if (k === "owner" && !inserted && !("daedalusVersion" in manifest)) {
        out.daedalusVersion = version;
        inserted = true;
      }
    }
  }
  if (!inserted) out.daedalusVersion = version;
  return out;
};

const runV02ToV03 = Effect.fn("daedalus.migrations.v0_2_to_v0_3")(function* (
  root: string,
  mode: MigrationMode,
): Effect.fn.Return<MigrationStepResult, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const changes: FileChange[] = [];
  const pendingWrites: { readonly abs: string; readonly text: string }[] = [];

  // 1. Canonical pin in daedalus.manifest.json
  const manifestAbs = join(root, MANIFEST_PIN);
  if (yield* fs.exists(manifestAbs)) {
    const text = yield* fs.readText(manifestAbs).pipe(
      Effect.mapError((e) => new CannotRun({ message: `cannot read ${MANIFEST_PIN}: ${e.message}` })),
    );
    const obj = yield* parseJsonObject(MANIFEST_PIN, text);
    if (obj.daedalusVersion !== TARGET_VERSION) {
      const updated = insertDaedalusVersion(obj, TARGET_VERSION);
      changes.push({
        path: MANIFEST_PIN,
        kind: "update",
        summary: `set daedalusVersion to "${TARGET_VERSION}" (was ${JSON.stringify(obj.daedalusVersion ?? null)})`,
      });
      pendingWrites.push({ abs: manifestAbs, text: formatJson(updated) });
    }
  }

  // 2. Sync legacy company/daedalus.json when present
  const legacyAbs = join(root, PIN);
  if (yield* fs.exists(legacyAbs)) {
    const text = yield* fs.readText(legacyAbs).pipe(
      Effect.mapError((e) => new CannotRun({ message: `cannot read ${PIN}: ${e.message}` })),
    );
    const obj = yield* parseJsonObject(PIN, text);
    if (obj.version !== TARGET_VERSION) {
      const updated = { ...obj, version: TARGET_VERSION };
      changes.push({
        path: PIN,
        kind: "update",
        summary: `sync legacy version to "${TARGET_VERSION}" (was ${JSON.stringify(obj.version ?? null)})`,
      });
      pendingWrites.push({ abs: legacyAbs, text: formatJson(updated) });
    }
  }

  // 3. lifecycle_phase is declared intent: D12 (docs/master/D12-roadmap-state/lifecycle.md) says changing it
  //    needs a new agreed_by, and an item without it stays valid. So the migration leaves a missing phase missing
  //    instead of writing "construction", which would mislabel items still in design (Naive Phase 1 is in elaboration).

  if (mode === "apply" && pendingWrites.length > 0) {
    for (const w of pendingWrites) {
      yield* fs.writeText(w.abs, w.text).pipe(
        Effect.mapError((e) => new CannotRun({ message: `cannot write ${w.abs}: ${e.message}` })),
      );
    }
  }

  const status: MigrationStepResult["status"] =
    changes.length === 0 ? "up-to-date" : mode === "apply" ? "applied" : "needed";

  return {
    id: migrationV02ToV03.id,
    from: migrationV02ToV03.from,
    to: migrationV02ToV03.to,
    title: migrationV02ToV03.title,
    status,
    changes,
  };
});

export const migrationV02ToV03: MigrationDefinition = {
  id: "0.2.0-to-0.3.0",
  from: "0.2.0",
  to: "0.3.0",
  title: "Normalize Daedalus release pin to daedalus.manifest.json",
  description:
    "Moves the canonical release pin to daedalusVersion in daedalus.manifest.json, syncs legacy company/daedalus.json when present, and leaves roadmap lifecycle_phase as declared, since a phase is agreed intent.",
  decision: "EE-371",
  run: runV02ToV03,
};
