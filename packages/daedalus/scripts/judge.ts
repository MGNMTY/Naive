#!/usr/bin/env node
// Writes what a reviewer or a named person judged of an item code cannot decide, on the build's own record (EE-789).
//
//   node packages/daedalus/scripts/judge.ts <build> [--base origin/main] [--head HEAD]
//       lists the items to judge, each with its number and what was judged so far
//   node packages/daedalus/scripts/judge.ts <build> --item <number> --by <agent session or message id> --holds yes|no --because "<why>"
//
// The builder is refused: whoever a `Claim:` line of the build's commits names may not judge it. A judgement carries the
// digest of the text it was made on, so it stops counting when that text changes. The digest is of what is committed.
// Nothing proves that the one named made the judgement: the reviewer of the change reads that.
import { DateTime, Effect } from "effect";
import { join } from "node:path";
import { Refused } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { JUDGED } from "../src/essence/build-things.ts";
import { judgementOf } from "../src/essence/facts.ts";
import { repository } from "../src/where.ts";
import { buildOf } from "./essence-read.ts";
import type { BuildRecord } from "./preflight.ts";

const usage = (message: string) => new Refused({ rule: "usage", message });

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = repository();
  await runMain(Effect.gen(function* () {
    const id = args[0];
    if (id === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(id)) return yield* usage(`the first word is a build's id: got "${id ?? ""}"`);
    // Read as if other builds share the change, so that only the commits that name this one count as its own.
    const { path, record, evidence } = yield* buildOf(root, { base: arg("--base") ?? (yield* mainRef(root)), head: arg("--head") ?? "HEAD", alone: false }, id, []);
    if (arg("--item") === undefined) {
      JUDGED.forEach((item, i) => {
        const last = record.judged?.findLast((j) => j.item === item);
        console.log(`${i + 1}  ${item}\n   ${last === undefined ? "nobody has judged it" : `${last.by} on ${last.at}: ${last.holds ? "holds" : "does not hold"}, ${last.because}${last.of === evidence.digests[item] ? "" : " (what was judged has changed since)"}`}`);
      });
      return;
    }
    const judged = judgementOf({ item: arg("--item"), by: arg("--by"), holds: arg("--holds"), because: arg("--because") }, evidence, DateTime.formatIso(yield* DateTime.now));
    if (typeof judged === "string") return yield* usage(judged);
    const files = yield* Files, file = join(root, path);
    const written = JSON.parse(yield* files.readText(file)) as BuildRecord;
    yield* files.writeText(file, `${JSON.stringify({ ...written, judged: [...(written.judged ?? []), judged] }, null, 2)}\n`);
    console.log(`written to ${path}: ${judged.by} judged that it ${judged.holds ? "holds" : "does not hold"}. Commit it.`);
  }));
}
