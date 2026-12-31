// The ledgers that every pull request used to append to are one file per item now.
// This check fails when one of those combined files is back, and when a new JSON file sits directly under
// docs/debt, which would be the next ledger every pull request has to edit.
//
//   node packages/daedalus/src/checks/check-ledger-shape.ts
//
// An item file under docs/debt/not-built/ whose name is not its id fails too. The id is the anchor and the path,
// so two docs that share a line do not share a file.

import { Effect } from "effect";
import { join } from "node:path";
import { CannotRun, type KernelError } from "../../../effect-base/src/errors.ts";
import { readJson, Files } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { entryId, LEDGER } from "./check-not-built.ts";
import { SHARDED } from "../baseline-shards.ts";
import { repository } from "../where.ts";

/** Combined files that were split. A pull request must not bring one back. */
export const SPLIT_FILES = ["docs/debt/not-built.json", "docs/decisions/decisions.json", ...SHARDED.map((s) => s.legacy)] as const;

/** Where each split file went, for the finding. */
const SPLIT_INTO: Readonly<Record<string, string>> = Object.fromEntries(SHARDED.map((s) => [s.legacy, s.dir + "/, one file per subject,"]));

const isEntry = (v: unknown): v is { file: string; anchor: string } =>
  v !== null && typeof v === "object" && typeof (v as { file?: unknown }).file === "string" && typeof (v as { anchor?: unknown }).anchor === "string";

/**
 * What is wrong with the ledger layout. `present` says which combined files exist. `debt` is the names directly
 * inside docs/debt. `items` is each item file's name and its parsed body, or null when it is not an entry.
 * Pure, so the test can break each rule on a copy.
 */
export function ledgerShapeErrors(
  present: readonly string[],
  debt: readonly string[],
  items: readonly { name: string; body: unknown }[],
): string[] {
  const out: string[] = [];
  for (const file of SPLIT_FILES) {
    if (present.includes(file)) out.push(`${file} is back. It was split into ${SPLIT_INTO[file] ?? "one file per item"} so two pull requests would not write it. Delete it and keep the item files.`);
  }
  for (const name of debt) {
    if (name.endsWith(".json")) out.push(`docs/debt/${name} is a single-file ledger. Put each item in its own file under a directory, as docs/debt/not-built/ does.`);
  }
  for (const item of items) {
    if (!item.name.endsWith(".json")) {
      out.push(`${LEDGER}/${item.name} is not an entry file. An entry is one JSON file named by its id.`);
      continue;
    }
    if (!isEntry(item.body)) {
      out.push(`${LEDGER}/${item.name} is not one ledger entry.`);
      continue;
    }
    const id = `${entryId(item.body)}.json`;
    if (item.name !== id) out.push(`${LEDGER}/${item.name} is not named by its id. The file name is ${id}.`);
  }
  return out;
}

/** The layout of the ledgers in this repository. */
export const checkLedgerShape = Effect.fnUntraced(function* (root: string): Effect.fn.Return<string[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const present: string[] = [];
  // A directory is not the old file: exists() is true for a folder that holds files, so ask for the file itself.
  for (const file of SPLIT_FILES) { const st = yield* fs.stat(join(root, file)); if (st !== null && !st.isDirectory) present.push(file); }
  const debt = (yield* fs.listEntries(join(root, "docs/debt")).pipe(Effect.mapError((e) => new CannotRun({ message: `docs/debt: ${describe(e)}`, cause: e })))).filter((e) => !e.isDirectory).map((e) => e.name);
  const names = yield* fs.list(join(root, LEDGER)).pipe(Effect.mapError((e) => new CannotRun({ message: `${LEDGER}: ${describe(e)}`, cause: e })));
  const items: { name: string; body: unknown }[] = [];
  for (const name of names) {
    const path = join(root, LEDGER, name);
    if (yield* fs.isDirectory(path)) {
      items.push({ name, body: null });
      continue;
    }
    const body = yield* readJson(path).pipe(Effect.mapError((e) => new CannotRun({ message: `${LEDGER}/${name}: ${describe(e)}`, cause: e })));
    items.push({ name, body });
  }
  return ledgerShapeErrors(present, debt, items);
});

if (import.meta.url === startedAs()) {
  const root = repository();
  const program: Effect.Effect<void, KernelError, "kernel/Files"> = Effect.gen(function* () {
    const errors = yield* checkLedgerShape(root);
    if (handOver(errors)) return;
    for (const e of errors) console.log(`FAIL  ${e}`);
    if (errors.length) process.exitCode = 1;
    else console.log("pass  the split ledgers are one file per item");
  });
  await runMain(program);
}
