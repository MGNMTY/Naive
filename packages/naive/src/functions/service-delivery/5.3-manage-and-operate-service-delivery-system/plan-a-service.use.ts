// A founder has a service on sale and one laptop, and asks Naive what else it takes. A real model writes the plan, the
// founder sends it back once with a reason, and agrees the second one. All of it is practice text.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
// It asks a real model at least twice, on the account whose key NAIVE_MODEL_KEY holds. The key is never read or shown here.
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** Writes one record down, as the person: `naive <record> write`, with what it holds typed in. */
const writeDown = (at: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder', "sh", at, JSON.stringify(record), ...NAIVE];
const written = { exit: 0, words: ['"note": "written"', '"draft": false'] };
const YES = "naive process yes (\\S+)";

const OFFER = {
  id: "test-interviews", name: "TEST interviews", outcome: "TEST The customer knows what ten of their own users find hard", price_model: "fixed", status: "offered",
  includes: ["TEST ten recorded video calls with the customer's users", "TEST a written report of what they said", "TEST one live presentation of the report"],
  equipment: [{ what: "TEST laptop with a camera" }],
};
const LAPTOP = { id: "test-laptop", name: "TEST laptop with a camera", category: "computer", holds_data: true, custodian: null, acquired: "2026-01-10", cost: 100, currency: "USD", ownership: "owned", status: "in-use" };
const PLAN = "service-delivery/service-systems/test-interviews-system";

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "plan-a-service",
  who: "a founder with a service to sell and one laptop",
  wants: "A founder is told by a real model what a service is delivered on, corrects it once and agrees it",
  world: (given: { readonly folder: string; readonly database?: string }) =>
    Effect.succeed({ ...given, env: { NAIVE_NOW: "2026-12-26T09:00:00Z", NAIVE_MODEL_BASE_URL: "https://api.anthropic.com/v1", NAIVE_MODEL: "claude-sonnet-5-6" } }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I write down what I sell", at: ["harness", "records"], command: writeDown("service-delivery/offers/test-interviews", OFFER), sees: written },
    { _tag: "Type", says: "I write down the laptop I have", at: ["harness", "records"], command: writeDown("assets/register/test-laptop", LAPTOP), sees: written },
    {
      _tag: "Type", says: "I ask what it takes to deliver it, and a model writes a plan that covers everything I promise and uses my laptop", at: ["harness", "work-catalogue", "rules"], command: inside("process", "5.3.1"),
      sees: { exit: 5, words: ["Is this what your service is delivered on?", "on record as test-laptop", "Nobody answers for the whole yet."] }, keep: { name: "first", from: YES },
    },
    {
      _tag: "Type", says: "I send it back: somebody else has to read the report first. The model writes it again and I am told why I am asked again", at: ["decisions", "work-catalogue", "rules"],
      command: inside("process", "no", "{first}", "--by", "Founder", "--why", "Nobody checks the report. Add a second person, in a role of their own, who reads every report before the customer gets it"),
      sees: { exit: 5, words: ["You said no to the last plan: Nobody checks the report", "on record as test-laptop"] }, keep: { name: "second", from: YES },
    },
    {
      _tag: "Type", says: "I agree it, and say who answers for it and how much it can carry", at: ["decisions", "state"],
      command: inside("process", "yes", "{second}", "--by", "Founder", "--set", "owner=Founder", "--set", 'capacity={"amount":2,"unit":"TEST customers","per":"month"}'), sees: { exit: 0 },
    },
    { _tag: "Type", says: "I read the plan, and it is agreed", at: ["records", "state"], command: inside(PLAN, "read"), sees: { exit: 0, words: ['"status": "planned"', '"owner": "Founder"', '"fixed_asset": "test-laptop"'] } },
    { _tag: "Type", says: "I look at what Naive asked for because I do not have it", at: ["records"], command: inside("operations/requests", "read"), sees: { exit: 0, not: ["wants-fixed-asset"] } },
  ],
};
