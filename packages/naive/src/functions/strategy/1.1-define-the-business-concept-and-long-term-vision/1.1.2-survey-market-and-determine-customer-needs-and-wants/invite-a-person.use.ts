// A founder invites a person to an interview, as that founder would do it: it fails today, and it passes when the thing is
// built. The person is a test person, and no mail is sent.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "invite-a-person",
  who: "a founder on the first day, who knows one person to interview",
  wants: "A founder invites a person to an interview",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I start asking customers what they need, and Naive asks me whom to invite", at: ["harness", "work-catalogue", "order", "rules"],
      command: inside("process", "1.1.2"), sees: { exit: 5, words: ["invite"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I look at what waits on me, and the invitation is there for my yes", at: ["harness", "decisions", "identity"],
      command: inside("process"), sees: { exit: 0, words: ["invite", "naive process yes"] },
      keep: { name: "question", from: "naive process yes (\\S+)" },
    },
    {
      _tag: "Kill", says: "I say yes, and my computer dies while the mail is on its way", at: ["runtime", "outside-tools", "own-mail"],
      command: inside("process", "yes", "{question}", "--by", "Founder"), halfway: { row: "select 1 from outreach where status = 'sending'" }, sees: {},
    },
    {
      _tag: "Type", says: "I carry on where it stopped, and the mail is not sent twice", at: ["harness", "runtime"],
      command: inside("process", "1.1.2"), sees: { words: ["invited"], not: ["is blocked"] },
    },
    {
      _tag: "Row", says: "I check that one invitation is kept, and for whom", at: ["records", "state"],
      sql: "select contact, channel, status from outreach where direction = 'out' and purpose = 'invite'", sees: { exit: 0, words: ["sent"] },
    },
    {
      _tag: "Open", says: "The test person opens the link in the invitation", at: ["screens"],
      path: "/invitation", sees: { words: ["Magnanimity"] },
    },
  ],
};
