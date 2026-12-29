// A founder who has sold nothing yet asks how to price. Played on Postgres, process 3.2.3 from its start to its question.
// One step fails today: the question about the missing product takes a name and a description only, so a founder can't say
// there that it is on sale. They write the product with the command that writes records, first as being made and then as on
// sale, because a product does not go from an idea to sale in one step. The process then reaches its question.
//
// What is real: every command, the founder's answers, the checks on what is drawn up, and every row. What stands in: the
// words a model would write, which are the saved answers below, handed over with --fixtures. The tables and the founder are
// there before the first step, because no command makes them yet.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { aFounderOnPostgres, FOUNDER } from "./a-founder-on-postgres-for-uses.ts";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const REHEARSED = ["--fixtures", "../answers.json"] as const;
const BREAD = ["--set", "name=Test bread", "--set", "description=TEST: a loaf baked the same morning"] as const;

const words = {
  drawUpPricingRules: [{ id: "pricing-strategy", candidates: [{
    id: "cover-the-cost", label: "Every price covers its full cost and keeps a margin of at least 20 percent. No discount is given.",
    why: "No cost is on record, so nobody can tell which discount would lose money", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence: [],
  }] }],
  setPricingTargets: [{ id: "pricing-strategy", outcomes: [{ id: "test-bread", projected: "No price can be named yet for Test bread, because what it costs is not on record.", evidence: ["test-bread"] }] }],
  makePricingCase: [{ id: "pricing-strategy", reasons: [
    { claim: "No price list is in force, so there is no price of today to set beside the targets", kind: "context", citations: [{ ref: "pricing-strategy", locator: "outcomes" }] },
    { claim: "Nobody can tell whether the targets cover the cost, because no cost is on record", kind: "against", citations: [{ ref: "pricing-strategy", locator: "outcomes" }] },
  ] }],
};
const bread = { id: "test-bread", name: "Test bread", description: "TEST: a loaf baked the same morning", status: "live" };

export const use = {
  id: "choose-a-pricing-strategy",
  who: "a test founder who sells one test loaf and has no price for it",
  wants: "A founder gets the choice of a pricing strategy put before them",
  world: (given: { readonly folder: string; readonly database?: string }) => aFounderOnPostgres(given, words, { "product-being-made.json": { ...bread, status: "building" }, "product.json": bread }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    {
      _tag: "Type", says: "I ask for a pricing strategy, and Naive asks what I sell and says it has no AI model to write with", at: ["harness", "work-catalogue", "outside-tools"], command: inside("process", "3.2.3"),
      sees: { exit: 5, words: ["The product is not written down yet", "The service offer is not written down yet", "This work asks an AI model, and it cannot be used"], not: ["is blocked"] }, keep: { name: "product", from: "naive process yes (\\S+)" },
    },
    {
      _tag: "Type", says: "I say what I sell, and that it is on sale", at: ["harness", "records"], command: inside("process", "yes", "{product}", "--by", FOUNDER, ...BREAD, "--set", "status=live"),
      sees: { words: ["Your yes is recorded"], not: ["is not asked for here"] },
    },
    { _tag: "Type", says: "I say it again, with only what may be filled in", at: ["harness", "records"], command: inside("process", "yes", "{product}", "--by", FOUNDER, ...BREAD), sees: { words: ["Your yes is recorded, Founder."] } },
    { _tag: "Type", says: "I look at what else waits on me", at: ["harness", "decisions"], command: inside("process"), sees: { exit: 0, words: ["The service offer is not written down yet"], not: ["The product is not written down yet"] }, keep: { name: "offer", from: "naive process no (\\S+)" } },
    { _tag: "Type", says: "I have no service to sell, so I say no to that one", at: ["harness", "decisions"], command: inside("process", "no", "{offer}", "--by", FOUNDER), sees: { words: ["Your no is recorded, Founder."] } },
    { _tag: "Type", says: "I look for the question about the AI model", at: ["harness", "decisions"], command: inside("process"), sees: { exit: 0, words: ["it cannot be used"] }, keep: { name: "model", from: "it cannot be used[\\s\\S]*?naive process yes (\\S+)" } },
    {
      _tag: "Type", says: "I let it go on, with saved words in place of a model", at: ["harness", "runtime", "rules"], command: inside("process", "yes", "{model}", "--by", FOUNDER, ...REHEARSED),
      sees: { words: ["Your yes is recorded, Founder."], not: ["It needs this first"] },
    },
    {
      _tag: "Row", says: "I look at what is kept: one set of rules, written for me, with nobody asked to choose yet", at: ["records", "state"],
      sql: "select id, via as written_by, person as for_whom, value->>'status' as status, value->'candidates'->0->>'label' as rules from version where type = 'decision-record' order by n limit 1",
      sees: { exit: 0, words: ["pricing-strategy,program:marketing-and-sales-agent,Founder,deferred,Every price covers its full cost"] },
    },
    {
      _tag: "Type", says: "I write the product as a file, with its status in it, and give it to the command that writes records: it is being made", at: ["harness", "records"], command: inside("product/test-bread", "write", "--input", "../product-being-made.json", "--as", "person", "--by", FOUNDER),
      sees: { exit: 0, words: ["Written"] },
    },
    {
      _tag: "Type", says: "I do the same again to say that it is on sale", at: ["harness", "records"], command: inside("product/test-bread", "write", "--input", "../product.json", "--as", "person", "--by", FOUNDER),
      sees: { exit: 0, words: ["Written"] },
    },
    {
      _tag: "Row", says: "I look whether my business now says the bread is on sale", at: ["records", "state"],
      sql: "select id, n, value->>'name' as name, value->>'status' as status from version where type = 'product' order by n", sees: { exit: 0, words: ["Test bread,live"] },
    },
    { _tag: "Type", says: "I ask for the pricing strategy once more, and it finishes", at: ["harness", "runtime", "rules"], command: inside("process", "3.2.3", ...REHEARSED), sees: { words: ["Done: \"Approve pricing strategies/policies and targets\""], not: ["It needs this first", "is blocked"] } },
    { _tag: "Type", says: "I look at the decisions that wait on me, and the choice is there", at: ["harness", "decisions"], command: inside("decisions"), sees: { exit: 0, words: ["pricing-strategy"] } },
    {
      _tag: "Row", says: "I look at the choice as it is kept: open, with its rules, its target prices and its reasons", at: ["records", "state"],
      sql: "select n, value->>'status' as status, json_array_length(value->'candidates') as rules, json_array_length(value->'outcomes') as targets, json_array_length(value->'reasons') as reasons from version where type = 'decision-record' order by n desc limit 1",
      sees: { exit: 0, words: ["open,1,1,2"] },
    },
  ],
};
