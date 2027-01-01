// Builds the Lean proofs as .github/workflows/lean.yml does, when the change holds a file that build reads. The push
// command runs it (ship/before-push.ts), so a generated case that no longer builds is found before the push.
//
//   node packages/daedalus/scripts/lean-proofs.ts [--root <dir>] [--base <ref>]
//
// It builds a copy inside git's own folder and keeps what Lean made of it there, so the checkout stays as it is and a
// second run builds only what changed. Mathlib's build cache makes that folder about 7 GB. Without lake it fails and
// prints the line that installs it, because proofs that nobody built have not passed.

import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { Effect } from "effect";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { repository } from "../src/where.ts";
import { touchesLean } from "./ci-paths.ts";

const PROOFS = "packages/naive/lean";
const WORKFLOW = ".github/workflows/lean.yml";
/** What the workflow runs in the folder of the proofs. lean-proofs-test.ts holds this to the workflow. */
export const BUILD: readonly (readonly string[])[] = [["update"], ["exe", "cache", "get"], ["build"]];

const git = Effect.fnUntraced(function* (root: string, ...args: string[]) {
  const r = yield* runProcess({ feature: "lean-proofs", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});

/** lake on the path, or where elan puts it, or null when it is on neither. */
const lakeAt = Effect.fnUntraced(function* (env: Readonly<Record<string, string | undefined>>) {
  const files = yield* Files;
  const beside = (env["PATH"] ?? "").split(":").filter(Boolean);
  for (const dir of [...beside, join(env["ELAN_HOME"] ?? join(homedir(), ".elan"), "bin")]) {
    if (yield* files.exists(join(dir, "lake"))) return join(dir, "lake");
  }
  return null;
});

/** Puts the proofs as they stand in the checkout into `to`, and leaves what Lean built there. */
const copied = Effect.fnUntraced(function* (root: string, to: string) {
  const files = yield* Files;
  for (const name of yield* files.list(to)) if (name !== ".lake") yield* files.remove(join(to, name));
  const named = (yield* git(root, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", PROOFS)).split("\0").filter(Boolean);
  for (const file of new Set(named)) {
    if (!(yield* files.exists(join(root, file)))) continue;
    yield* files.writeText(join(to, file.slice(PROOFS.length + 1)), yield* files.readBytes(join(root, file)));
  }
});

/** Builds the proofs of the checkout at `root` when the change since `base` holds a file Lean's build reads. Says what it did, or fails with why they did not build. */
export const buildProofs = Effect.fn("daedalus.buildProofs")(function* (root: string, base: string, env: Readonly<Record<string, string | undefined>> = process.env) {
  const files = yield* Files;
  const changed = (yield* git(root, "diff", "--name-only", "--no-renames", `${base}...HEAD`)).split("\n").filter(Boolean);
  if (!touchesLean(changed)) return "no file that Lean's build reads has changed";
  const lake = yield* lakeAt(env);
  if (lake === null) {
    const install = (yield* files.readText(join(root, WORKFLOW))).split("\n").map((l) => l.trim()).find((l) => l.includes("elan-init.sh")) ?? WORKFLOW;
    return yield* new Refused({ rule: "lean", message: `this change holds Lean proofs, and lake is not installed here to build them. Install it, then run this again:\n  ${install}` });
  }
  const to = resolve(root, (yield* git(root, "rev-parse", "--git-path", "daedalus/lean")).trim());
  yield* copied(root, to);
  for (const args of BUILD) {
    const r = yield* runProcess({ feature: "lean-proofs", command: lake, args, cwd: to, env });
    if (r.status !== 0) return yield* new Refused({ rule: "lean", message: `lake ${args.join(" ")} failed:\n${`${r.stdout}${r.stderr}`.trim()}` });
  }
  return "the proofs build";
});

if (import.meta.url === startedAs()) {
  const flag = (name: string) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
  await runMain(buildProofs(flag("--root") ?? repository(), flag("--base") ?? "origin/main").pipe(Effect.map((said) => console.log(`pass  Lean: ${said}`))));
}
