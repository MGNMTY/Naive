// The goals of a system as sub-alphas of Essence (EE-805): what must be true of them, cell by cell, and the run that proves each.
// A goal is one more alpha of a build (EE-727): its state is worked out on every read and never stored, the four states and the
// four rules are ours, and the words Vision, Goal and Objective are OMG BMM 1.3's. Only this design's own `goals.ts` knows BMM.
const HERE = "packages/daedalus/src/essence", GOALS = `${HERE}/goals.ts`, READ = `${HERE}/goals-read.ts`, TEST = `${HERE}/goals-test.ts`;
const [W, E, G, T, D] = ["works", "each-error", "edges", "two-at-once", "dies-halfway"] as const;
type Aspect = "purpose" | "function" | "authority" | "behavior" | "structure" | "derivation" | "effects" | "observation";
type Question = typeof W | typeof E | typeof G | typeof T | typeof D;
const tried = (file: string, name: string) => ({ run: ["node", `--test-name-pattern=^${name}`, file] });
const missing = (why: string) => ({ missing: why });
const part = (file: string, kind: "table" | "column" | "guard" | "function" | "type" | "message" | "error", ...names: readonly string[]) =>
  Object.fromEntries(names.map((name) => [name, { layer: "state", kind, file: `${HERE}/${file}`, name }]));
const requirements: { id: string; place: "state"; aspect: Aspect; question: Question; says: string; plumbing: readonly string[]; proof: object }[] = [];
const notApplicable: { place: "state"; aspect: Aspect; questions: readonly Question[]; because: string }[] = [];
const must = (aspect: Aspect, question: Question, says: string, plumbing: readonly string[], proof: object): void => { requirements.push({ id: `EG-${requirements.length + 1}`, place: "state", aspect, question, says, plumbing, proof }); };
const not = (aspect: Aspect, questions: readonly Question[], because: string): void => { notApplicable.push({ place: "state", aspect, questions, because }); };

must("purpose", W, "A goal is one more thing with states, each a checkpoint, and its state worked out on every read by the alpha engine.", ["GOAL", "goalState", "Goals", "Goal", "Objective", "Reading", "Part", "Target", "GoalFacts"], tried(TEST, "a goal without a yes is in no state; with a yes to its words it is Agreed; changing one word takes it back to no state"));
must("purpose", G, "The four states and their names, the four rules and the file's name are the agents' choices inside Torian's yes.", ["GOAL", "ANSWERS"], tried(TEST, "the generated chart lands on the same state as the checklists"));
not("purpose", [E, T, D], "The purpose is one sentence about naming the states. An error, a second reader or a stop does not change it.");
must("function", W, "Given a goal, its parts and today, the state is returned with every checkpoint in the way, and the four items and what to do next.", ["goalState", "answered", "next", "lines"], tried(TEST, "each of the four items holds and stops holding with the goals"));
must("function", E, "A goal with no yes is in no state, and the reason is the first checkpoint.", ["goalState"], tried(TEST, "a goal without a yes is in no state; with a yes to its words it is Agreed; changing one word takes it back to no state"));
must("function", G, "A reading counts only for the objective it was taken for, so a raised target leaves a goal served, not achieved.", ["ofObjective"], tried(TEST, "a reading taken for an earlier target does not count"));
not("function", [T, D], "Every function is pure and returns at once. Two calls share nothing, and a call that dies has changed nothing.");
must("authority", W, "A person's yes counts only for the words it was given to, so a changed wording takes a goal back to no state.", ["digest", "agreedAs"], tried(TEST, "a lowered target, a later date or a new wording of the goal takes a Measurable goal back, until there is a new yes"));
must("authority", G, "Only a person agrees a vision, a goal or an objective, so a test uses parties marked TEST, and no real repository's goals are built here.", ["Yes"], tried(TEST, "an objective with no date, no target or no yes keeps a goal out of Measurable"));
must("authority", E, "An objective counts only under its goal, target and date, so nobody can lower a target without a new yes.", ["agreedAs"], tried(TEST, "a lowered target, a later date or a new wording of the goal takes a Measurable goal back, until there is a new yes"));
not("authority", [T, D], "It gives nobody a right and decides nothing. It reads.");
must("behavior", W, "A goal goes back when a checkpoint stops holding: a yes to other words, a part that served other words, an objective under another goal, or a date that passes.", ["GOAL"], tried(TEST, "when every objective's date has passed, the goal goes back to Agreed and asks for the next objective"));
must("behavior", G, "Removing the last build that names a goal takes it back to Measurable.", ["GOAL"], tried(TEST, "removing the last build that names a goal takes it back to Measurable"));
must("behavior", W, "Each thing's generated chart, run on the machine, lands on the state worked out from its checklist.", ["GOAL", "settle"], tried(TEST, "the generated chart lands on the same state as the checklists"));
not("behavior", [T, D], "The state is a pure function of what the repository holds, so a second run gives the same answer, and a stop leaves nothing behind.");
not("behavior", [E, G], "A goal is told in one file, so there is no edge between two copies to keep one history for, as a build is.");
must("structure", W, "The state names are Agreed, Measurable, Served and Achieved, in that order.", ["GOAL"], tried(TEST, "the generated chart lands on the same state as the checklists"));
must("structure", G, "The four items are two of Requirements::Bounded and two of Opportunity::Value Established, in the standard's own words.", ["ANSWERS", "KERNEL", "sevenAt", "sevenLines"], missing("No test holds that the four items are the standard's own words against the-kernel.ts."));
must("structure", E, "A definition with a repeated checkpoint, a state named twice or an empty checklist is refused by the alpha engine.", ["GOAL"], missing("alphaProblems is not run in this test."));
not("structure", [T, D], "The definitions are constants of a release.");
must("derivation", W, "No state is stored. It is worked out from the repository on every read.", ["goalState", "stateOf"], tried(TEST, "the generated chart lands on the same state as the checklists"));
must("derivation", E, "What was not read counts as not there: no goals file and no seven.json asks for the vision.", ["systemTold", "goalsTold", "goalsFacts", "GOALS"], tried(TEST, "no goals file and no seven.json asks for the vision"));
not("derivation", [G, T, D], "A goal is told in one file, so there is no second copy to keep one history for, and no event is read.");
must("effects", W, "It reads files and writes nothing, and refuses no change. A part names a goal in its build record's `serves` field.", ["goalsAt", "partsOf"], tried(TEST, "answering one of the four items in seven.json as well as in goals is refused"));
must("effects", G, "Answering one of the four items in seven.json as well as in goals is refused.", ["GOAL_ITEMS", "systemTold"], tried(TEST, "answering one of the four items in seven.json as well as in goals is refused"));
not("effects", [E, T, D], "It changes nothing of a repository, so a second run or a stop halfway leaves nothing behind.");
must("observation", W, "A person reads the vision, each goal with its state and what serves it, the four items, and what to do next.", ["lines"], tried(TEST, "each of the four items holds and stops holding with the goals"));
not("observation", [E, G, T, D], "A goal is told in one file, so there is no edge between two copies to keep one reading for, and no event is read.");

export const design = {
  id: "essence-goals",
  groundwork: {
    done: [["node", "--test", TEST]],
    touches: [{ place: "state" }],
    decidedBefore: [
      { decision: "EE-805", holds: true, because: "This is that decision built: the goals of a system as sub-alphas of Essence, the four states and rules ours, the words BMM's, and the file's name." },
      { decision: "EE-727", holds: true, because: "A goal is one more alpha of a build: its state is worked out on every read by the alpha engine, and never stored." },
      { decision: "EE-788", holds: true, because: "The four items are the standard's own words, as the-kernel.ts has them, never reworded." },
      { decision: "EE-798", holds: true, because: "The seven things and their answers are read the same way, and a goals file sits beside a seven.json." },
      { decision: "EE-804", holds: true, because: "A build's bugs are read as Essence's Bug the same way, so the goals follow the same shape." },
      { decision: "EE-731", holds: true, because: "A goal is one more thing of a build with states and checklists, as the four things are, so it follows the same shape." },
      { decision: "EE-210", holds: true, because: "The goals file is a docs record, changed like docs and needing no build, and the design does not touch Naive's goal record type." },
      { decision: "EE-643", holds: true, because: "The design does not approve a passage of a document, and changes nothing about how a passage is approved." },
      { decision: "EE-505", holds: true, because: "The design adds nothing to Daedalus's quality management system." },
      { decision: "EE-563", holds: true, because: "The design does not touch a business's own database or its contact details." },
      { decision: "EE-622", holds: true, because: "The design does not change the component node kind or who may act on a passage." },
      { decision: "EE-777", holds: true, because: "The design does not change the three checks on a pull request that ask for less." },
      { decision: "EE-493", holds: true, because: "The design does not change how a system's class is read off the graph." },
      { decision: "EE-514", holds: true, because: "The design does not change what a program does with a record in draft." },
      { decision: "EE-650", holds: true, because: "The design does not change who may write a kind of record and not approve it." },
      { decision: "EE-756", holds: true, because: "The design does not change how a pull request's builds are renamed." },
      { decision: "EE-796", holds: true, because: "A goal is told where it stands the same way a build is, so the design is consistent with it." },
    ],
    usedAs: [{ who: "a builder who wants to know where a system's goals stand", command: ["node", `${HERE}/goals.ts`], recording: `${HERE}/goals.recording.json` }],
  },
  aspectTests: {
    purpose: tried(TEST, "a goal without a yes is in no state; with a yes to its words it is Agreed; changing one word takes it back to no state"), function: tried(TEST, "each of the four items holds and stops holding with the goals"),
    authority: tried(TEST, "a lowered target, a later date or a new wording of the goal takes a Measurable goal back, until there is a new yes"), behavior: tried(TEST, "when every objective's date has passed, the goal goes back to Agreed and asks for the next objective"),
    structure: tried(TEST, "the generated chart lands on the same state as the checklists"), derivation: tried(TEST, "no goals file and no seven.json asks for the vision"),
    effects: tried(TEST, "answering one of the four items in seven.json as well as in goals is refused"), observation: tried(TEST, "each of the four items holds and stops holding with the goals"),
  },
  plumbing: {
    ...part("goals.ts", "function", "GOAL", "goalState", "ANSWERS", "answered", "next", "lines", "digest", "ofObjective", "agreedAs"), ...part("goals.ts", "type", "Goals", "Goal", "Objective", "Yes", "Reading", "Part", "Target", "GoalFacts"),
    ...part("goals-read.ts", "function", "goalsAt", "goalsTold", "systemTold", "partsOf", "goalsFacts", "GOAL_ITEMS", "GOALS"),
    ...part("seven-read.ts", "function", "sevenAt"), ...part("seven.ts", "function", "sevenLines"),
    ...part("the-kernel.ts", "function", "KERNEL"),
    stateOf: { layer: "state", kind: "function", file: "packages/statechart/src/alpha.ts", name: "stateOf" },
    settle: { layer: "state", kind: "function", file: "packages/statechart/src/alpha.ts", name: "settle" },
  },
  outside: [],
  requirements,
  notApplicable,
};
