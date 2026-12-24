// What in a design runs (EE-542): the answered rows of its gap tables, the test or model each one links, and what
// happened when it was run. An answered row that links nothing that runs is unproven, and is shown as unproven.
//
// A proof is a link to a test file (`-test.ts`) or to a model folder (`models/<name>/`), whose `design.cfg` must hold.
// A link to plain code is no proof, because code that exists has not shown the claim.
//
// What it does not prove: that the test or the model says what the row says. A person reads that.

import { basename, join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files } from "../../../kernel/src/ports/fs.ts";
import { runProcess } from "../../../kernel/src/ports/process.ts";
import { describe } from "../../../kernel/src/ports/run.ts";
import { linkTargets, resolveFrom } from "./check-view-header.ts";
import type { Table } from "./gap-tables.ts";

/** One thing a row links that can be run, by its path in the repository. */
export interface Proof { readonly is: "test" | "model"; readonly path: string }
/** One answered row, with what it links that runs. No proof means the row is unproven. */
export interface Claim { readonly file: string; readonly at: number; readonly n: number; readonly proofs: readonly Proof[] }
/** What a run of one proof came to. `missing` is a link to a file that is not there. */
export interface Ran { readonly proof: Proof; readonly is: "holds" | "fails" | "missing"; readonly why: string }

/** The proof one link names, or null when what it links does not run. Pure. */
export function proofOf(path: string): Proof | null {
  if (path.startsWith("../")) return null;
  if (path.endsWith("-test.ts")) return { is: "test", path };
  const model = /^(.*\/models\/[^/]+)(?:\/[^/]+)?$/.exec(path)?.[1];
  return model === undefined ? null : { is: "model", path: model };
}

/** The answered rows of a draft's gap tables, their links read from `folder`, the folder of the view it lands in. Pure. */
export function claimsIn(tables: readonly Table[], folder: string): Claim[] {
  return tables.flatMap((t) => t.rows.filter((r) => r.state === "answered").map((r) => {
    const proofs = new Map(linkTargets(r.answer).flatMap((link) => {
      const proof = proofOf(resolveFrom(folder, link));
      return proof === null ? [] : [[proof.path, proof] as const];
    }));
    return { file: t.file, at: r.at, n: r.n, proofs: [...proofs.values()] };
  }));
}

const lastLine = (text: string): string => text.trim().split("\n").at(-1) ?? "";
/** The first thing a test's output says went wrong, or its last line. */
const saidBy = (out: string): string => /^\s*not ok \d+ - (.+)$/m.exec(out)?.[1] ?? /^✖ (?!failing tests)(.+)$/m.exec(out)?.[1] ?? lastLine(out);

const runTest = Effect.fnUntraced(function* (proof: Proof, at: string) {
  const r = yield* runProcess({ feature: "design proofs", command: process.execPath, args: [proof.path], cwd: at, env: { NODE_TEST_CONTEXT: undefined } });
  return r.status === 0 ? { proof, is: "holds", why: "" } satisfies Ran : { proof, is: "fails", why: saidBy(`${r.stdout}\n${r.stderr}`) } satisfies Ran;
});

const runModel = Effect.fnUntraced(function* (proof: Proof, at: string) {
  const fs = yield* Files;
  const names = yield* fs.list(join(at, proof.path)).pipe(Effect.mapError((e) => new CannotRun({ message: `${proof.path}: ${describe(e)}`, cause: e })));
  const designs = names.map((n) => basename(n)).filter((n) => /design\.cfg$/i.test(n));
  if (designs.length === 0) return { proof, is: "fails", why: "it has no design.cfg, so nothing says what must hold" } satisfies Ran;
  for (const cfg of designs) {
    const r = yield* runProcess({ feature: "design proofs", command: process.execPath, args: ["packages/daedalus/scripts/tla.ts", proof.path, cfg], cwd: at });
    if (r.status !== 0) return yield* new CannotRun({ message: `${proof.path}/${cfg}: ${lastLine(r.stderr) || lastLine(r.stdout)}` });
    if (lastLine(r.stdout) !== "holds") return { proof, is: "fails", why: `${cfg} breaks` } satisfies Ran;
  }
  return { proof, is: "holds", why: "" } satisfies Ran;
});

/** Runs every proof the claims link, each once, with paths read from `at`. A model TLC cannot run is a CannotRun: it never counts as holding. */
export const runProofs = Effect.fn("runProofs")(function* (claims: readonly Claim[], at: string) {
  const fs = yield* Files;
  const proofs = [...new Map(claims.flatMap((c) => c.proofs).map((p) => [p.path, p] as const)).values()];
  return yield* Effect.forEach(proofs, Effect.fnUntraced(function* (proof): Effect.fn.Return<Ran, Effect.Error<ReturnType<typeof runTest>> | Effect.Error<ReturnType<typeof runModel>>, "kernel/Files" | "kernel/Process"> {
    if (!(yield* fs.exists(join(at, proof.path)))) return { proof, is: "missing", why: `there is no ${proof.path}` };
    return yield* proof.is === "test" ? runTest(proof, at) : runModel(proof, at);
  }), { concurrency: 4 });
});

/** The claims and their runs as a person reads them. Pure. */
export function proofLines(claims: readonly Claim[], ran: readonly Ran[]): string[] {
  if (claims.length === 0) return [];
  const bad = new Map(ran.filter((r) => r.is !== "holds").map((r) => [r.proof.path, r] as const));
  const proven = claims.filter((c) => c.proofs.length > 0 && c.proofs.every((p) => !bad.has(p.path)));
  return [
    `  proofs: ${proven.length} of ${claims.length} answered rows link only tests and models that ran and hold`,
    ...[...bad.values()].map((r) => `    ${r.is}: ${r.proof.path}: ${r.why}`),
    ...proven.filter((c) => c.proofs.every((p) => p.is === "model")).map((c) => `    model only: line ${c.at}, row ${c.n}: the design holds, and no linked test shows the code does`),
    ...claims.filter((c) => c.proofs.length === 0).map((c) => `    unproven: line ${c.at}, row ${c.n} links no test and no model`),
  ];
}
