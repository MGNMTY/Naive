// The eleven items Torian agreed on 2026-12-25 at 21:38Z (cmsg_01TRojivaFzywKqAKrsycdv8AZe2eHdeeYhFCCqnVxo9wG), each
// with the commands that prove it. No item has a state here: prove.ts works it out by running these.
//
// A command alone proves little, because a script that always exits 0 looks the same as a finished item. So a proof is a
// command that holds on the repository as it is, together with changes that break what it proves. After each change the
// same command must exit 1 and say what broke. The type has no way to write a proof without a change it must refuse.
import { Schema } from "effect";
import { Edit } from "../testing/case.ts";

const Argv = Schema.NonEmptyArray(Schema.String);
/** What a run must print. Every one of them, so a silent pass and a failure for another reason both count for nothing. */
const Says = Schema.NonEmptyArray(Schema.String.check(Schema.isMinLength(1)));

/** One way the item could be missing while it looks done, made on a throwaway copy of the repository. */
export const Refusal = Schema.Struct({
  /** The change in plain words, printed as evidence. */
  change: Schema.String,
  edits: Schema.Array(Edit),
  /** What runs after the change, when it is not the proof's own command. */
  run: Schema.optionalKey(Argv),
  says: Says,
});
export type Refusal = typeof Refusal.Type;

export const Proof = Schema.Struct({ run: Argv, says: Says, refuses: Schema.NonEmptyArray(Refusal) });
export type Proof = typeof Proof.Type;

export const Item = Schema.Struct({
  id: Schema.Number,
  /** What Torian raised. */
  raised: Schema.String,
  /** The plan's own "Done means", word for word. */
  doneMeans: Schema.String,
  /** Where it can be proved: in any checkout, or only on the machine a thread runs on. CI holds the first kind. */
  where: Schema.Literals(["checkout", "thread"]),
  proofs: Schema.NonEmptyArray(Proof),
});
export type Item = typeof Item.Type;

const node = (file: string, ...args: string[]): readonly [string, ...string[]] => ["node", file, ...args];

// Where each proof lives. A path that is not on main yet reads as "not built", so an item is never done by its name here.
const GRID = "packages/daedalus/src/checks/check-design-grid.ts";
const GROUNDWORK = "packages/daedalus/src/checks/check-groundwork.ts";
const STATE = "packages/daedalus/scripts/roadmap-state.ts";
const PERMISSION = "docs/master/B12-authority-and-threat-model/kinds/permission.json";
const EVERY = "packages/daedalus/src/done/every-layer.ts";
/** The complete systems design: a file for each layer, and one that joins them, since a connection has its ends in two. */
const layer = (name: string): string => `docs/master/platform/${name}.design.ts`;
const PLATFORM = layer("all");
const RECORDS = layer("records");
const MODEL = layer("model");
const INTERVIEW = "packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants";
const DESIGN = `${INTERVIEW}/invite-a-person.design.ts`;
const TABLES = `${INTERVIEW}/tables.sql`;
const CONSENT = `${INTERVIEW}/consent-test.ts`;
const CONSENT_SQL = `${INTERVIEW}/consent.sql`;
const BOXES = "packages/naive/src/interfaces/tests/page-agree-test.ts";
const NEON = "packages/naive/src/store/postgres/on-neon-test.ts";
const LOAD = "packages/daedalus/src/done/thread-load.ts";

/** The last line of the grid check when nothing is blank, refused or proved only against a stand-in. */
const WHOLE = ["grid: 1 design read, 0 refused, 0 not done"] as const;
/** One answer of the interview's design, gone. */
const blank: Refusal = {
  change: "one answer is taken out", edits: [{ replace: DESIGN, from: "records.must(\"behavior\", \"two-at-once\", \"no-meets-send\"", to: "// records.must(\"behavior\", \"two-at-once\", \"no-meets-send\"" }],
  says: ["records / behavior / two-at-once"],
};

/** The rule that asks for the tick, gone from one table. */
const unasked = (table: string, what: string): Refusal => ({
  change: `the database keeps a ${what} nobody agreed to`,
  edits: [{ replace: CONSENT_SQL, from: `create trigger agreed before insert or update on ${table} `, to: `-- create trigger agreed before insert or update on ${table} ` }],
  says: ["a recording, a transcript and a quote are kept only after a yes, and the founder's own findings always"],
});

/** Each Neon test by its number in the list Torian asked to keep, as the command prints it. */
const NEON_TESTS = ["N1 ", "N2 ", "N3 ", "N4 ", "N5 ", "N6 ", "N7 ", "N8 ", "N9 ", "N10", "N11", "N12"] as const;
const NOT_RUN: readonly [string, ...string[]] = ["N1   not run", ...NEON_TESTS.slice(1).map((n) => `${n}  not run`)];

/** The eleven items, in the plan's order (cmsg_01TRojivaFzywKqAKrsycdv8VFP4nL1UmkGTCCbTGxrbTS). */
export const ITEMS: readonly Item[] = [
  {
    id: 1, raised: "Agreement before the call", doneMeans: "No tick, no recording and no transcript", where: "checkout",
    proofs: [
      {
        run: node(CONSENT), says: ["a recording, a transcript and a quote are kept only after a yes, and the founder's own findings always"],
        refuses: [unasked("said", "transcript"), unasked("recording", "recording")],
      },
      {
        run: node(BOXES), says: ["no box is ticked beforehand"],
        refuses: [{ change: "the page's box is ticked before the guest sees it", edits: [{ replace: "packages/naive/src/interfaces/page/browser/page.ts", from: "box.checked = false; box.disabled = a.began;", to: "box.checked = true; box.disabled = a.began;" }], says: ["the box is ticked beforehand on the first visit"] }],
      },
    ],
  },
  {
    id: 2, raised: "Transcripts stay", doneMeans: "Deleting a person leaves the transcript", where: "checkout",
    proofs: [{
      run: node(CONSENT), says: ["a guest whose details are deleted: the transcript, and what they agreed to, stay"],
      refuses: [{
        change: "deleting a person takes the transcript too",
        edits: [{ replace: TABLES, from: "delete from contact_detail where business = here() and contact = who_code;", to: "delete from said where business = here(); delete from contact_detail where business = here() and contact = who_code;" }],
        says: ["a guest whose details are deleted: the transcript, and what they agreed to, stay"],
      }],
    }],
  },
  {
    id: 3, raised: "Test locally, save the Neon tests", doneMeans: "Every Neon test exists, marked \"not run\"", where: "checkout",
    proofs: [{
      run: ["env", "-u", "NAIVE_NEON_URL", ...node(NEON)], says: NOT_RUN,
      refuses: [
        // An empty test passes anywhere, so an address where nothing answers must be told from a real one.
        { change: "the address given is one where nothing answers", edits: [], run: ["env", "NAIVE_NEON_URL=postgres://x@127.0.0.1:1/x", ...node(NEON)], says: ["nothing answers at NAIVE_NEON_URL"] },
      ],
    }],
  },
  {
    id: 4, raised: "Complete systems design", doneMeans: "Every layer has its full requirements", where: "checkout",
    proofs: [
      {
        run: node(GRID, PLATFORM), says: WHOLE,
        refuses: [{ change: "a layer is there and one of its answers is not", edits: [{ replace: RECORDS, from: "r.must(\"authority\", T, ", to: "// r.must(\"authority\", T, " }], says: ["records / authority / two-at-once"] }],
      },
      {
        // The grid asks its questions of the places a design names, so it cannot see a layer nobody named.
        run: node(EVERY, PLATFORM), says: ["layers are in it"],
        refuses: [{ change: "the traces layer is taken out", edits: [{ remove: layer("traces") }], says: ["the layer traces is left out"] }],
      },
    ],
  },
  {
    id: 5, raised: "How layers interact", doneMeans: "Every connection is named and tested", where: "checkout",
    proofs: [
      {
        run: node(GRID, PLATFORM), says: WHOLE,
        refuses: [
          { change: "the connection from screens to records is taken out", edits: [{ replace: RECORDS, from: "{ place: \"screens -> records\", passes:", to: "{ place: \"screens -> state\", passes:" }], says: ["screens -> records, which touches leaves out"] },
          { change: "the connection is named and one of its tests is not written", edits: [{ replace: RECORDS, from: "rights(\"a yes and its version happen together, or neither does\")", to: "missing(\"nobody wrote this test\")" }], says: ["nobody wrote this test"] },
        ],
      },
      {
        run: node(EVERY, PLATFORM), says: ["a connection reaches each"],
        refuses: [{ change: "nothing says what passes to the model", edits: [{ replace: MODEL, from: "{ place: \"runtime -> model\", passes:", to: "{ place: \"runtime -> records\", passes:" }], says: ["no connection reaches the layer model"] }],
      },
    ],
  },
  {
    id: 6, raised: "Aspects in every layer", doneMeans: "No blank answers", where: "checkout",
    proofs: [{ run: node(GRID, DESIGN), says: WHOLE, refuses: [blank] }],
  },
  {
    id: 7, raised: "The plumbing", doneMeans: "You can follow one action from the screen to the row and back", where: "checkout",
    proofs: [{
      run: node(GRID, DESIGN), says: WHOLE,
      refuses: [
        { change: "the index that stops a second invitation is renamed in the database", edits: [{ replace: TABLES, from: "unique index one_invitation on", to: "unique index one_invite on" }], says: ["one_invitation"] },
        // A design that starts below the screen has nothing to take out here, so it does not prove this item.
        { change: "the way in from the screen is taken out", edits: [{ replace: DESIGN, from: "{ place: \"screens -> ", to: "{ place: \"traces -> " }], says: ["screens"] },
      ],
    }],
  },
  {
    id: 8, raised: "State of builds and tests", doneMeans: "Nobody types a status by hand", where: "checkout",
    proofs: [{
      run: node(STATE, "--requirements", "--run", "--only", "WithinCeiling"), says: ["WithinCeiling", "passing"],
      refuses: [
        { change: "the rule is broken in the code, and nobody says so", edits: [{ replace: "packages/naive/src/engine/kinds/permission.ts", from: "if (wider.length) return", to: "if (false) return" }], says: ["WithinCeiling is failing"] },
        { change: "a status is typed into the contract", edits: [{ replace: PERMISSION, from: "\"tla\": \"WithinCeiling\",", to: "\"tla\": \"WithinCeiling\", \"state\": \"passing\"," }], says: ["state"] },
      ],
    }],
  },
  {
    id: 9, raised: "Test everything", doneMeans: "Every requirement has its tests, and they pass", where: "checkout",
    proofs: [{
      run: node(STATE, "--requirements", "--run", "--all-passing"), says: ["passing"],
      refuses: [
        { change: "one requirement's rule is broken", edits: [{ replace: "packages/naive/src/engine/kinds/permission.ts", from: "if (wider.length) return", to: "if (false) return" }], says: ["WithinCeiling"] },
        { change: "one requirement loses its test", edits: [{ remove: "packages/naive/src/engine/kinds/permission-test.ts" }], says: ["WithinCeiling"] },
      ],
    }],
  },
  {
    id: 10, raised: "Stop overlooking things", doneMeans: "It fails without you having to notice", where: "checkout",
    proofs: [
      {
        run: node(GRID, DESIGN), says: WHOLE,
        refuses: [
          blank,
          { change: "a layer is left out", edits: [{ replace: DESIGN, from: "{ place: \"identity\" },", to: "" }], says: ["identity, which touches leaves out"] },
          { change: "a connection is left out", edits: [{ replace: DESIGN, from: "{ place: \"records -> outside-tools\"", to: "{ place: \"records -> traces\"" }], says: ["records -> outside-tools, which touches leaves out"] },
          { change: "an aspect loses its test", edits: [{ replace: DESIGN, from: "observation: invite(", to: "// observation: invite(" }], says: ["observation"] },
          { change: "a test it names is gone", edits: [{ remove: DESIGN.replace(".design.ts", "-test.ts") }], says: ["invite-a-person-test.ts"] },
        ],
      },
      {
        run: node(GROUNDWORK, DESIGN), says: ["its groundwork is there"],
        refuses: [
          { change: "it meets EE-412 and does not say so", edits: [{ replace: DESIGN, from: "decision: \"EE-412\"", to: "decision: \"EE-413\"" }], says: ["EE-412"] },
          { change: "the code it designs is not there", edits: [{ remove: DESIGN.replace(".design.ts", ".ts") }], says: ["no running code"] },
          { change: "nobody used it as the person it is for", edits: [{ replace: DESIGN, from: "usedAs: [", to: "usedAs: [].slice(0) ?? [" }], says: ["used as a person"] },
        ],
      },
    ],
  },
  {
    id: 11, raised: "Too many skills", doneMeans: "A new thread shows a short list", where: "thread",
    proofs: [{
      run: node(LOAD), says: ["nothing extra"],
      refuses: [{ change: "a plugin the work does not need is on", edits: [{ write: "sent.json", text: JSON.stringify({ messages: [{ content: "The following skills are available:\n- pstack:how: Explain code\n- sales:pitch: Write a pitch\n" }] }) }], run: node(LOAD, "--sent", "sent.json"), says: ["sales:pitch"] }],
    }],
  },
];
