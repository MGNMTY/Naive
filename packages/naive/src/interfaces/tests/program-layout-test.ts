// A program finds the records of a business whatever layout keeps them on disk. For every layout the code supports, a
// real init makes the business, a person writes a goal and the constraints through the real door, and then the same
// goal is found by a prerequisite, by a program's entry guard, its task and its exit check, and by an import. The
// record the program itself writes through the door is read back by its next activity.
//
// `LAYOUTS` is typed by the `Layout` of core/venture-paths.ts, so a new layout with no line here fails the type check.
//
//   node packages/naive/src/interfaces/tests/program-layout-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { ManagedRuntime, Option } from "effect";
import { runPromise } from "../../core/effect/run.ts";
import { layoutOf, ventureFile, type Layout } from "../../core/venture-paths.ts";
import { readConfig, writeConfig } from "../../engine/naive-config.ts";
import { prerequisitesOf } from "../../engine/prerequisites.ts";
import { importRecord } from "../../engine/program/import.ts";
import { activity, every, has, process as programFor, task } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { Constraints } from "../../records/types/constraints.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { call } from "../../router/router.ts";

const INIT = fileURLToPath(new URL("../../engine/init-venture.ts", import.meta.url));
/** Every layout, and the folder it keeps the goals in, so a case that quietly ran on another layout fails. */
const LAYOUTS = {
  flat: "strategy/goals",
  structured: "k-base/strategy/goals",
  src: "src/strategy/strategy/goals",
  hidden: ".naive/records/strategy/goals",
} as const satisfies Readonly<Record<Layout, string>>;

const GOALS = "strategy/goals", LIMITS = "strategy/constraints", REQUESTS = "operations/requests", ID = "one-studio";
const goal = { id: ID, statement: "Run one studio that pays for itself", kind: "venture", status: "active" };
const limits = { must_not: [{ id: "no-debt", statement: "Never borrow to buy", why: "One bad winter would close us" }] };

/** The first activity's guard, task and exit check each read the goal, and the second reads what the first wrote. */
const program = programFor({ id: "1.1.5", level: 3 }, {
  maxTries: 1,
  activities: {
    "1.1.5.1": activity({
      title: "Ask for each goal",
      entry: has(GOALS, LIMITS),
      exit: every(GOALS, "is active", (g) => g.value["status"] === "active" ? null : "not active"),
      tasks: {
        "1.1.5.1.N1": task.code.compute({
          title: "Raise one request for each goal", reads: [GOALS], writes: REQUESTS,
          compute: (f) => (f.records.get(GOALS) ?? []).map((g) => {
            const id = `for-${g.id}`;
            return { id, value: { id, wants: "ownership", about: `Who owns ${g.id}`, from: "1.1.5.1", basis: [`${GOALS}/${g.id}`], raised: f.today, status: "requested" } };
          }),
        }),
      },
    }),
    "1.1.5.2": activity({
      title: "Read the requests back",
      entry: has(REQUESTS),
      exit: every(REQUESTS, "rests on a goal", (r) => JSON.stringify(r.value["basis"]) === JSON.stringify([`${GOALS}/${ID}`]) ? null : "names no goal"),
      tasks: {},
    }),
  },
});

const base = mkdtempSync(join(tmpdir(), "naive-program-layout-"));
after(() => rmSync(base, { recursive: true, force: true }));

for (const [layout, folder] of Object.entries(LAYOUTS)) {
  test(`on the ${layout} layout a record written through the door is found by a prerequisite, a program and an import`, async () => {
    const workspace = join(base, layout), dir = join(workspace, "shop");
    const made = spawnSync(process.execPath, [INIT, dir, "shop", "--layout", layout], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stdout + made.stderr);
    assert.equal(layoutOf(dir), layout);
    writeConfig(dir, { ...readConfig(dir), prerequisites: { set_by: { person: "Torian", at: "2026-12-22T09:00:00Z" }, workflows: { "strategy/1.3.6": { records: [GOALS] } } } });
    const blockedBy = () => prerequisitesOf(dir, "strategy/1.3.6").missing.map((m) => m.ref);
    const imported = (type: typeof Goal | typeof Constraints | typeof Request) =>
      runPromise(importRecord(dir, type, { element: "1.1.5", run: "r1" }, { required: false, today: "2026-12-22" }))
        .then((found) => Option.getOrElse(found, () => []).map((r) => r.id));
    assert.ok(blockedBy().includes(GOALS), "with no goal the prerequisite blocks");
    assert.deepEqual(await imported(Goal), []);

    for (const [route, input] of [[`${GOALS}/${ID}`, goal], [LIMITS, limits]] as const) {
      const wrote = await call({ venture: "./shop", workspace, route, action: "write", input, actor: "person", actor_id: "torian" });
      assert.ok(wrote.ok, `${route}: ${wrote.error}`);
    }
    assert.ok(existsSync(join(dir, folder, `${ID}.json`)), `the door keeps the goal in ${folder}/`);

    assert.ok(!blockedBy().includes(GOALS), "the prerequisite finds the goal");
    const runtime = ManagedRuntime.make(programLayer(program, dir));
    const trace = await runtime.runPromise(runProgram(program, dir)).finally(() => runtime.dispose());
    assert.equal(trace.outcome, "done", trace.why);
    assert.deepEqual(trace.lines.filter((l) => l.state).map((l) => `${l.activity} ${l.state}`), ["1.1.5.1 open", "1.1.5.1 met", "1.1.5.2 open", "1.1.5.2 met"]);
    const request = JSON.parse(readFileSync(ventureFile(dir, `${REQUESTS}/for-${ID}.json`), "utf8")) as { basis?: unknown };
    assert.deepEqual(request.basis, [`${GOALS}/${ID}`], "the task read the goal it wrote the request for");

    assert.deepEqual(await imported(Goal), [ID]);
    assert.deepEqual(await imported(Constraints), ["constraints"]);
    assert.deepEqual(await imported(Request), [`for-${ID}`]);
  });
}
