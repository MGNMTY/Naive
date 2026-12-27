// The preflight (EE-339, D11): which changes are builds, and the state of a build from what main holds at the base.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { Effect, Result } from "effect";
import type { Instant } from "../../statechart/src/machine.ts";
import { ProcessFake } from "../../effect-base/src/process.ts";
import { runPromise } from "../../effect-base/src/run.ts";
import { globRegExp } from "../../../packages/naive/src/records/index.ts";
import { ClaimRefs, ClaimRefsGit, expireClaims, preflightClaims, releaseClaim, takeClaim } from "./claims.ts";
import { BuildRecord, frozenChanged, kindOf, noSpecAdded, preflight, readiness, report, specHash, verified, viewFolder, wellFormedAgreement, type BuildSpec, type FiveStepEntry, type Main, type SpecEvidence } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-15", lines: [{ paths: "packages/naive/src/engine/kinds/**", verdict: "keep", why: "kinds" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"], ["EE-9", "proposed"]]), noSpec: new Set(["b5", "b6"]) };
const b5: BuildRecord = { id: "b5", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };
const code = "packages/naive/src/engine/kinds/build.ts";

test("docs-only and dependency pins are exempt; an empty change and anything else is a build", () => {
  assert.equal(kindOf(["docs/master/D11-build-readiness/README.md", "docs/decisions/EE-339.json"]), "docs-only");
  assert.equal(kindOf(["package.json", "package-lock.json", "company/site/package.json", "tools/repos/effect/LLMS.md"]), "dependency-pin");
  assert.equal(kindOf(["package.json", "packages/daedalus/scripts/preflight.ts"]), "build");
  assert.equal(kindOf([]), "build");
  assert.equal(readiness(["README.md"], [], main).state, "exempt");
});
test("ready when the view is verified, the path covered and the decision in force", () => {
  assert.equal(readiness([code, "docs/master/builds/b5.json"], [b5], main).state, "ready");
});
test("a code change with no build record is unplanned", () => {
  const r = readiness([code], [], main);
  assert.equal(r.state, "unplanned");
  assert.deepEqual(r.failing, ["build-record"]);
});
test("a view that is missing or not verified, or no view at all, is unplanned", () => {
  assert.equal(readiness([code], [{ ...b5, realizes: ["D12"] }], main).state, "unplanned");
  assert.equal(readiness([code], [b5], { ...main, views: new Map([["D11", false]]) }).state, "unplanned");
  assert.deepEqual(readiness([code], [{ ...b5, realizes: [] }], main).failing, ["view/(none named)"]);
});
test("a five-step entry missing on main is unplanned, and a path no line covers is designed", () => {
  assert.deepEqual(readiness([code], [{ ...b5, five_step: "nope" }], main).failing, ["five-step/nope"]);
  const r = readiness([code, "scripts/other.ts"], [b5], main);
  assert.equal(r.state, "designed");
  assert.deepEqual(r.failing, ["path/scripts/other.ts"]);
});
test("a trailing ** in a five-step line covers files at any depth below it", () => {
  const lean = globRegExp("packages/naive/lean/**");
  assert.ok(lean.test("packages/naive/lean/README.md"));
  assert.ok(lean.test("packages/naive/lean/Naive/Generated/GraphTables.lean"));
  assert.ok(!lean.test("packages/naive/leaner/x.lean"));
  assert.ok(globRegExp("a/**/b.json").test("a/b.json") && globRegExp("a/**/b.json").test("a/x/y/b.json"));
  assert.ok(!globRegExp("a/*.json").test("a/x/b.json"));
  // A caller may put its own control character in the pattern (engine/signals.ts marks a capture with \u0001).
  assert.ok(globRegExp("a/\u0001.json").test("a/\u0001.json") && !globRegExp("a/\u0001.json").test("a/xyz.json"));
  const nested = { ...main, fiveStep: new Map([["e1", { ...entry, lines: [{ paths: "packages/naive/src/engine/**", verdict: "keep" as const, why: "engine" }] }]]) };
  assert.equal(readiness(["packages/naive/src/engine/kinds/deep/build.ts"], [b5], nested).state, "ready");
});
test("a decision not in force, or not on main, is passed", () => {
  assert.equal(readiness([code], [{ ...b5, decisions: ["EE-9"] }], main).state, "passed");
  assert.deepEqual(readiness([code], [{ ...b5, decisions: ["EE-404"] }], main).failing, ["decision/EE-404"]);
});
test("a merge group's builds are read as one: a path is covered by any build's entry", () => {
  const other: BuildRecord = { id: "b6", realizes: ["D11"], five_step: "e2", decisions: [] };
  const e2: FiveStepEntry = { id: "e2", date: "2026-12-15", lines: [{ paths: "scripts/*.ts", verdict: "add", why: "x" }] };
  assert.equal(readiness([code, "scripts/other.ts"], [b5, other], { ...main, fiveStep: new Map([["e1", entry], ["e2", e2]]) }).state, "ready");
});
test("views are found by id and verified from the header", () => {
  assert.equal(viewFolder(["C2-1-strategy-apqc-1-0", "D11-build-readiness", "D1-the-levels-in-effect"], "C2.1"), "C2-1-strategy-apqc-1-0");
  assert.equal(viewFolder(["D11-build-readiness", "D1-the-levels-in-effect"], "D1"), "D1-the-levels-in-effect");
  assert.equal(verified("| Fold pass | new 2026-12-15, verified by Torian 13:14Z |"), true);
  assert.equal(verified("| Fold pass | new 2026-12-15 |\nverified by nobody"), false);
});
test("the report names the gate and what fails it", () => {
  const lines = report(readiness([code, "scripts/other.ts"], [b5], main));
  assert.match(lines[0]!, /^FAIL {2}build b5: designed, because not every changed code path is covered/);
  assert.equal(lines[1], "  path/scripts/other.ts");
});

// The program end to end, with git answered by a fake: gates read the base, the build record the head.
test("preflight reads the build record at the head and every gate at the base", async () => {
  const files: Record<string, string> = {
    "HEAD:docs/master/builds/b5.json": JSON.stringify(b5),
    "base:docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |",
    "base:docs/master/five-step/e1.json": JSON.stringify(entry),
    "base:docs/decisions/EE-339.json": JSON.stringify({ status: "in-force" }),
  };
  const ok = (stdout: string) => ({ status: 0, stdout, stderr: "" });
  const layer = ProcessFake(({ args = [] }) => {
    if (args[0] === "diff") return ok(`${code}\ndocs/master/builds/b5.json\n`);
    if (args[0] === "ls-tree") return ok("docs/master/D11-build-readiness\ndocs/master/README.md\n");
    const text = files[args[1] ?? ""];
    return text === undefined ? { status: 128, stdout: "", stderr: "not found" } : ok(text);
  });
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.equal(r.state, "ready");
  assert.deepEqual(r.builds, ["b5"]);
});

// Gates 4 to 6 (D11 build specs). Written before the bodies: the acceptance tests of docs/master/daedalus/builds/d11-gates-4-6.json.
const theSpec: BuildSpec = {
  version: 1,
  kinds: [{ kind: "build", model: "docs/master/daedalus/models/build-spec", design_cfg: "BuildSpec.cfg", bug_cfgs: ["BuildSpecNoFreeze.cfg"] }],
  effect: ["tools/repos/effect/packages/effect/src/Schema.ts"],
  edge_cases: [{ source: "BuildSpecNoFreeze.cfg", case: "a frozen test changed", test: "packages/daedalus/scripts/preflight-test.ts" }],
  acceptance: ["packages/daedalus/scripts/preflight-test.ts"],
  skeleton: "abc123",
  frozen: ["packages/daedalus/scripts/preflight-test.ts"],
  agreed_by: "cmsg_01TRojivaFzywKqAKrsycdv8ECsHE439HGnFRzR7RaP3E5",
};
const b7: BuildRecord = { ...b5, id: "b7", spec: theSpec };
const good: SpecEvidence = {
  models: new Map([["docs/master/daedalus/models/build-spec/BuildSpec.cfg", { holds: true }], ["docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg", { holds: false }]]),
  skeletonAncestor: true,
  specHashAtSkeleton: null,
  tests: new Map([["packages/daedalus/scripts/preflight-test.ts", { failedAtSkeleton: true, passesAtHead: true }]]),
  frozenChanged: [],
};
const ev = (e: Partial<SpecEvidence>) => new Map([["b7", { ...good, specHashAtSkeleton: specHash(theSpec), ...e }]]);

test("spec 6: a build with no spec and not on no-spec-builds.json is decided", () => {
  const r = readiness([code], [{ ...b5, id: "b8" }], main);
  assert.equal(r.state, "decided");
  assert.deepEqual(r.failing, ["spec/b8"]);
});
test("spec 7: a build on no-spec-builds.json skips gates 4 to 6", () => {
  assert.equal(readiness([code], [b5], main).state, "ready");
});
test("spec 8: TLC must hold the design config and break each bug config", () => {
  assert.equal(readiness([code], [b7], main, ev({})).state, "ready");
  const bugHolds = readiness([code], [b7], main, ev({ models: new Map([...good.models, ["docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg", { holds: true }]]) }));
  assert.equal(bugHolds.state, "decided");
  assert.deepEqual(bugHolds.failing, ["model/docs/master/daedalus/models/build-spec/BuildSpecNoFreeze.cfg"]);
  const designBreaks = readiness([code], [b7], main, ev({ models: new Map([...good.models, ["docs/master/daedalus/models/build-spec/BuildSpec.cfg", { holds: false }]]) }));
  assert.equal(designBreaks.state, "decided");
  assert.equal(readiness([code], [b7], main).state, "decided", "no evidence for a spec never passes");
});
test("spec 9: a skeleton that is not an ancestor, a changed spec, or a malformed agreement is modeled", () => {
  assert.equal(readiness([code], [b7], main, ev({ skeletonAncestor: false })).state, "modeled");
  assert.deepEqual(readiness([code], [b7], main, ev({ specHashAtSkeleton: "other" })).failing, ["spec-hash/b7"]);
  assert.equal(readiness([code], [{ ...b7, spec: { ...theSpec, agreed_by: "trust me" } }], main, ev({})).state, "modeled");
  assert.equal(wellFormedAgreement("EE-342"), true);
  assert.equal(wellFormedAgreement("cmsg_01TRojivaFzywKqAKrsycdv8ECsHE439HGnFRzR7RaP3E5"), true);
  assert.equal(wellFormedAgreement("verified"), false);
});
test("spec 10: a test that passed at the skeleton, fails at the head, or a frozen path changed is encoded", () => {
  const t = (failedAtSkeleton: boolean, passesAtHead: boolean) => ev({ tests: new Map([["packages/daedalus/scripts/preflight-test.ts", { failedAtSkeleton, passesAtHead }]]) });
  assert.equal(readiness([code], [b7], main, t(false, true)).state, "encoded");
  assert.equal(readiness([code], [b7], main, t(true, false)).state, "encoded");
  const frozen = readiness([code], [b7], main, ev({ frozenChanged: ["packages/daedalus/scripts/preflight-test.ts"] }));
  assert.equal(frozen.state, "encoded");
  assert.deepEqual(frozen.failing, ["frozen/b7"]);
});
test("spec 11: no-spec-builds.json may only shrink, and the spec hash ignores the skeleton and the agreement", () => {
  assert.deepEqual(noSpecAdded(["a", "b"], ["a"]), []);
  assert.deepEqual(noSpecAdded(["a"], ["a", "c"]), ["c"]);
  assert.equal(specHash(theSpec), specHash({ ...theSpec, skeleton: "def456", agreed_by: "EE-1" }));
  assert.notEqual(specHash(theSpec), specHash({ ...theSpec, acceptance: [] }));
});

test("a five-step line holds one glob: a comma, space or brace list does not decode, since it would match no file (#741)", async () => {
  const { Schema } = await import("effect");
  const { FiveStepEntry } = await import("./preflight.ts");
  const line = (paths: string) => ({ id: "e", date: "2026-12-17", lines: [{ paths, verdict: "keep", why: "x" }] });
  assert.doesNotThrow(() => Schema.decodeUnknownSync(FiveStepEntry)(line("docs/reference/**")));
  for (const bad of ["docs/reference/**, doc-claims.lock.json", "a b", "docs/{a,b}/**"]) {
    assert.throws(() => Schema.decodeUnknownSync(FiveStepEntry)(line(bad)), /one glob per line/);
  }
});

test("every five-step entry on main decodes, one glob per line", async () => {
  const { Schema } = await import("effect");
  const { readdirSync, readFileSync } = await import("node:fs");
  const { FiveStepEntry, FIVE_STEP } = await import("./preflight.ts");
  const dir = new URL(`../../../${FIVE_STEP}/`, import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    assert.doesNotThrow(() => Schema.decodeUnknownSync(FiveStepEntry)(JSON.parse(readFileSync(new URL(f, dir), "utf8"))), f);
  }
});

// Two agents and one real git remote: each has its own clone, claims are refs its git pushes, and the merge check is
// preflightClaims, the claim half of `preflight.ts --claims`, on the branch the agent pushed. A stand-in `gh` plays GitHub's API, which knows no pull request and
// no push here, so a claim's 24 hours run from the time it was taken.
interface Agent {
  readonly name: string;
  /** Takes a build. `meanwhile` runs after this agent has read who holds what and before it pushes its claim. */
  readonly take: (build: string, over?: { readonly on?: Date; readonly meanwhile?: () => Promise<unknown> }) => Promise<string>;
  /** Commits a build's files on the agent's own branch and pushes it. */
  readonly build: (build: string, files: readonly string[]) => void;
  /** Why the merge check refuses that branch. It merges when nothing does. */
  readonly check: (build: string) => Promise<readonly string[]>;
  readonly run: <A, E>(program: Effect.Effect<A, E, "naive/ClaimRefs">) => Promise<A>;
}
const twoAgents = async (body: (claude: Agent, hermes: Agent, github: { answers: (up: boolean) => void }) => Promise<void>): Promise<void> => {
  const ws = mkdtempSync(join(tmpdir(), "claims-two-agents-"));
  const path = process.env["PATH"];
  try {
    const git = (cwd: string, ...args: string[]): void => {
      const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
      assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    };
    const put = (cwd: string, files: Record<string, string>): void => {
      for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(cwd, f)), { recursive: true }); writeFileSync(join(cwd, f), text); }
      git(cwd, "add", "--all");
    };
    mkdirSync(join(ws, "bin"));
    writeFileSync(join(ws, "bin/gh"), `#!/bin/sh\n[ -e "${ws}/github-is-down" ] && exit 1\necho '[]'\n`);
    chmodSync(join(ws, "bin/gh"), 0o755);
    process.env["PATH"] = `${join(ws, "bin")}${delimiter}${path}`;
    git(ws, "init", "--quiet", "--bare", "--initial-branch=main", "origin");
    const clone = (name: string): string => {
      const dir = join(ws, name);
      git(ws, "clone", "--quiet", join(ws, "origin"), dir);
      git(dir, "remote", "set-url", "origin", "https://github.com/acme/shop.git");
      git(dir, "config", `url.${join(ws, "origin")}.insteadOf`, "https://github.com/acme/shop.git");
      // Git signs a claim's commit with the clone's own name.
      git(dir, "config", "user.name", name);
      git(dir, "config", "user.email", `${name}@example.test`);
      return dir;
    };
    const seed = clone("seed");
    git(seed, "switch", "--quiet", "--create", "main");
    put(seed, {
      "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n",
      "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-15", lines: [{ paths: "src/**", verdict: "add", why: "a test" }] }),
      "docs/decisions/EE-339.json": JSON.stringify({ status: "in-force" }),
      "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: ["b1", "b2"] }),
    });
    git(seed, "commit", "--quiet", "--message", "main");
    git(seed, "push", "--quiet", "origin", "main");
    const agent = (name: string): Agent => {
      const dir = clone(name), id = `${name}:s1`;
      const run: Agent["run"] = (program) => runPromise(program.pipe(Effect.provide(ClaimRefsGit(dir))));
      return {
        name: id, run,
        take: async (b, { on = new Date(), meanwhile = async () => undefined } = {}) => {
          const r = await run(Effect.gen(function* () {
            const refs = yield* ClaimRefs;
            return yield* Effect.result(takeClaim(b, id, `${name}/${b}`, "ready", on.toISOString() as Instant).pipe(
              Effect.provideService(ClaimRefs, { ...refs, list: () => refs.list().pipe(Effect.tap(() => Effect.promise(meanwhile))) })));
          }));
          return Result.isSuccess(r) ? "taken" : r.failure._tag;
        },
        build: (b, files) => {
          git(dir, "switch", "--quiet", "--force-create", `${name}/${b}`, "origin/main");
          put(dir, { [`docs/master/daedalus/builds/${b}.json`]: JSON.stringify({ ...b5, id: b }), ...Object.fromEntries(files.map((f) => [f, `${name} wrote this for ${b}\n`])) });
          git(dir, "commit", "--quiet", "--message", `${b}\n\nClaim: ${b} ${id}`);
          git(dir, "push", "--quiet", "--force", "origin", `${name}/${b}`);
        },
        check: (b) => runPromise(preflightClaims(dir, "origin/main", `${name}/${b}`, [b], false, { BuildRecord, frozenChanged })),
      };
    };
    await body(agent("claude"), agent("hermes"), { answers: (up) => up ? rmSync(join(ws, "github-is-down")) : writeFileSync(join(ws, "github-is-down"), "") });
  } finally {
    process.env["PATH"] = path;
    rmSync(ws, { recursive: true, force: true });
  }
};
const MERGES: readonly string[] = [];

test("two agents take one build at once and both build it, and only the one that holds it merges (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes) => {
    const took: string[] = [];
    took.push(await claude.take("b1", { meanwhile: async () => { took.push(await hermes.take("b1")); } }));
    assert.deepEqual(took, ["taken", "ClaimTaken"], "both read b1 free, and hermes pushed first");
    claude.build("b1", ["src/a.ts"]);
    hermes.build("b1", ["src/a.ts"]);
    assert.deepEqual(await hermes.check("b1"), MERGES);
    assert.deepEqual(await claude.check("b1"), [`build b1 is claimed by ${hermes.name}`]);
  });
});
test("two agents take two builds at once that change one file, and neither merges until one of them lets go (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes) => {
    assert.deepEqual(await Promise.all([claude.take("b1"), hermes.take("b2")]), ["taken", "taken"]);
    claude.build("b1", ["src/a.ts", "README.md"]);
    hermes.build("b2", ["src/b.ts", "README.md"]);
    assert.deepEqual(await claude.check("b1"), MERGES, "one page of the docs is not an overlap");
    assert.deepEqual(await hermes.check("b2"), MERGES);

    claude.build("b1", ["src/a.ts", "src/shared.ts"]);
    hermes.build("b2", ["src/b.ts", "src/shared.ts"]);
    assert.deepEqual(await claude.check("b1"), ["path src/shared.ts is also changed by build b2, claimed by hermes:s1"]);
    assert.deepEqual(await hermes.check("b2"), ["path src/shared.ts is also changed by build b1, claimed by claude:s1"]);

    assert.equal(await claude.run(releaseClaim("b1", { kind: "agent", agent: claude.name }, new Date().toISOString() as Instant)), true);
    assert.deepEqual(await hermes.check("b2"), MERGES);
    assert.deepEqual(await claude.check("b1"), ["build b1 is not claimed", "path src/shared.ts is also changed by build b2, claimed by hermes:s1"]);
  });
});
test("an agent whose claim expired while it worked does not merge beside the agent that took the build after it (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes, github) => {
    const HOUR = 3600_000, now = Date.now();
    assert.equal(await claude.take("b1", { on: new Date(now - 23 * HOUR) }), "taken");
    claude.build("b1", ["src/a.ts"]);
    assert.deepEqual(await claude.check("b1"), MERGES, "its claim is still live");
    assert.equal(await hermes.take("b1"), "Refused");
    assert.deepEqual(await hermes.run(expireClaims(new Date(now + HOUR).toISOString() as Instant)), ["b1"]);
    assert.equal(await hermes.take("b1"), "taken");
    hermes.build("b1", ["src/a.ts"]);
    assert.deepEqual(await hermes.check("b1"), MERGES);
    assert.deepEqual(await claude.check("b1"), ["build b1 is claimed by hermes:s1"]);
    github.answers(false);
    await assert.rejects(hermes.check("b1"), { _tag: "CannotRun" }, "claims nobody can read never pass");
    github.answers(true);
    assert.deepEqual(await hermes.check("b1"), MERGES);
  });
});
