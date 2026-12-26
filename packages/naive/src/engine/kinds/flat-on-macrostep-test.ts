/**
 * Every flat kind still follows its table now that `step` runs on the statechart machine (EE-499, the kernel's
 * adoption step 2). The oracle is the table's own rule, written here and sharing no code with the machine: the first
 * row from this state on this event whose guards all hold wins. Each kind is tried in each of its states, on each of
 * its events and under each way its guards can answer, which is every case of the control and not a sample.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { describe, type Instant, type StepCtx } from "../../../../kernel/src/machine/machine.ts";
import { KINDS } from "./index.ts";

const ctx: StepCtx = { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as Instant, depends: () => [], override: null, party: () => true, admitted: true };

test("every flat kind follows its table on the statechart machine", () => {
  let cases = 0, kinds = 0;
  for (const kind of KINDS.map((k) => describe(k as Parameters<typeof describe>[0]))) {
    if (kind.initial === null || kind.table.states.some((s) => s.nested)) continue;
    kinds++;
    const guards = [...new Set(kind.table.moves.flatMap((m) => m.when))];
    assert.ok(guards.length <= 12, `${kind.id} has ${guards.length} guards, too many to try every answer`);
    for (let answers = 0; answers < 2 ** guards.length; answers++) {
      const holds = guards.filter((_, i) => Math.floor(answers / 2 ** i) % 2 === 1), step = kind.stepByGuards(holds);
      for (const { s } of kind.table.states) for (const { kind: event } of kind.table.events) {
        const rows = kind.table.moves.filter((m) => m.from === s && m.on === event), row = rows.find((m) => m.when.every((g) => holds.includes(g)));
        const out = step({ s, data: {}, causes: [] }, event, {}, ctx);
        const at = `${kind.id}: ${s} on ${event}, holding ${holds.join(", ") || "no guard"}`;
        cases++;
        assert.equal(out.moved, row !== undefined, at);
        assert.equal(out.to.s, row === undefined || row.to === "same" ? s : row.to, at);
        assert.equal(out.to.cfg, undefined, `${at}: a flat kind's state is its one status`);
        if (!row) assert.equal(out.refused?.rule, rows.length ? "guard" : "no-row", at);
      }
    }
  }
  assert.ok(kinds > 100 && cases > 100_000, `${kinds} kinds and ${cases} cases`);
});
