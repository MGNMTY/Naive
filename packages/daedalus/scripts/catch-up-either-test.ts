// One line serves a pair (EE-629, docs/master/D11-build-readiness/gates-before-work.md part 1, CU-3): when two open
// pull requests overlap, a line in either body that says how they relate counts for both, and until one of them has
// written it neither passes. The rule is pure and every input is in memory.
import { test } from "node:test";
import assert from "node:assert/strict";
import { gateOf, overlaps, topicOf, answersOf, type OpenWork } from "./catch-up.ts";
import type { Edge } from "../src/checks/check-view-interfaces.ts";

const B15 = "docs/master/B15-programs/README.md";
/** An open pull request, its body read the way the gate reads its own. */
const pull = (pr: number, files: readonly string[], body = ""): OpenWork & { readonly body: string } =>
  ({ ref: { pr }, topic: topicOf(files, []), files, lines: answersOf(body), body });
const run = (self: OpenWork & { readonly body: string }, others: readonly OpenWork[], uses: readonly Edge[] = []) =>
  gateOf(self.ref, overlaps(self.topic, others, uses), answersOf(self.body),
    new Set([self, ...others].map((o) => ("pr" in o.ref ? `#${o.ref.pr}` : o.ref.branch))), new Set());

const names = (pr: number, answer = "independent") => `## Caught up\n- #${pr} ${answer}: the runner, not the docs.\n`;

test("a newer pull request that names the older one does not hold the older one up", () => {
  const older = pull(1, [B15]), newer = pull(2, [B15], names(1));
  assert.deepEqual(run(older, [newer]), { state: "caught up", failing: [] });
  assert.deepEqual(run(newer, [older]), { state: "caught up", failing: [] });
});

test("a line of the older one counts for the newer one too", () => {
  const older = pull(1, [B15], names(2)), newer = pull(2, [B15]);
  assert.deepEqual(run(newer, [older]), { state: "caught up", failing: [] });
});

test("until one of the two has written the line, neither passes, whichever opened first", () => {
  const older = pull(1, [B15]), newer = pull(2, [B15]);
  assert.match(run(older, [newer]).failing.join("\n"), /#2/);
  assert.match(run(newer, [older]).failing.join("\n"), /#1/);
});

test("a line of the other that names a third pull request, gives no reason or gives no answer counts for nobody", () => {
  const older = pull(1, [B15]);
  for (const body of [names(3), "## Caught up\n- #1 independent\n", names(1, "unrelated"), "## Why\n- #1 independent: above the heading.\n"]) {
    assert.match(run(older, [pull(2, [B15], body)]).failing.join("\n"), /#2/, body);
  }
});

test("each pair needs its own line: one named and one not leaves the one not named", () => {
  const v = run(pull(1, [B15]), [pull(2, [B15], names(1)), pull(3, [B15])]);
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /#3/);
});

test("an after line holds the one that wrote it, and not the one it waits for", () => {
  const first = pull(1, [B15]), second = pull(2, [B15], names(1, "after"));
  assert.deepEqual(run(first, [second]).failing, []);
  assert.match(run(second, [first]).failing.join("\n"), /#1.*merged/);
});

test("its own broken line still fails, though the other's line is whole", () => {
  const v = run(pull(1, [B15], "## Caught up\n- #2 independent\n"), [pull(2, [B15], names(1))]);
  assert.match(v.failing.join("\n"), /#2.*reason/);
});

test("an overlap only one of the two is asked about still needs a line from one of them", () => {
  // 2 changes a contract the view of 1 uses, so 1 lists 2 and 2 does not list 1. Asking only the newer one asks nobody.
  const uses: Edge[] = [{ from: "B15", to: "B2", member: "B2:element" }];
  const user = pull(1, [B15]), changer = (body: string) => pull(2, ["docs/master/B2-the-element-contract-icom/kinds/element.json"], body);
  assert.equal(run(changer(""), [user], uses).state, "nothing owed");
  assert.match(run(user, [changer("")], uses).failing.join("\n"), /#2/);
  assert.deepEqual(run(user, [changer(names(1))], uses).failing, []);
});
