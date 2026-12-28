// The rules layer: what must be true between the records of one business, in SHACL, checked by rudof (EE-550). A rule finds, and it stops
// nothing. Whether a requirement holds is not said here: run its proof. Its connections to the stored records, the screens, the traces and
// the harness are designed when there is something of theirs on main to connect to.
// The product imports nothing of the build kit (EE-420), so the checks hold this file to the design's shape when they load it.

const HERE = "packages/naive/src/engine/rules", TESTS = `${HERE}/rules-test.ts`;
const [W, E, G, T, D] = ["works", "each-error", "edges", "two-at-once", "dies-halfway"] as const;

/** One case of the test, by the beginning of its name. */
const tried = (name: string) => ({ run: ["node", `--test-name-pattern=^${name}`, TESTS] });
const missing = (why: string) => ({ missing: why });
const part = (file: string, kind: "function" | "type" | "error", ...names: readonly string[]) =>
  Object.fromEntries(names.map((name) => [name, { layer: "rules", kind, file: `${HERE}/${file}`, name }]));

type Aspect = "purpose" | "function" | "authority" | "behavior" | "structure" | "derivation" | "effects" | "observation";
type Question = typeof W | typeof E | typeof G | typeof T | typeof D;
const requirements: { id: string; place: "rules"; aspect: Aspect; question: Question; says: string; plumbing: readonly string[]; proof: object }[] = [];
const notApplicable: { place: "rules"; aspect: Aspect; questions: readonly Question[]; because: string }[] = [];
const must = (aspect: Aspect, question: Question, says: string, plumbing: readonly string[], proof: object): void => { requirements.push({ id: `RUL-${requirements.length + 1}`, place: "rules", aspect, question, says, plumbing, proof }); };
const not = (aspect: Aspect, questions: readonly Question[], because: string): void => { notApplicable.push({ place: "rules", aspect, questions, because }); };

must("purpose", W, "What is wrong between records that are each right by themselves is found, and said in words a founder can act on.", ["check", "Found"], tried("what is wrong between records"));
must("purpose", G, "What may never be broken, not for a moment, is a guard in the database, and a rule here only looks for the rest.", ["check"], missing("Which rules need a guard as well is written down nowhere, so no check can miss one."));
not("purpose", [E, T, D], "A rule is there for one thing, whatever became of the program that wrote the records.");
must("function", W, "Each finding names one record, one rule and what to do, and says whether it must be mended or is only good to know.", ["Found"], tried("what is wrong between records"));
must("function", E, "A file with no rule, a rule about nothing, a rule with no words, a question that cannot be asked, or a field that is not there is refused, with everything that is wrong at once.", ["readRules", "BadRules"], tried("a file of rules that could never"));
must("function", E, "A part of SHACL that was not compared with another engine is refused by its name, so a mistyped word is never passed over.", ["readRules", "BadRules"], tried("a part of SHACL that was not"));
must("function", E, "When the records cannot be checked it says so, and never that nothing is wrong.", ["check", "NotChecked"], tried("records that cannot be checked"));
must("function", G, "A business where all is right hears nothing, and one with no records neither.", ["check"], tried("a business whose records are right"));
must("function", G, "The engine finds what Apache Jena finds, an older engine that other people wrote, and what the same rules in plain code find.", ["check"], tried("rudof, Apache Jena"));
must("function", G, "Five thousand records are checked in under five seconds.", ["check"], tried("five thousand records"));
must("function", G, "A word with quotes, line breaks or brackets in it stays a word, and never becomes part of the graph.", ["graphOf"], tried("a word with quotes"));
not("function", [T, D], "To check changes nothing, so it can be done again at any time, and side by side.");
must("authority", W, "Only the fields that a rule names are read, so no name, address or sentence of a guest is.", ["Asks", "graphOf"], tried("only the fields"));
must("authority", G, "Somebody who may read only some records is told that not all was looked at.", ["check"], missing("It checks the records it is given. Who reads them, and with which rights, comes with the stored records."));
not("authority", [E, T, D], "It reads what it is given and writes nothing, so it needs no right of its own.");
must("behavior", W, "A finding is gone as soon as the record is mended. Nobody ticks it off.", ["check"], tried("what was mended"));
must("behavior", T, "Two writes at once, each right when it was asked about, are found afterwards when they are wrong together.", ["check"], tried("two writes at once"));
not("behavior", [E, G, D], "A finding has no states of its own. It is there or it is not.");
must("structure", W, "The rules are one file of the release, in SHACL, with a version made from its text, and each rule has a name.", ["readRules", "Rules"], tried("any change to the text"));
must("structure", E, "What the engine finds can always be told to one rule. A part with no name, or one that two rules share, is refused.", ["readRules", "Rule"], tried("a part with no name"));
must("structure", E, "A build stops when its rules ask for a record type or a field that there is not.", ["readRules"], missing("The function refuses it. No check of the build calls it, because the records of an interview have no schema on main."));
not("structure", [G, T, D], "The file is read whole or refused whole.");
must("derivation", W, "What is found is worked out from the records each time, and is kept nowhere.", ["check"], tried("what was mended"));
must("derivation", G, "What a run lacks before it can start is worked out in one place, and no rule here says it a second time.", ["Rules"], missing("Main has its own way to say what a run lacks (EE-544). Nothing compares it with the rules."));
not("derivation", [E, T, D], "There is nothing kept that could be out of date.");
not("effects", [W, E, G, T, D], "A check touches nothing, inside or outside.");
must("observation", W, "The span of a check holds the version of the rules, how many records it read and how many findings it had, and names no record.", ["check", "Rules"], tried("a check is one span"));
must("observation", G, "Whoever wrote a file of rules is told what is wrong with it, or which fields it reads and what it finds.", ["readRules", "check"], { run: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/rules.use.ts`] });
not("observation", [E, T, D], "A check that fails ends its span with the error, like any span.");

export const design = {
  id: "rules",
  groundwork: {
    done: [["node", TESTS]],
    touches: [{ place: "rules" }],
    decidedBefore: [
      { decision: "EE-550", holds: true, because: "SHACL says what must be true of the records, and rudof checks it. Both hold in the tests. A guard in the database stays for what may never be broken." },
      { decision: "EE-231", holds: true, because: "That lint looks at one document or record against its own type, and logs what it finds. These rules look between records, and keep nothing, because the records say it again each time." },
      { decision: "EE-544", holds: true, because: "What a run lacks before it can start is still said there. These rules add no second way." },
      { decision: "EE-412", holds: true, because: "The six rules name no contact detail, and a field that no rule names never enters the graph." },
      { decision: "EE-557", holds: true, because: "The code, a recorded use and these answers stand beside the design, in the folder the code lives in." },
      { decision: "EE-556", holds: true, because: "Every aspect is answered for this layer. Its connections are answered when they are built, so none is claimed here." },
      { decision: "EE-554", holds: true, because: "Nothing here speaks to a founder's harness. A finding is a value that the harness layer can pass on later." },
      { decision: "EE-525", holds: true, because: "Those are rules of the kernel over one node and its lines. These are about records and read no line." },
      { decision: "EE-254", holds: true, because: "A check like this is a step of the engine called code: a rule decides, and no model is asked." },
      { decision: "EE-256", holds: true, because: "A step that checks records runs as code. No judge is called." },
      { decision: "EE-260", holds: true, because: "A finding quotes nothing a record says. It names the record and the rule." },
      { decision: "EE-309", holds: true, because: "Who may decide stays in the permission record. A rule gives nobody a right." },
      { decision: "EE-279", holds: true, because: "Onboarding reads what a person said. A rule reads only what is recorded." },
      { decision: "EE-220", holds: true, because: "The pre-registration keeps its own record and order. No rule here is about it." },
      { decision: "EE-493", holds: true, because: "What kind of whole a system is stays worked out from the graph. A rule says only what is wrong between two records." },
    ],
    usedAs: [{ who: "somebody who wrote rules for the records of an interview", command: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/rules.use.ts`], recording: `${HERE}/rules.recording.json` }],
  },
  aspectTests: {
    purpose: tried("what is wrong between records"), function: tried("rudof, Apache Jena"), authority: tried("only the fields"), behavior: tried("two writes at once"),
    structure: tried("a file of rules that could never"), derivation: tried("what was mended"), effects: missing("A check does nothing outside."), observation: tried("a check is one span"),
  },
  plumbing: {
    ...part("rules.ts", "function", "readRules"), ...part("rules.ts", "type", "Rules", "Rule", "Asks"), ...part("rules.ts", "error", "BadRules"),
    ...part("check.ts", "function", "check", "graphOf"), ...part("check.ts", "type", "Found"), ...part("check.ts", "error", "NotChecked"),
  },
  outside: [],
  requirements,
  notApplicable,
};
