// `preflight.ts --claims` on two agents and one real git remote (D11, "Claims: one agent per build"): the holder of a build
// passes, everyone else is told who holds it, and the command always ends with a verdict.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { Effect, Result } from "effect";
import { ClaimRefs, ClaimRefsGit, expireClaims, releaseClaim, takeClaim } from "./claims.ts";
import { runPromise, type CoreServices } from "../../effect-base/src/run.ts";
import type { Instant } from "../../statechart/src/machine.ts";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const b5 = { id: "b5", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };

// Two agents and one real git remote: each has its own clone, claims are refs its git pushes, and the merge check is the
// command main requires, in a process of its own. A stand-in `gh` plays GitHub's API, which knows no pull request and
// no push here, so a claim's 24 hours run from the time it was taken.
interface Agent {
  readonly name: string;
  /** Takes a build. `meanwhile` runs after this agent has read who holds what and before it pushes its claim. */
  readonly take: (build: string, over?: { readonly on?: Date; readonly meanwhile?: () => Promise<unknown> }) => Promise<string>;
  /** Commits a build's files on the agent's own branch and pushes it. */
  readonly build: (build: string, files: readonly string[]) => void;
  /** The merge check on that branch: it merges on exit 0, and otherwise says why. */
  readonly check: (build: string) => { readonly exit: number | null; readonly why: readonly string[] };
  readonly run: <A, E>(program: Effect.Effect<A, E, "naive/ClaimRefs" | CoreServices>) => Promise<A>;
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
        check: (b) => {
          const r = spawnSync(process.execPath, [PREFLIGHT, "--root", dir, "--base", "origin/main", "--head", `${name}/${b}`, "--claims"], { encoding: "utf8" });
          return { exit: r.status, why: r.stdout.split("\n").filter((l) => l.startsWith("FAIL")) };
        },
      };
    };
    await body(agent("claude"), agent("hermes"), { answers: (up) => up ? rmSync(join(ws, "github-is-down")) : writeFileSync(join(ws, "github-is-down"), "") });
  } finally {
    process.env["PATH"] = path;
    rmSync(ws, { recursive: true, force: true });
  }
};
const passes = { exit: 0, why: [] };

test("NoOverlap: two agents take one build at once and both build it, and only the one that holds it merges (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes) => {
    const took: string[] = [];
    took.push(await claude.take("b1", { meanwhile: async () => { took.push(await hermes.take("b1")); } }));
    assert.deepEqual(took, ["taken", "ClaimTaken"], "both read b1 free, and hermes pushed first");
    claude.build("b1", ["src/a.ts"]);
    hermes.build("b1", ["src/a.ts"]);
    assert.deepEqual(hermes.check("b1"), passes);
    assert.deepEqual(claude.check("b1"), { exit: 1, why: [`FAIL  claim: build b1 is claimed by ${hermes.name}`] });
  });
});
test("NoOverlap: two agents take two builds at once that change one file, and neither merges until one of them lets go (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes) => {
    assert.deepEqual(await Promise.all([claude.take("b1"), hermes.take("b2")]), ["taken", "taken"]);
    claude.build("b1", ["src/a.ts", "README.md"]);
    hermes.build("b2", ["src/b.ts", "README.md"]);
    assert.deepEqual(claude.check("b1"), passes, "one page of the docs is not an overlap");
    assert.deepEqual(hermes.check("b2"), passes);

    claude.build("b1", ["src/a.ts", "src/shared.ts"]);
    hermes.build("b2", ["src/b.ts", "src/shared.ts"]);
    assert.deepEqual(claude.check("b1"), { exit: 1, why: ["FAIL  claim: path src/shared.ts is also changed by build b2, claimed by hermes:s1"] });
    assert.deepEqual(hermes.check("b2"), { exit: 1, why: ["FAIL  claim: path src/shared.ts is also changed by build b1, claimed by claude:s1"] });

    assert.equal(await claude.run(releaseClaim("b1", { kind: "agent", agent: claude.name }, new Date().toISOString() as Instant)), true);
    assert.deepEqual(hermes.check("b2"), passes);
    assert.deepEqual(claude.check("b1"), { exit: 1, why: ["FAIL  claim: build b1 is not claimed", "FAIL  claim: path src/shared.ts is also changed by build b2, claimed by hermes:s1"] });
  });
});
test("NoOverlap: an agent whose claim expired while it worked does not merge beside the agent that took the build after it (a stand-in plays GitHub's API)", async () => {
  await twoAgents(async (claude, hermes, github) => {
    const HOUR = 3600_000, now = Date.now();
    assert.equal(await claude.take("b1", { on: new Date(now - 23 * HOUR) }), "taken");
    claude.build("b1", ["src/a.ts"]);
    assert.deepEqual(claude.check("b1"), passes, "its claim is still live");
    assert.equal(await hermes.take("b1"), "Refused");
    assert.deepEqual(await hermes.run(expireClaims(new Date(now + HOUR).toISOString() as Instant)), ["b1"]);
    assert.equal(await hermes.take("b1"), "taken");
    hermes.build("b1", ["src/a.ts"]);
    assert.deepEqual(hermes.check("b1"), passes);
    assert.deepEqual(claude.check("b1"), { exit: 1, why: ["FAIL  claim: build b1 is claimed by hermes:s1"] });
    github.answers(false);
    assert.equal(hermes.check("b1").exit, 2, "claims nobody can read never pass");
    github.answers(true);
    assert.deepEqual(hermes.check("b1"), passes);
  });
});
