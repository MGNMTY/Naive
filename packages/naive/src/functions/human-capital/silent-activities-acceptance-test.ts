// The acceptance tests of the activities that write no record today. RED ON PURPOSE: each activity fails here until it is
// built to silent-activities.ts, and a person agrees that specification first. Nobody weakens one to make it pass.
//
// Each activity runs alone on a test business (run-one-activity-for-tests.ts): once with every input good, once with each
// input missing, not good enough and taken back, once more after each input changes, and once more after a person has
// answered the record and an input changes. Every field is compared with the specification, and any other field or file
// the run touched is named.
//
// The router lets Human Capital's agent write a meeting or an artifact only once programs-facts.json, which is made from the programs,
// says that one of its tasks does. So 7.3.1.3 and 7.7.8.3 pass only after that file is made again.
//
//   node packages/naive/src/functions/human-capital/silent-activities-acceptance-test.ts
//   node packages/naive/src/functions/human-capital/silent-activities-acceptance-test.ts 7.1.1.5   only that one
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import type { Program } from "../../engine/program/program.ts";
import { programs } from "./programs.ts";
import { type Case, problemsOf, seedOf } from "./run-one-activity-for-tests.ts";
import { type Input, SILENT } from "./silent-activities.ts";

/** When somebody joins or leaves, these processes wait instead of starting at once: each with the record that starts it then (EE-704). */
const STARTS_LATER: Readonly<Record<string, string>> = { "7.3.1 people": "training-record" };
const only = process.argv.slice(2);
const programOf = (activity: string): Program => {
  const p = programs.find((x) => activity === x.id || activity.startsWith(`${x.id}.`));
  assert.ok(p, `no program performs ${activity}`);
  return p;
};

for (const s of SILENT.filter((x) => !only.length || only.includes(x.activity))) {
  const what = s.writes.wants ? `asks for a ${s.writes.wants.id}` : `writes a ${s.writes.record.id}`;
  describe(`${s.activity} ${what}`, () => {
    const holds = (name: string, when: Case, i?: Input): void => void test(name, async () => { assert.deepEqual(await problemsOf(s, programOf(s.activity), when, i), []); });
    holds(`it ${what} from ${s.from.map((i) => i.reads.id).join(", ")}, field by field`, "good");
    for (const i of s.from) {
      const does = i.without === "waits" ? "it writes nothing and names it" : "it goes on without it, graded lower", type = i.reads.id;
      holds(`with no ${type}, ${does}`, "missing", i);
      if (i.enough !== null) holds(`with a ${type} that is not good enough (${i.enough}), ${does}`, "not good enough", i);
      if (seedOf(i.reads).back) holds(`with a ${type} that was taken back, ${does}`, "taken back", i);
      holds(`after the ${type} changes, what is still open is drawn up again`, "changed", i);
      holds(`after a person answered and the ${type} changes, the answered record stands`, "answered", i);
      const p = programOf(s.activity), later = STARTS_LATER[`${p.id} ${type}`];
      if (later) void test(`a change to the ${type} waits for the next ${later}`, () => {
        const startsOn = (id: string): boolean => p.triggers?.some((t) => t.kind === "record-state" && t.type.id === id) ?? false;
        assert.ok(!startsOn(type), `a change to the ${type} starts process ${p.id} at once`);
        assert.ok(startsOn(later), `nothing starts process ${p.id} on a ${later}`);
      });
      else void test(`a change to the ${type} opens it again`, () => {
        assert.ok(p.triggers?.some((t) => t.kind === "record-state" && t.type.id === type), `nothing starts process ${p.id} when a ${type} changes`);
      });
    }
  });
}
