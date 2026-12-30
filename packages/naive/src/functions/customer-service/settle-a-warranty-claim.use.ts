// A founder settles a warranty claim, from the customer's message to the last check, and Naive asks for each fact only they know.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/functions/customer-service/settle-a-warranty-claim.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** Types a record into a command, the way a founder pipes a file into it. */
const written = (route: string, record: { readonly id: string; readonly [field: string]: unknown }): readonly string[] =>
  ["sh", "-c", 'printf %s "$1" > record.json; shift; exec "$@"', "sh", JSON.stringify(record), ...inside(`${route}/${record.id}`, "write", "--input", "../record.json", "--as", "person")];
/** Says yes to the question whose code an earlier step kept, with what the founder fills in. */
const yes = (question: string, filled: Readonly<Record<string, unknown>> = {}): readonly string[] =>
  inside("process", "yes", `{${question}}`, "--by", "Founder", ...Object.entries(filled).flatMap(([field, value]) => ["--set", `${field}=${typeof value === "string" ? value : JSON.stringify(value)}`]));
const kept = (name: string) => ({ name, from: "Question (\\w+)\\. Process warranty claims" });
const usd = (amount: number) => ({ amount, currency: "USD" });

const kettle = { id: "kettle", opened: "2026-11-20T09:00:00Z", channel: "email", kind: "problem", customer: "test-customer", product: "test-kettle", summary: "TEST The lid does not close.", reason: "warranty", status: "open" };
const letter = { id: "letter-kettle", kind: "document", title: "TEST answer", built_from: [{ record: "decisions/warranty-claim-kettle.decision.json" }, { record: "support/cases/kettle.json" }], built_at: "2026-12-01T10:00:00Z", published: true };
const hinge = { id: "test-hinge", vendor: "TEST parts shop", purpose: "TEST a hinge", amount: 35, currency: "USD", cadence: "one-time", account: "test-account", function: "customer-service", status: "active" };
const CLAIM = "support/warranty-claims/claim-kettle";

export const use = {
  id: "settle-a-warranty-claim",
  who: "a founder whose customer has a broken kettle",
  wants: "A warranty claim goes from the customer's message to its last check, and nothing about it is made up",
  world: (given: object) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I write down what the customer sent", at: ["harness", "records"], command: written("support/cases", kettle), sees: { exit: 0, words: ["kettle"] } },
    { _tag: "Type", says: "I start the claim, and Naive asks what the customer said went wrong", at: ["harness", "work-catalogue", "rules"], command: inside("process", "6.3.2"), sees: { exit: 5, words: ["What did the customer say went wrong?", "TEST The lid does not close."] }, keep: kept("fault") },
    { _tag: "Type", says: "I say when it broke, what they want and which part failed", at: ["harness", "records"], command: yes("fault", { failed_on: "2026-11-18", asks_for: "repair", failed_part: { name: "TEST hinge" } }), sees: { exit: 5, words: ["Does a warranty cover this?", "No record says when it was bought"] }, keep: kept("cover") },
    { _tag: "Type", says: "I say that the warranty covers it, and why", at: ["harness", "records"], command: yes("cover", { cover: { covered: "yes", term: "TEST two years on parts", why: "TEST It failed in the first year" } }), sees: { exit: 5, words: ["What did the examination find?"] }, keep: kept("found") },
    { _tag: "Type", says: "I say what I found when I looked at it", at: ["harness", "records"], command: yes("found", { investigation: { by: "founder", found: "TEST The hinge was cast badly" } }), sees: { exit: 5, words: ["Who answers for this fault?"] }, keep: kept("answers") },
    { _tag: "Type", says: "I name somebody Naive cannot place, and it says who it can be", at: ["rules"], command: yes("answers", { responsible: { who: "us", why: "TEST We chose the hinge" } }), sees: { exit: 2, words: ["Not answered", "supplier"] } },
    { _tag: "Type", says: "I say that the business answers for it", at: ["harness", "records"], command: yes("answers", { responsible: { who: "business", why: "TEST We chose the hinge" } }), sees: { exit: 5, words: ["How much may the work on this claim cost?"] }, keep: kept("sum") },
    { _tag: "Type", says: "I agree to 40 dollars, and Naive holds the decision back until the case says why the kettle failed", at: ["harness", "rules"], command: yes("sum", { approved_up_to: usd(40), remedy: { what: "repair" } }), sees: { exit: 4, words: ["a claim under a warranty says why the product failed", "Held back: Approve or reject warranty claim"] } },
    { _tag: "Type", says: "I write the cause on the case", at: ["harness", "records"], command: written("support/cases", { ...kettle, root_cause: "TEST The hinge was cast badly" }), sees: { exit: 0, words: ["kettle"] } },
    { _tag: "Type", says: "I go on, and Naive leaves the decision on the claim to me", at: ["harness", "decisions"], command: inside("process", "6.3.2"), sees: { exit: 4, words: ["warranty-claim-kettle stands"] } },
    { _tag: "Type", says: "I approve the claim", at: ["decisions"], command: inside("decide", "warranty-claim-kettle", "--by", "Founder", "--answer", "approve", "--confirm", "warranty-claim-kettle"), sees: { exit: 0, words: ['"decided": "warranty-claim-kettle"'] } },
    { _tag: "Type", says: "I write down that I told the customer", at: ["harness", "records"], command: written("interface/artifact", letter), sees: { exit: 0, words: ["letter-kettle"] } },
    { _tag: "Type", says: "I go on, and Naive asks whether it was settled", at: ["harness", "work-catalogue"], command: inside("process", "6.3.2"), sees: { exit: 5, words: ["Was this claim settled with the customer?", "up to 40 USD"] }, keep: kept("done") },
    { _tag: "Type", says: "I say that I repaired it, and what it cost", at: ["harness", "records"], command: yes("done", { done: { what: "repaired", on: "2026-12-01" }, cost: usd(35) }), sees: { exit: 0, words: ["claim-kettle"] } },
    { _tag: "Type", says: "I look: the claim is still open, because no bill is on record to hold it against", at: ["records"], command: inside(CLAIM, "read", "--as", "person"), sees: { exit: 0, words: ['"status": "open"', "TEST We chose the hinge"] } },
    { _tag: "Type", says: "I record what the hinge cost", at: ["harness", "records"], command: written("finance/spend", hinge), sees: { exit: 0, words: ["test-hinge"] } },
    { _tag: "Type", says: "I go on, and Naive asks whether the claim matches its records", at: ["harness", "work-catalogue"], command: inside("process", "6.3.2"), sees: { exit: 5, words: ["Does this claim match its records?", "The work cost 35 USD"] }, keep: kept("match") },
    { _tag: "Type", says: "I say that it does", at: ["harness", "records"], command: yes("match"), sees: { exit: 0, words: ["claim-kettle"] } },
    { _tag: "Type", says: "I look again: the claim is finished", at: ["records"], command: inside(CLAIM, "read", "--as", "person"), sees: { exit: 0, words: ['"status": "resolved"'] } },
  ],
};
