// A build as the four things OMG Essence 1.2 gives for one (EE-731, EE-736): what must be true of it, cell by cell, and the
// run that proves each. Whether a requirement holds is not said here: run its proof.

const HERE = "packages/daedalus/src/essence", THINGS = `${HERE}/build-things-test.ts`, FACTS = `${HERE}/facts-test.ts`, STATE = `${HERE}/state-test.ts`, WORDS = `${HERE}/the-standard-test.ts`, SHOWN = `${HERE}/evidence-test.ts`, RANK = `${HERE}/rank-test.ts`, WATCH = `${HERE}/watch-test.ts`;
const DO = `${HERE}/to-do-test.ts`;
const [W, E, G, T, D] = ["works", "each-error", "edges", "two-at-once", "dies-halfway"] as const;

/** One case of a test, by the beginning of its name. */
const tried = (file: string, name: string) => ({ run: ["node", `--test-name-pattern=^${name}`, file] });
const missing = (why: string) => ({ missing: why });
const part = (file: string, kind: "function" | "type", ...names: readonly string[]) =>
  Object.fromEntries(names.map((name) => [name, { layer: "state", kind, file: `${HERE}/${file}`, name }]));

type Aspect = "purpose" | "function" | "authority" | "behavior" | "structure" | "derivation" | "effects" | "observation";
type Question = typeof W | typeof E | typeof G | typeof T | typeof D;
const requirements: { id: string; place: "state"; aspect: Aspect; question: Question; says: string; plumbing: readonly string[]; proof: object }[] = [];
const notApplicable: { place: "state"; aspect: Aspect; questions: readonly Question[]; because: string }[] = [];
const must = (aspect: Aspect, question: Question, says: string, plumbing: readonly string[], proof: object): void => { requirements.push({ id: `EBT-${requirements.length + 1}`, place: "state", aspect, question, says, plumbing, proof }); };
const not = (aspect: Aspect, questions: readonly Question[], because: string): void => { notApplicable.push({ place: "state", aspect, questions, because }); };

must("purpose", W, "A build is said to stand where the standard's own states put it: a requirement, a part of the system, a task and its bugs.", ["REQUIREMENT_ITEM", "SOFTWARE_SYSTEM_ELEMENT", "TASK", "BUG"], tried(THINGS, "each of the four things is a definition"));
must("purpose", G, "What Daedalus checks after a build is ready to start has a state too: taken, tested, verified, landed.", ["thingsOf"], tried(THINGS, "what Daedalus checks after ready"));
must("purpose", W, "A build is told what may be done on it now, and what each of the other activities waits for.", ["toDoLines"], tried(DO, "the lines say what may start now"));
not("purpose", [E, T, D], "The purpose is one sentence about naming. An error, a second reader or a stop does not change it.");
must("function", W, "Given what is seen of a build, the state of each thing is returned with every checkpoint still in the way.", ["thingsOf", "linesOf"], tried(FACTS, "the lines say the state of each thing"));
must("function", E, "A change with no build record is in no state of any thing, and the reason is the first checkpoint.", ["thingsOf"], tried(THINGS, "a change with no build record"));
must("function", G, "A build that talks to no outside system says so, and that is an answer.", ["BuildFacts"], tried(THINGS, "a new build must say where it ranks"));
not("function", [T, D], "Every function is pure and returns at once. Two calls share nothing, and a call that dies has changed nothing.");
must("authority", W, "A build planned before the day the rule starts is not asked the three new facts.", ["factsOf", "ASKED_FROM"], tried(FACTS, "a build planned from the day the rule starts is asked the three new facts"));
must("authority", G, "No item of the standard is left out. A build planned before an item could be answered is not asked it, and that item is named.", ["itemsOf", "ITEMS_FROM"], tried(THINGS, "a build planned before the items could be answered"));
must("authority", G, "An item code cannot decide is judged by a reviewer or a named person, never by the build's own builder, and a judgement stops counting when the text it was made on changes.", ["JUDGED", "judgedOf"], tried(FACTS, "a judgement counts when somebody else made it"));
must("authority", E, "A judgement by the builder, with no reason, or on an item that is not to be judged is refused and nothing is written.", ["judgementOf"], tried(SHOWN, "a judgement is written with the digest"));
must("authority", E, "Nobody's word makes a state. A state follows from the gates, the checks and the merge alone.", ["factsOf"], missing("No test holds that no fact is read from a field a person or an agent writes as a status."));
not("authority", [T, D], "It gives nobody a right and decides nothing. It reads.");
must("behavior", W, "Each of the six gates holds a build back at the state it belongs to.", ["REQUIREMENT_ITEM", "SOFTWARE_SYSTEM_ELEMENT"], tried(THINGS, "each of the six gates holds a build back"));
must("behavior", E, "Only the first gate that fails is named as failing. A later gate is said not to be judged yet.", ["thingsOf"], tried(FACTS, "only the first gate that fails is named"));
must("behavior", G, "A build goes back when a fact stops holding: a verifier that fails leaves it implemented, not verified.", ["thingsOf"], tried(THINGS, "what Daedalus checks after ready"));
must("behavior", W, "An activity may start when all of its entry criteria are reached and is complete when all of its completion criteria are, whoever brought that about.", ["ACTIVITIES", "waitsFor", "isComplete"], tried(DO, "an activity may start only"));
must("behavior", G, "A build that does what may start never gets stuck and arrives, and goes back to an earlier activity when something stops holding.", ["guidance", "standingOf"], tried(DO, "a build that does what may start"));
must("behavior", G, "Each thing's generated chart, run on the machine, lands on the state worked out from its checklist.", ["REQUIREMENT_ITEM", "SOFTWARE_SYSTEM_ELEMENT", "TASK"], tried(THINGS, "each thing's generated chart"));
must("behavior", T, "A claim is let go when a build lands, so a landed build still counts as taken.", ["TASK"], tried(THINGS, "what Daedalus checks after ready"));
must("behavior", D, "A failing check is a bug that is detected, located, fixed and closed in that order, and a fix with no location closes nothing.", ["BUG", "BugFacts"], tried(THINGS, "a failing check is a bug"));
must("structure", W, "The state names of each thing are the standard's, in the standard's order.", ["REQUIREMENT_ITEM", "SOFTWARE_SYSTEM_ELEMENT", "TASK", "BUG"], tried(THINGS, "each of the four things is a definition"));
must("structure", G, "Every state description and checklist item is the standard's, word for word, and an item no fact answers is named.", ["ESSENCE", "UNANSWERED"], tried(WORDS, "every "));
must("structure", E, "A definition with a repeated checkpoint, a state named twice or an empty checklist is refused.", ["REQUIREMENT_ITEM"], tried(THINGS, "each of the four things is a definition"));
must("structure", G, "One pull request may carry several builds, and each is judged by itself.", ["linesOf"], missing("The command prints one block for each build record of a change, and no test runs the command."));
must("structure", G, "Every state of the four things and every level of detail of a work product is where some activity ends.", ["ACTIVITIES", "WORK_PRODUCTS"], tried(DO, "every state of the four things"));
not("structure", [T, D], "The definitions are constants of a release.");
must("derivation", W, "No state is stored. It is worked out from the facts on every read.", ["thingsOf"], tried(THINGS, "a build that landed with every fact"));
must("derivation", E, "What was not read counts as not there, and the lines say that GitHub was not asked.", ["factsOf", "linesOf"], tried(FACTS, "what GitHub was not asked"));
must("derivation", G, "The gates are judged once, by the build kind. A landed build takes the preflight that passed on its pushed head, because it cannot be judged again from main.", ["factsOf", "Seen"], tried(FACTS, "the preflight that passed on the pushed head"));
must("derivation", G, "A build's rank is worked out and never written by hand.", ["rankOf"], tried(RANK, "a build's rank is the number"));
must("derivation", W, "The to-do list is worked out from the states on every read, and no order of activities is written down.", ["guidance", "toDo"], tried(DO, "the standard's own list"));
not("derivation", [T, D], "A derivation is a pure function of what was seen.");
must("effects", W, "What the command asks GitHub is read through the process service: the last run of each check on the pushed head, the verdict, the merge and the claim. It changes nothing.", ["onGitHub"], tried(STATE, "the facts are the head's"));
must("effects", G, "An answer that is not what GitHub gives for a pull request is refused, and is never read as not landed.", ["onGitHub"], tried(STATE, "an answer that is not what GitHub gives"));
must("effects", E, "When GitHub cannot be read the command stops and says so, and prints no state.", ["onGitHub"], tried(STATE, "when GitHub cannot be read"));
must("effects", W, "What git shows of a build is read from its commits and the tree at the head: what it changes, who uses that, what describes it, which rule has no test, and what is still a stub.", ["evidenceOf"], tried(SHOWN, "a build's own commits say what it changes"));
must("effects", G, "The verifier's report is the last comment on this head by somebody who may post one.", ["alsoOnGitHub"], tried(SHOWN, "the verifier's report is the last trusted comment"));
not("effects", [T, D], "The state command changes nothing of a build, so a second run or a stop halfway leaves nothing behind. The judging command writes one file once, and a person commits it.");
must("observation", W, "A person reads, for each build, the state of each thing in the standard's words and every checkpoint in the way.", ["linesOf"], tried(FACTS, "the lines say the state of each thing"));
must("observation", W, "Asked for every item, a person reads each in the standard's words with how it stands and what says so.", ["itemLinesOf"], tried(FACTS, "asked for every item"));
must("observation", G, "When a build reached each state is worked out from what GitHub kept of its pull request, the same in every copy of the repository.", ["changesOf"], tried(WATCH, "only the thing that moved"));
not("observation", [E, T, D], "The lines are the whole output. A failed read is asked under effects.");

export const design = {
  id: "essence-build-things",
  groundwork: {
    done: [["node", "--test", THINGS, FACTS, STATE, SHOWN, DO]],
    touches: [{ place: "state" }],
    decidedBefore: [
      { decision: "EE-796", holds: true, because: "This is that decision built: the preflight and the health run tell the states, the history is worked out from what GitHub kept, and the log is gone." },
      { decision: "EE-791", holds: true, because: "This is that decision built: the activities in the standard's shape, and the list worked out from them." },
      { decision: "EE-789", holds: true, because: "No item is left out, each has a fact or a named judge, and the activities have answered the one that waited." },
      { decision: "EE-788", holds: true, because: "The words are the standard's, in the-standard.ts, with its notice beside them. A test holds them." },
      { decision: "EE-727", holds: true, because: "Each state is worked out from its checklist on every read and never stored, and when it changed is worked out too (EE-796). Its rule that items are in our own words is replaced by EE-788." },
      { decision: "EE-731", holds: true, because: "This is that decision built: a build as the standard's four things." },
      { decision: "EE-736", holds: true, because: "The three facts are asked of a new build, the rank is worked out, and an older build is not asked them. Its list of items left out is replaced by EE-789." },
      { decision: "EE-763", holds: true, because: "What runs before a push is not changed. Nothing here is part of that command." },
      { decision: "EE-779", holds: true, because: "What a repeat before a push runs is not changed." },
      { decision: "EE-703", holds: true, because: "The order in which a build is pushed is not read here and not changed." },
      { decision: "EE-743", holds: true, because: "What the reviewer may see is not changed. Only its verdict is read." },
      { decision: "EE-750", holds: true, because: "The three excepted builds stay the only ones, and this module's own build is one of them." },
      { decision: "EE-759", holds: true, because: "Which run tests main is not changed. The test check on the pushed head is read as one fact." },
      { decision: "EE-339", holds: true, because: "The six gates and the build kind stay as they are and stay the one place a gate is judged. This reads that kind's state and judges no gate itself." },
      { decision: "EE-549", holds: true, because: "The state of one thing stays on XState: each thing's chart is generated and run by the machine." },
      { decision: "EE-564", holds: true, because: "This build names this module as its design." },
      { decision: "EE-507", holds: true, because: "The verifier's verdict stays PASS or FAIL. It is read here as one fact, and a build is verified only on a PASS." },
      { decision: "EE-464", holds: true, because: "GitHub reads in Daedalus are to go through a typed port, which is not built. The command reads GitHub with gh through the process service, as the claims command does today, and moves to the port with it." },
      { decision: "EE-661", holds: true, because: "It quotes no message of a person and compares none." },
      { decision: "EE-435", holds: true, because: "It claims no rule id and no decision id." },
      { decision: "EE-647", holds: true, because: "Who may post a verdict is not changed. Only the verdict on the head is read." },
      { decision: "EE-409", holds: true, because: "It adds no check to the build and no baseline, so nothing new can start out broken." },
      { decision: "EE-494", holds: true, because: "A failed required check stays the failure that loop heals. The standard's Bug gives that failure its four states in words, and nothing here classifies or fixes one." },
      { decision: "EE-500", holds: true, because: "It appends nothing to a timeline and sends no event through the door." },
      { decision: "EE-558", holds: true, because: "It is the same rule one level up: the state of a build is worked out from what ran, and nobody writes one." },
      { decision: "EE-333", holds: true, because: "One item for each pull request stays. A pull request that carries several build records is several builds, each judged by itself." },
      { decision: "EE-111", holds: true, because: "Who builds is not changed." },
      { decision: "EE-660", holds: true, because: "It is about a product's records, which nothing here reads or writes." },
      { decision: "EE-461", holds: true, because: "It adds no docs data and no catalog record." },
      { decision: "EE-515", holds: true, because: "Which tests a push runs is not changed. The result of the test check on the pushed head is read as one fact." },
      { decision: "EE-347", holds: true, because: "Nothing here merges and nothing waits for a person. Landed is read as a fact after the required checks and the verifier let it through." },
      { decision: "EE-366", holds: true, because: "GitHub stays where the checks, the verdict and the merge are, and that is where the command reads them." },
      { decision: "EE-666", holds: true, because: "It is about a line in a list of a business's record, which nothing here touches." },
    ],
    usedAs: [{ who: "a builder who wants to know where a change stands", command: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/build-things.use.ts`], recording: `${HERE}/build-things.recording.json` }],
  },
  aspectTests: {
    purpose: tried(THINGS, "each of the four things is a definition"), function: tried(FACTS, "the lines say the state of each thing"), authority: tried(FACTS, "a judgement counts when somebody else made it"),
    behavior: tried(THINGS, "each of the six gates holds a build back"), structure: tried(THINGS, "each of the four things is a definition"), derivation: tried(FACTS, "the preflight that passed on the pushed head"),
    effects: tried(STATE, "the facts are the head's"), observation: tried(FACTS, "the lines say the state of each thing"),
  },
  plumbing: {
    ...part("build-things.ts", "function", "REQUIREMENT_ITEM", "SOFTWARE_SYSTEM_ELEMENT", "TASK", "BUG", "thingsOf", "itemsOf", "JUDGED", "UNANSWERED"), ...part("the-standard.ts", "function", "ESSENCE"), ...part("rank.ts", "function", "rankOf"), ...part("watch.ts", "function", "changesOf"), ...part("build-things.ts", "type", "BuildFacts", "BugFacts"),
    ...part("facts.ts", "function", "factsOf", "linesOf", "itemLinesOf", "judgedOf", "judgementOf", "ASKED_FROM", "ITEMS_FROM"), ...part("facts.ts", "type", "Seen"), ...part("state.ts", "function", "onGitHub", "alsoOnGitHub"), ...part("evidence.ts", "function", "evidenceOf"),
    ...part("activities.ts", "function", "ACTIVITIES", "WORK_PRODUCTS"), ...part("to-do.ts", "function", "standingOf", "waitsFor", "isComplete", "toDo", "guidance", "toDoLines"),

  },
  outside: [],
  requirements,
  notApplicable,
};
