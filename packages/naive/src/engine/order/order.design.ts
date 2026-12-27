// The order layer: which activity has to follow which inside one process, drawn in BPMN and run by a small translator (EE-550).
// Whether a requirement holds is not said here: run its proof. The order between processes is no part of it. Its connections
// to the runtime, the screens and the traces are designed when there is something of theirs on main to connect to.
// The product imports nothing of the build kit (EE-420), so the checks hold this file to the design's shape when they load it.

const HERE = "packages/naive/src/engine/order", TESTS = `${HERE}/order-test.ts`;
const [W, E, G, T, D] = ["works", "each-error", "edges", "two-at-once", "dies-halfway"] as const;

/** One case of the test, by the beginning of its name. */
const tried = (name: string) => ({ run: ["node", `--test-name-pattern=^${name}`, TESTS] });
const missing = (why: string) => ({ missing: why });
const part = (file: string, kind: "function" | "type" | "error", ...names: readonly string[]) =>
  Object.fromEntries(names.map((name) => [name, { layer: "order", kind, file: `${HERE}/${file}`, name }]));

type Aspect = "purpose" | "function" | "authority" | "behavior" | "structure" | "derivation" | "effects" | "observation";
type Question = typeof W | typeof E | typeof G | typeof T | typeof D;
const requirements: { id: string; place: "order"; aspect: Aspect; question: Question; says: string; plumbing: readonly string[]; proof: object }[] = [];
const notApplicable: { place: "order"; aspect: Aspect; questions: readonly Question[]; because: string }[] = [];
const must = (aspect: Aspect, question: Question, says: string, plumbing: readonly string[], proof: object): void => { requirements.push({ id: `ORD-${requirements.length + 1}`, place: "order", aspect, question, says, plumbing, proof }); };
const not = (aspect: Aspect, questions: readonly Question[], because: string): void => { notApplicable.push({ place: "order", aspect, questions, because }); };

must("purpose", W, "What has to follow what in a process is drawn in one chart, and the run follows the chart.", ["readChart", "inOrder"], tried("an invitation runs in the order"));
must("purpose", G, "An activity that nothing has to come before is in no chart. It begins when its inputs are there.", ["Chart"], missing("No check compares a chart with the inputs of its activities, so an arrow that nobody needs is not found."));
not("purpose", [E, T, D], "The chart has one purpose, and an ending or a second run does not change it.");
must("function", W, "Every way through the chart leads to the end it draws, and the run says which end it reached.", ["inOrder", "Place"], tried("each way through leads"));
must("function", E, "A chart with a part that Naive does not run is refused by the id of that part, before any run begins.", ["readChart", "BadChart"], tried("a part Naive does not run"));
must("function", E, "A chart that is wrong in itself is refused with everything that is wrong at once: a circle with no way out, a step nothing leads to, a choice with no default, ways side by side that never meet, a step no program knows.", ["BadChart", "joinOf"], tried("a chart that is wrong in itself"));
must("function", G, "Charts put together by chance do exactly the steps they were put together from.", ["inOrder", "joinOf"], tried("charts put together by chance"));
must("function", G, "An engine that other people wrote takes the same way through the same file.", ["readChart", "inOrder"], tried("the invitation takes the same way"));
not("function", [T, D], "One run is one walk through the chart. Two activities at once are asked under behavior.");
must("authority", W, "A person's task goes on when that person has answered in person, and an AI's word is not taken for it.", ["heard"], missing("The chart's task does not say whose answer it waits for."));
must("authority", G, "Only a release of Naive changes a chart.", ["versionOf"], missing("Charts are files of the release, so nobody else can. No test holds it."));
not("authority", [E, T, D], "A chart gives nobody a right. What a step may do is asked where it reads, writes or sends.");
must("behavior", W, "Two activities that do not need each other run at the same time, and what follows waits for both.", ["joinOf", "inOrder"], tried("two tasks that do not need each other"));
must("behavior", E, "A step that ends in a way the chart draws takes that way. One that ends in a way the chart does not draw ends the run, with the reason.", ["TurnedDown", "Steps"], tried("a step that ends in a way"));
must("behavior", G, "A chart never begins an activity whose inputs are not there. It waits, and looks again when it is told.", ["Lacks", "lookAgain"], tried("a task waits until its inputs"));
must("behavior", G, "An activity in a circle is done anew each time round.", ["inOrder"], tried("a task in a circle"));
must("behavior", G, "A message that comes before the run waits for it is kept, and used when the run gets there.", ["heard"], tried("a message that comes before"));
must("behavior", T, "When a reply and the end of the wait come in the same moment, one way is taken, and the other does nothing more.", ["inOrder"], tried("a reply and the end of the wait"));
must("behavior", D, "A run whose program died goes on from where it waited, in the same chart, and does no finished step again.", ["inOrder", "heard"], missing("Tried on 2026-12-26 on a local Postgres with the store of a pull request that is still open. Main has no journal on Postgres to try it on."));
must("structure", W, "A run keeps the version of the chart it began with. A new run takes the newest.", ["versionOf", "chartOf"], tried("a run keeps the version"));
must("structure", E, "A program that no longer carries the chart of an open run says so and does nothing.", ["ChartGone", "chartOf"], tried("a run keeps the version"));
must("structure", E, "A release that takes out a chart is stopped while a run is still open in it.", ["versionOf"], missing("Nothing counts the open runs of a chart."));
must("structure", G, "Moving the boxes of a chart, or changing their titles, makes no new version of it.", ["versionOf"], tried("a run keeps the version"));
not("structure", [T, D], "A chart is a file of the release. Two programs of one release carry the same one.");
must("derivation", W, "Which way is taken at a choice comes from what the steps gave back, by a rule in the chart, and never from a model's advice.", ["Facts", "Place"], tried("charts put together by chance"));
must("derivation", G, "A choice that no condition fits takes the way drawn as the default.", ["Place"], tried("each way through leads"));
not("derivation", [E, T, D], "A condition compares one word with another. It cannot fail, and it reads only its own run.");
not("effects", [W, E, G, T, D], "A chart does nothing outside. Its steps do, each through its own port.");
must("observation", W, "Each step a run did is one span, named by its id in the chart, with the chart, its version and the visit, and none of what the run knows.", ["inOrder", "versionOf"], tried("each step is one span"));
must("observation", G, "Whoever drew a chart is told every place a run of it came to, and where it ended or still waits.", ["tryChart"], { run: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/order.use.ts`] });
not("observation", [E, T, D], "How a run ended, and that it ended once, is asked in the runtime layer.");

export const design = {
  id: "order",
  groundwork: {
    done: [["node", TESTS]],
    touches: [{ place: "order" }],
    decidedBefore: [
      { decision: "EE-550", holds: true, because: "BPMN gives the order inside one process, on a small translator that refuses what it does not run. Flowable stays the way out, and nothing in the invitation needed it." },
      { decision: "EE-543", holds: true, because: "Inputs decide whether an activity can begin. A chart that has come to a task waits for them." },
      { decision: "EE-544", holds: true, because: "A run that lacks something still asks where the person works. The chart waits, and says nothing of how it is asked." },
      { decision: "EE-546", holds: true, because: "The run is a workflow on Effect's engine, whose journal the Naive platform keeps on Postgres. Nothing here names a store." },
      { decision: "EE-548", holds: true, because: "A chart stays inside one process, so it orders levels 4 to 6 and says nothing of the levels that stay open." },
      { decision: "EE-549", holds: true, because: "The state of one thing stays on XState. A chart holds no state of a record." },
      { decision: "EE-553", holds: true, because: "A step that reaches an outside tool still asks the connection port. The chart only says when the step comes." },
      { decision: "EE-529", holds: true, because: "That is the kernel's outside work. A chart does none, and starts no program from an event." },
      { decision: "EE-484", holds: true, because: "The chart starts no other program, so what an action sets off is still worked out from the graph." },
      { decision: "EE-215", holds: true, because: "A process keeps its goal and its measures. A chart adds neither." },
      { decision: "EE-213", holds: true, because: "Skipped work is still read from the runs. A task on a way that was not taken was never owed." },
      { decision: "EE-258", holds: true, because: "Triage keeps its own steps, and no chart runs it." },
      { decision: "EE-263", holds: true, because: "A judge answers inside a step. The choice after it compares the word the step gave back." },
      { decision: "EE-006", holds: true, because: "Handing work to an agent is not changed. The limits on tries and time belong to a step, not to the chart." },
      { decision: "EE-360", holds: true, because: "The roadmap's order is of builds, not of a business's work." },
    ],
    usedAs: [{ who: "somebody who drew the invitation in a BPMN editor", command: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/order.use.ts`], recording: `${HERE}/order.recording.json` }],
  },
  aspectTests: {
    purpose: tried("an invitation runs in the order"), function: tried("charts put together by chance"), authority: missing("Whose answer a person's task waits for is not in the chart yet."),
    behavior: tried("a task waits until its inputs"), structure: tried("a run keeps the version"), derivation: tried("each way through leads"),
    effects: missing("A chart does nothing outside by itself."), observation: tried("each step is one span"),
  },
  plumbing: {
    ...part("chart.ts", "function", "readChart", "joinOf", "versionOf", "chartOf"), ...part("chart.ts", "type", "Chart", "Place"), ...part("chart.ts", "error", "BadChart", "ChartGone"),
    ...part("walk.ts", "function", "inOrder", "heard", "lookAgain"), ...part("walk.ts", "type", "Facts", "Steps", "Lacks"), ...part("walk.ts", "error", "TurnedDown"),
    ...part("try-chart.ts", "function", "tryChart"),
  },
  outside: [],
  requirements,
  notApplicable,
};
