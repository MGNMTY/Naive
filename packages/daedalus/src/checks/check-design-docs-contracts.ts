// Reads what the build contract gates need (EE-348) and returns their findings: every contract file under
// docs/master/<view>/kinds/, the kind registry, the invariant names the model configs list, the build record ids and
// the decisions.
// The rules are pure, in kind-contract.ts. It has no entry block: check-design-docs.ts runs it with the other D11 docs
// gates and holds the findings to design-docs.json, which only shrinks.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, readJson } from "../../../effect-base/src/fs.ts";
import { describe } from "../../../effect-base/src/run.ts";
import { nodeKinds } from "../node-kinds.ts";
import { buildRecords } from "../builds.ts";
import { MASTER, root } from "./check-design-docs-baseline.ts";
import { modelFolders } from "./check-design-docs-models.ts";
import type { Located, World } from "./kind-contract.ts";
import { contractFindings, DecisionRead, KindContract } from "./kind-contract.ts";

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

const KEYWORDS = new Set(["CONSTANT", "CONSTANTS", "INIT", "NEXT", "SPECIFICATION", "INVARIANT", "INVARIANTS", "PROPERTY", "PROPERTIES", "SYMMETRY", "VIEW", "CONSTRAINT", "CONSTRAINTS", "ACTION_CONSTRAINT", "ACTION_CONSTRAINTS", "CHECK_DEADLOCK", "POSTCONDITION", "ALIAS"]);

/** The names a TLA+ config lists under INVARIANT or INVARIANTS, up to the next keyword. Pure. */
export function invariantsOf(cfg: string): string[] {
  const out: string[] = [];
  let on = false;
  for (const raw of cfg.split("\n")) {
    const line = raw.replace(/\\\*.*$/, "").trim();
    const m = /^([A-Z_]+)\b\s*(.*)$/.exec(line);
    if (m && KEYWORDS.has(m[1]!)) {
      on = m[1] === "INVARIANT" || m[1] === "INVARIANTS";
      if (on) out.push(...m[2]!.split(/\s+/).filter(Boolean));
    } else if (on) out.push(...line.split(/\s+/).filter(Boolean));
  }
  return out;
}

const DECISIONS = "docs/decisions";
const decodeDecision = Schema.decodeUnknownEffect(DecisionRead);

/** Every decision file, by id. One that does not decode cannot be judged, so it stops the check. */
const decisionsOnDisk = Effect.fnUntraced(function* () {
  const names = (yield* (yield* Files).list(join(root, DECISIONS)).pipe(Effect.mapError(cannot(DECISIONS)))).filter((f) => /^[A-Z]+-\d+\.json$/.test(f));
  const read = yield* Effect.forEach(names, (f) => readJson(join(root, DECISIONS, f)).pipe(
    Effect.mapError(cannot(`${DECISIONS}/${f}`)),
    Effect.flatMap((v) => decodeDecision(v).pipe(Effect.mapError((e) => new CannotRun({ message: `${DECISIONS}/${f}: ${e.message}`, cause: e })))),
  ), { concurrency: 16 });
  return new Map(read.map((d) => [d.id, d]));
});

const decode = Schema.decodeUnknownExit(KindContract);

export const contractFindingsOnDisk = Effect.fn("contractFindingsOnDisk")(function* () {
  const fs = yield* Files;
  const folders = (yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).filter((e) => e.isDirectory).map((e) => e.name).sort();
  const located: Located[] = [];
  for (const folder of folders) {
    const dir = `${MASTER}/${folder}/kinds`;
    if (!(yield* fs.exists(join(root, dir)))) continue;
    for (const e of (yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((x) => x.name.endsWith(".json"))) {
      const file = `${dir}/${e.name}`;
      const text = yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file)));
      let raw: unknown;
      try { raw = JSON.parse(text); } catch (err) { located.push({ file, folder, contract: null, problem: String(err) }); continue; }
      const r = decode(raw);
      located.push(r._tag === "Success"
        ? { file, folder, contract: r.value, problem: null }
        : { file, folder, contract: null, problem: String(r.cause) });
    }
  }
  const invariants = new Set<string>();
  for (const model of yield* modelFolders()) {
    for (const p of (yield* fs.listTree(join(root, model)).pipe(Effect.mapError(cannot(model)))).filter((p) => p.endsWith(".cfg"))) {
      const text = yield* fs.readText(p.startsWith("/") ? p : join(root, model, p)).pipe(Effect.mapError(cannot(p)));
      for (const n of invariantsOf(text)) invariants.add(n);
    }
  }
  const builds = new Set((yield* buildRecords(root)).map((r) => r.id));
  const { BLOCK_KINDS, REGISTERED } = yield* nodeKinds(root);
  const world: World = {
    kinds: REGISTERED,
    schemaKinds: new Set(BLOCK_KINDS.map((k) => k.id)),
    invariants,
    builds,
    decisions: yield* decisionsOnDisk(),
  };
  return contractFindings(located, world);
});
