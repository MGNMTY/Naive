// Tests what one action sets off (EE-484): the three causes, counts, the person break, loops, races, the records
// written and the documents moved, over a small fixture, and that the answer does not depend on input order.
import { buildGraph } from "./element-graph.ts";
import type { GraphInput, GraphWorkflow } from "./element-graph.ts";
import { documentSections, lines, personPrograms, setsOff } from "./action-effects.ts";
import type { Action, DocumentSections, World } from "./action-effects.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };

const step = (id: string, extra: Partial<GraphWorkflow["steps"][number]> = {}): GraphWorkflow["steps"][number] => ({ id, do: id, engine: "code", ...extra });
const request = { kind: "request" } as const;
// research writes a competitor. review listens for a competitor and writes a bet. plan reads a bet and a budget and
// writes a goal. budget writes a budget and has a person step. spend reads a budget and writes a ledger. digest reads
// a competitor and writes a note.
const input: GraphInput = {
  elements: [{ id: "1.0", name: "Plan", level: 1, parent: null }],
  functions: [{ id: "f", category: "1.0" }],
  workflows: [
    { id: "research", function: "f", title: "Research", trigger: request, reads: [], steps: [step("w", { writes: ["competitors/[id]"] })] },
    { id: "review", function: "f", title: "Review", trigger: { kind: "event", route: "competitors/[id]" }, reads: [], steps: [step("w", { writes: ["bets/[id]"] })] },
    { id: "plan", function: "f", title: "Plan", trigger: request, reads: ["bets", "budgets"], steps: [step("w", { writes: ["goals/[id]"] })] },
    { id: "budget", function: "f", title: "Budget", trigger: request, reads: [], steps: [step("sign", { engine: "person" }), step("w", { writes: ["budgets/[id]"] })] },
    { id: "spend", function: "f", title: "Spend", trigger: request, reads: ["budgets"], steps: [step("w", { writes: ["ledger/[id]"] })] },
    { id: "digest", function: "f", title: "Digest", trigger: request, reads: ["competitors"], steps: [step("w", { writes: ["notes/[id]"] })] },
  ],
  records: { "competitors/[id]": ["competitor"], "competitors": ["competitor"], "bets/[id]": ["bet"], "bets": ["bet"], "budgets/[id]": ["budget"], "budgets": ["budget"], "goals/[id]": ["goal"], "ledger/[id]": ["ledger"], "notes/[id]": ["note"] },
};
const g = buildGraph(input);
const documents: DocumentSections[] = [
  { document: "analysis", sections: [{ id: "rivals", records: ["competitor"] }, { id: "bets", records: ["bet"] }, { id: "money", records: ["budget"] }] },
  { document: "brief", sections: [{ id: "rivals", records: ["competitor"] }, { id: "goal", records: ["goal"] }] },
  { document: "ledger-report", sections: [{ id: "lines", records: ["ledger"] }] },
];
const person = personPrograms(input.workflows);
expect("the programs with a person step are found from their steps", [...person].join() === "f/budget", [...person]);
type Store = { existing: Set<string>, ran: Set<string> };
const empty: Store = { existing: new Set(), ran: new Set() };
const ask = (graph: World["graph"], docs: readonly DocumentSections[], store: Store, action: Action) => setsOff({ graph, documents: docs, person, ...store }, action);
const ids = (r: ReturnType<typeof setsOff>) => r.started.map((s) => `${s.program}:${s.cause}:${s.depth}${s.after_person ? ":person" : ""}`).join(" ");

const a = ask(g, documents, empty, { kind: "start", program: "f/research" });
expect("the action's own program is first, at depth 0, and a program that listens for what it writes starts by record state", ids(a) === "f/research:action:0 f/review:record-state:1", ids(a));
expect("each started program names the program and the record type that caused it", a.started[1]?.by === "f/research" && a.started[1]?.record === "competitor" && a.started[0]?.by === null && a.started[0]?.record === null, a.started);
expect("runs, depth and width are counted from the started programs", a.runs === 2 && a.runs_after_person === 0 && a.depth === 1 && a.width === 1, a);
expect("the record types the started programs write are listed, sorted", a.records.join() === "bet,competitor", a.records);

const stale = ask(g, documents, { existing: new Set(["competitor"]), ran: new Set(["f/digest"]) }, { kind: "start", program: "f/research" });
expect("a program that has run and reads a written record type runs again as stale; one that has not run does not", ids(stale) === "f/research:action:0 f/digest:stale:1 f/review:record-state:1", ids(stale));
expect("width is the most programs at one depth", stale.width === 2 && stale.runs === 3, stale);

const asked = ask(g, documents, { existing: new Set(["bet"]), ran: new Set() }, { kind: "start", program: "f/plan" });
expect("a program that reads a record type that does not exist asks each program that writes it; an existing one asks nobody", ids(asked) === "f/plan:action:0 f/budget:request:1", ids(asked));
const chain = ask(g, documents, { existing: new Set(), ran: new Set(["f/spend"]) }, { kind: "start", program: "f/plan" });
expect("what a program with a person step sets off is listed after a person and not counted in runs", ids(chain) === "f/plan:action:0 f/budget:request:1 f/review:request:1 f/spend:stale:2:person" && chain.runs === 3 && chain.runs_after_person === 1 && chain.depth === 2, [ids(chain), chain.runs]);

const write = ask(g, documents, empty, { kind: "write", record: "competitor" });
expect("a write of one record type starts what listens for it, with no program of its own", ids(write) === "f/review:record-state:1" && write.records.join() === "bet,competitor", [ids(write), write.records]);

expect("each document kind with a section that reads a written record type is moved, with sections filled before and after", JSON.stringify(a.documents) === JSON.stringify([
  { document: "analysis", sections: 3, before: 0, after: 2, completes: false },
  { document: "brief", sections: 2, before: 0, after: 1, completes: false },
]), a.documents);
const last = ask(g, documents, { existing: new Set(["budget", "goal"]), ran: new Set() }, { kind: "start", program: "f/research" });
expect("a document kind whose last empty section the action fills completes; one already complete is not moved", JSON.stringify(last.documents) === JSON.stringify([
  { document: "analysis", sections: 3, before: 1, after: 3, completes: true },
  { document: "brief", sections: 2, before: 1, after: 2, completes: true },
]), last.documents);
const full = ask(g, documents, { existing: new Set(["competitor", "bet", "budget", "goal"]), ran: new Set() }, { kind: "write", record: "competitor" });
expect("a write to a record type every reading document already had moves no document", full.documents.length === 0, full.documents);

// A loop across two causes: review's bet makes research stale, and research's competitor starts review again.
const looped = buildGraph({ ...input, workflows: input.workflows.map((w) => (w.id === "research" ? { ...w, reads: ["bets"] } : w)) });
const loop = ask(looped, documents, { existing: new Set(["bet"]), ran: new Set(["f/research"]) }, { kind: "start", program: "f/research" });
expect("a chain that comes back to a program already on it is a loop, named in order, and the program is started once", JSON.stringify(loop.loops) === JSON.stringify([["f/research", "f/review", "f/research"]]) && loop.started.filter((s) => s.program === "f/research").length === 1, [loop.loops, ids(loop)]);
expect("a graph with no such chain has no loop", a.loops.length === 0 && chain.loops.length === 0);

// Two started programs write one record type.
const twice = buildGraph({ ...input, workflows: input.workflows.map((w) => (w.id === "review" ? { ...w, steps: [step("w", { writes: ["bets/[id]", "competitors/[id]"] })] } : w)) });
const race = ask(twice, documents, empty, { kind: "start", program: "f/research" });
expect("a record type two started programs write is a race, with its writers", JSON.stringify(race.races) === JSON.stringify([{ record: "competitor", writers: ["f/research", "f/review"] }]), race.races);
expect("programs that write different record types do not race", a.races.length === 0);

const shuffled = buildGraph({ ...input, workflows: [...input.workflows].reverse() });
expect("the same input in another order gives the same answer", JSON.stringify(ask(shuffled, [...documents].reverse(), { existing: new Set(), ran: new Set(["f/spend"]) }, { kind: "start", program: "f/plan" })) === JSON.stringify(chain));
expect("a program the graph does not hold starts nothing", ask(g, documents, empty, { kind: "start", program: "f/nope" }).started.length === 0);

const sections = documentSections({ kinds: [{ id: "memo", sections: [{ id: "rivals", title: "Rivals", from: "competitors/*.json" }, { id: "gap", title: "Gap", hole: "a fact no record holds" }, { id: "odd", title: "Odd", from: "nowhere/x.json" }] }] } as never,
  [{ id: "competitor", paths: ["competitors/*.json"] }]);
expect("a document kind's sections are listed with the record types they read, and a hole or a path no record type names is left out", JSON.stringify(sections) === JSON.stringify([{ document: "memo", sections: [{ id: "rivals", records: ["competitor"] }] }]), sections);
expect("the answer prints as lines a person reads: the count, each program under its cause, the records and the documents moved", (() => { const l = lines(a); return l[0] === "Starting f/research sets off 2 runs, and 0 more after a person acts; depth 1, widest step 1."
  && l.includes("    f/review  record-state, competitor from f/research") && l.includes("Record types written (2): bet, competitor") && l.includes("  analysis: 0 of 3 sections filled becomes 2 of 3"); })(), lines(a));
expect("a completed document says so", lines(last).includes("  analysis: 1 of 3 sections filled becomes 3 of 3, complete"), lines(last));

console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
