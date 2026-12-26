// Somebody wrote rules for the records of an interview and wants to know whether Naive runs them, and what they find.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/engine/rules/rules.use.ts --write
import { Effect } from "effect";

const at = (file: string): string => new URL(file, import.meta.url).pathname;
const links = { "outreach.contact": "contact", "interview.contact": "contact", "interview.came_from": "outreach", "need.narrower_than": "need", "interview_need.interview": "interview", "interview_need.need": "need" };
/** Made up. One interview was held, and `consent` says when the guest agreed to being recorded. */
const records = (consent: string | null): string => JSON.stringify({ links, records: [
  { type: "contact", id: "p-1", fields: { said_no_at: null } },
  { type: "interview", id: "i-1", fields: { contact: "p-1", status: "held", consent_at: consent } },
  { type: "need", id: "n-1", fields: { target: true } },
] });
const tries = (first: string, ...after: readonly string[]): readonly string[] => ["sh", "-c", `${first}\nnode ${[at("./check-rules.ts"), ...after].join(" ")}`];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "rules",
  who: "somebody who wrote rules for the records of an interview",
  wants: "Somebody finds out whether Naive runs their rules, and what is wrong between their records",
  world: (given: { readonly folder: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I ask whether Naive runs my rules, and which fields they read", at: ["rules"],
      command: ["node", at("./check-rules.ts"), at("./interview.ttl")], sees: { exit: 0, words: ["Naive runs these rules", "interview (came_from, consent_at, contact, status)"] },
    },
    {
      _tag: "Type", says: "I check three records, each right by itself, and hear what to do about two", at: ["rules"],
      command: tries(`echo '${records(null)}' > records.json`, at("./interview.ttl"), "records.json"),
      sees: { exit: 1, words: ["2 found in 3 records", "interview/i-1: It was held, and nobody agreed", "need/n-1: This need is the target"] },
    },
    {
      _tag: "Type", says: "I mend the interview, and only what is good to know is left", at: ["rules"],
      command: tries(`echo '${records("2026-12-02T10:00:00Z")}' > records.json`, at("./interview.ttl"), "records.json"),
      sees: { exit: 0, words: ["1 found in 3 records", "need/n-1: This need is the target"], not: ["interview/i-1"] },
    },
    {
      _tag: "Type", says: "I mistype a part of a rule, which would otherwise find nothing for ever", at: ["rules"],
      command: tries(`sed s/sh:minCount/sh:minCuont/ ${at("./interview.ttl")} > changed.ttl`, "changed.ttl"),
      sees: { exit: 1, words: ["sh:minCuont: Naive does not run this part of SHACL"] },
    },
    {
      _tag: "Type", says: "I give it a file that holds no records", at: ["rules"],
      command: tries("echo '[]' > records.json", at("./interview.ttl"), "records.json"), sees: { exit: 2, words: ["records.json does not hold records"], not: ["Nothing is wrong"] },
    },
  ],
};
