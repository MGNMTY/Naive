// Somebody drew the invitation in a BPMN editor and wants to know whether Naive runs it, and what each way through it does.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/engine/order/order.use.ts --write
import { Effect } from "effect";

const at = (file: string): string => new URL(file, import.meta.url).pathname;
const chart = (...words: readonly string[]): readonly string[] => ["node", at("./try-chart.ts"), at("./invite.bpmn"), ...words];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "order",
  who: "somebody who drew the invitation in a BPMN editor",
  wants: "Somebody finds out whether Naive runs their chart, and what it does",
  world: (given: { readonly folder: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I ask what happens when nobody says anything, and it stops at the founder's yes", at: ["order"],
      command: chart(), sees: { exit: 1, words: ["Write the draft", "It waits at yes"], not: ["Send the mail"] },
    },
    {
      _tag: "Type", says: "I say yes, and a clear no comes back", at: ["order"],
      command: chart("yes", "reply", "read:read_as=no"), sees: { exit: 0, words: ["Send the mail", "Read the reply", "It ends at said-no."], not: ["Send the reminder"] },
    },
    {
      _tag: "Type", says: "I say yes, and nobody answers", at: ["order"],
      command: chart("yes"), sees: { exit: 0, words: ["Send the reminder", "It ends at no-answer."] },
    },
    {
      _tag: "Type", says: "I say yes, and the address does not exist", at: ["order"],
      command: chart("yes", "send!no-such-address"), sees: { exit: 0, words: ["It ends at not-sent."], not: ["A reply, or five days"] },
    },
    {
      _tag: "Type", says: "I change a task to a script, which Naive does not run, and it names each one", at: ["order"],
      command: ["sh", "-c", `sed s/serviceTask/scriptTask/g ${at("./invite.bpmn")} > changed.bpmn && node ${at("./try-chart.ts")} changed.bpmn`],
      sees: { exit: 1, words: ["draft: Naive does not run this kind of ScriptTask", "remind: Naive does not run"] },
    },
    {
      _tag: "Type", says: "I mistype the name of a place", at: ["order"],
      command: chart("yess"), sees: { exit: 2, words: ["the chart has no place called yess"] },
    },
  ],
};
