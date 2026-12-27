// A founder with nothing on record yet asks for sales goals and measures: process 3.4.4 from its start to its end, on
// Postgres. The process finishes and both of its records are kept. The last step fails today: the choice it opened is in
// the database, and the command that lists what a founder has to decide reads the folder only.
//
// What is real: every command, the founder's answers, the checks on what is written, and every row. What stands in: the
// words a model would write, which are the saved answers below, handed over with --fixtures. The tables and the founder are
// there before the first step, because no command makes them yet.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { aFounderOnPostgres, FOUNDER } from "../../a-founder-on-postgres-for-uses.ts";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];

const by = { kind: "agent", id: "marketing-and-sales-agent" };
const VALUE = "Value won: the value of every won opportunity, added up each month in the currency it was sold in. The business acts when a quarter passes with nothing won. Who answers for it is still to be named.";
const words = {
  askForGoal: [{ id: "wants-goal-sales-2026", about: "A goal for selling, whatever is sold, with a number and a date. No business goal on record says what sales have to bring, so no number is proposed here.", basis: [] }],
  offerMeasures: [{ id: "sales-measures", candidates: [
    { id: "value-won", label: VALUE, why: "It needs only a value on each opportunity, and one figure is quick to read.", proposed_by: by, evidence: [] },
    { id: "value-and-share-won", label: `${VALUE} Share won: won opportunities out of all that closed, counted each quarter, in percent. The business acts when it is lower than in the quarter before.`, why: "The second measure tells too few buyers apart from an offer that buyers turn down.", proposed_by: by, evidence: [] },
  ] }],
};

export const use = {
  id: "say-how-sales-are-measured",
  who: "a test founder on the first day, with nothing on record",
  wants: "A founder is asked how sales are to be measured",
  world: (given: { readonly folder: string; readonly database?: string }) => aFounderOnPostgres(given, words),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    {
      _tag: "Type", says: "I ask for sales goals and measures, and Naive says it has no AI model to write with", at: ["harness", "work-catalogue", "outside-tools"], command: inside("process", "3.4.4"),
      sees: { exit: 5, words: ["This work asks an AI model, and it cannot be used"], not: ["is blocked"] }, keep: { name: "model", from: "naive process yes (\\S+)" },
    },
    {
      _tag: "Type", says: "I let it go on, with saved words in place of a model, and it finishes", at: ["harness", "runtime", "rules"], command: inside("process", "yes", "{model}", "--by", FOUNDER, "--fixtures", "../answers.json"),
      sees: { words: ["Your yes is recorded, Founder.", "Done: Establish sales goals and measures"] },
    },
    {
      _tag: "Row", says: "I look at what is kept: a request for a sales goal, and an open choice between two ways to measure", at: ["records", "state"],
      sql: "select type, id, via as written_by, person as for_whom, value->>'status' as status, json_array_length(value->'candidates') as choices from version where via = 'marketing-and-sales-agent' order by type",
      sees: { exit: 0, words: ["decision-record,sales-measures,marketing-and-sales-agent,Founder,open,2", "request,wants-goal-sales-2026,marketing-and-sales-agent,Founder,requested"] },
    },
    { _tag: "Type", says: "I look at the decisions that wait on me, and the choice is there", at: ["harness", "decisions"], command: inside("decisions"), sees: { exit: 0, words: ["sales-measures"] } },
  ],
};
