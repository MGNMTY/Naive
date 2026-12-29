// A founder works on the people of the business in the order that suits them. No process waits for another one to finish:
// each looks for the records it reads, asks for the one that is missing, and goes on once it is there. The leaflet at the
// end is written by code, so no model is asked in this play.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** One record as a founder keeps it: written from a file, in their own name. */
const keep = (route: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'printf %s "$1" > record.json; shift; "$@" --input record.json --as person', "sh", JSON.stringify(record), ...NAIVE, route, "write"];
/** A test study. */
const STUDY = { id: "test-study", question: "TEST ONLY why do people stay?", findings: [{ id: "f1", statement: "TEST ONLY finding" }], conclusion: "TEST ONLY conclusion" };

export const use = {
  id: "start-with-people",
  who: "a founder who wants to tell the team what a study of the people here found, and has worked out no strategy for people",
  wants: "A founder starts with any part of the work on people",
  world: (given: Readonly<Record<string, unknown>>) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I ask it to tell the team what a study found, and it asks me for the study", at: ["harness", "work-catalogue", "order"],
      command: inside("process", "7.7.8"), sees: { words: ["The research synthesis is not written down yet", "Communicate workforce analysis outcomes"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I start on how the first weeks go, without finishing anything else", at: ["harness", "work-catalogue", "order"],
      command: inside("process", "7.3.1"), sees: { words: ["Monitor and update employee onboarding program"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I record the study, as approved", at: ["harness", "records"],
      command: keep("validation/research-syntheses/test-study", { ...STUDY, status: "approved" }), sees: { exit: 0, words: ["\"draft\": false"] },
    },
    {
      _tag: "Type", says: "I run it again, and the summary is written", at: ["harness", "work-catalogue", "rules"],
      command: inside("process", "7.7.8"), sees: { words: ["summary-test-study is written"] },
    },
    {
      _tag: "Type", says: "I look at the summary", at: ["harness", "records"],
      command: inside("interface/artifact/summary-test-study", "read"), sees: { exit: 0, words: ["why do people stay?", "validation/research-syntheses/test-study"] },
    },
  ],
};
