// Running a process again from one of its steps (docs/master/B15-programs/run-again.md). Whether a requirement holds is
// not said here: run its proof. What a rerun does with records the run before already made is agreed in EE-597 and not
// built, so it is no requirement here. The place for it is `write` in ./run.ts.
// The product imports nothing of the build kit (EE-420), so the checks hold this file to the design's shape when they load it.

const HERE = "packages/naive/src/engine/program", IN_FOLDER = `${HERE}/rerun-test.ts`;
const ON_POSTGRES = "packages/naive/src/interfaces/tests/rerun-on-postgres-test.ts", TYPED = "packages/naive/src/interfaces/tests/process-test.ts";
const [W, E, G, T, D] = ["works", "each-error", "edges", "two-at-once", "dies-halfway"] as const;
const ALL = [W, E, G, T, D] as const;

/** One case of a test, by the beginning of its name. */
const one = (file: string) => (name: string) => ({ run: ["node", `--test-name-pattern=${name}`, file] });
const folder = one(IN_FOLDER), postgres = one(ON_POSTGRES), typed = one(TYPED);
const played = { run: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/rerun.use.ts`] };
const missing = (why: string) => ({ missing: why });
type Kind = "function" | "type" | "column" | "guard";
const part = (layer: string, kind: Kind, file: string, ...names: readonly string[]) => Object.fromEntries(names.map((name) => [name, { layer, kind, file, name }]));

type Place = "runtime" | "order" | "state" | "work-catalogue" | "identity" | "decisions" | "records" | "harness" | "harness -> runtime" | "runtime -> records";
type Aspect = "purpose" | "function" | "authority" | "behavior" | "structure" | "derivation" | "effects" | "observation";
type Question = (typeof ALL)[number];
const requirements: { id: string; place: Place; aspect: Aspect; question: Question; says: string; plumbing: readonly string[]; proof: object }[] = [];
const notApplicable: { place: Place; aspect: Aspect; questions: readonly Question[]; because: string }[] = [];
const at = (place: Place) => ({
  must: (aspect: Aspect, question: Question, says: string, plumbing: readonly string[], proof: object): void => { requirements.push({ id: `RA-${requirements.length + 1}`, place, aspect, question, says, plumbing, proof }); },
  not: (aspect: Aspect, questions: readonly Question[], because: string): void => { notApplicable.push({ place, aspect, questions, because }); },
});
const NEW_RUN = "a new run takes over", REFUSED = "it is refused for a run", PERSON = "only a person runs it again", AT_ONCE = "two people ask at once", KILLED = "killed at ten moments";

const runtime = at("runtime");
runtime.must("purpose", W, "Work that still holds is not done twice, and the step the person named is done again with everything after it.", ["mayCarry", "carryOver"], postgres(NEW_RUN));
runtime.not("purpose", [E, G, T, D], "A rerun serves the goal its process serves, whichever way it ends.");
runtime.must("function", W, "A rerun owes the same activities as any run of its process, and is done when each one is met.", ["runProgram"], postgres(NEW_RUN));
runtime.must("function", E, "A step before the named one whose records no longer pass its exit check runs again.", ["carryOver"], postgres("a step before it whose records"));
runtime.must("function", G, "A step the run before had not finished runs again, though its records pass now.", ["carryOver"], folder("a step the old run never met"));
runtime.must("function", G, "A run that finished well can be run again, and so can a rerun.", ["rerunOf"], postgres(NEW_RUN));
runtime.not("function", [T, D], "What a run owes does not depend on who else asks or on a death. Those are asked under behavior.");
runtime.must("authority", W, "Only a person of the business has a run run again.", ["rerunOf"], postgres(PERSON));
runtime.must("authority", E, "An assistant and a borrowed name are refused, and nothing is opened.", ["rerunOf"], postgres(PERSON));
runtime.not("authority", [G, T, D], "Who asked is settled once, before anything opens, and is kept with the run.");
runtime.must("behavior", W, "A rerun is a new run, and the run before stays as it was.", ["runProgram"], postgres(NEW_RUN));
runtime.must("behavior", E, "A run nobody knows, a run of another process and a step the process does not have are refused, each with its reason.", ["rerunOf"], postgres(REFUSED));
runtime.must("behavior", G, "It is refused while a run of the same process and subject is open, and that run stands.", ["runProgram"], postgres(REFUSED));
runtime.must("behavior", G, "The refusal comes before anything else, so an open run whose record has ended is not closed in the name of a rerun that was refused.", ["runProgram"], folder("a rerun that is refused leaves"));
runtime.must("behavior", T, "Several programs that ask at once get one run between them.", ["runProgram", "one_open_run"], postgres(AT_ONCE));
runtime.must("behavior", D, "Whoever starts the process after a death goes on with the same rerun, and finishes it.", ["Rerun", "runProgram"], postgres(KILLED));
runtime.must("structure", W, "A rerun names the run, the step, who asked and what that run had met.", ["Rerun"], folder("a rerun is a new run"));
runtime.must("structure", G, "The run's kind reads a rerun's line as one that settled what it took over.", ["runLine"], folder("the workflow-run kind"));
runtime.not("structure", [E, T, D], "The four fields are written once and never change.");
runtime.must("derivation", W, "Which steps rest on one that runs again is worked out from the program's entries, reads and writes. Nobody lists it.", ["mayCarry"], folder("it takes over the steps"));
runtime.must("derivation", E, "A step worked out from one that runs again runs again too.", ["carryOver"], folder("a step before it that was worked out"));
runtime.must("derivation", G, "Two steps that rest on each other keep the order of the program.", ["mayCarry"], folder("two activities that read"));
runtime.must("derivation", G, "A step that rests on one after the named step runs again, because that one does.", ["mayCarry"], folder("a step that rests on one listed after"));
runtime.not("derivation", [T], "It reads one program and one set of records, and writes nothing.");
runtime.must("derivation", D, "What is taken over is worked out from a journaled read, so a run that is picked up again takes over the same.", ["carryOver"], postgres(KILLED));
runtime.not("effects", ALL, "A rerun does nothing outside by itself. No step sends anything out of the business.");
runtime.must("observation", W, "The run's lines say which run each step was taken over from, and the run log keeps which ones.", ["runLine"], postgres(NEW_RUN));
runtime.must("observation", E, "A step that might have been taken over and was not has a line that says why.", ["carryOver"], folder("a step before it that was worked out"));
runtime.not("observation", [G, T], "There is one set of lines for each run.");
runtime.must("observation", D, "A run finished after a death still says what it took over.", ["runLine"], postgres(KILLED));

const records = at("records");
records.not("purpose", ALL, "The table of runs serves whatever run is in it.");
records.not("function", ALL, "It keeps a run. What the run owes is asked in the runtime.");
records.must("authority", W, "The database lets a rerun be written with the run that opens, and never changed after.", ["run.rerun"], postgres("the database takes the mark"));
records.must("authority", E, "Somebody who may not read every record type of a run does not see it, and so cannot run it again.", ["run.reads"], postgres(PERSON));
records.not("authority", [G, T, D], "The same grant and row rule hold for every request.");
records.must("behavior", T, "The database holds one open run for each process and subject.", ["one_open_run"], postgres(AT_ONCE));
records.not("behavior", [W, E, G, D], "How a run moves is asked in the runtime.");
records.must("structure", W, "An open run that is a rerun says so in its own column.", ["run.rerun"], postgres(KILLED));
records.must("structure", D, "It says so in the write that opens it, so no death leaves a rerun that looks like an ordinary run.", ["run.rerun"], postgres(KILLED));
records.not("structure", [E, G, T], "It is one column, null on every other run.");
records.not("derivation", ALL, "Nothing is worked out in the database.");
records.not("effects", ALL, "The database does nothing outside.");
records.must("observation", W, "The ended run's row is the same before and after it is run again.", ["run.ended"], postgres(NEW_RUN));
records.not("observation", [E, G, T, D], "A closed run is never written to.");

const harness = at("harness");
harness.must("purpose", W, "A founder who ends a process is told how to run it again from one of its steps.", ["rerun"], played);
harness.not("purpose", [E, G, T, D], "The command has one purpose.");
harness.must("function", W, "The command runs the run again, and says what was taken over and what it asks now.", ["rerun"], typed("a person runs an ended process again"));
harness.must("function", E, "Each refusal says its reason.", ["rerun"], typed("a person runs an ended process again"));
harness.must("function", G, "With no step named it lists the steps, and says which ones that run did not finish.", ["rerun"], played);
harness.not("function", [T, D], "The command starts a run and shows what came of it. Both are asked in the runtime.");
harness.must("authority", W, "Whoever asks is named and known to the business.", ["personOf"], played);
harness.must("authority", E, "An acting agent is refused.", ["personOf"], typed("a person runs an ended process again"));
harness.must("authority", G, "The assistant's way to processes has no way to this one.", ["processForAssistant"], typed("a person runs an ended process again"));
harness.not("authority", [T, D], "Who asks is settled before anything starts.");
harness.not("behavior", ALL, "The command has no states: it hands one request over and ends.");
harness.not("structure", ALL, "The command keeps nothing.");
harness.not("derivation", ALL, "The command works nothing out. It prints what came back.");
harness.not("effects", ALL, "The command writes to the terminal and nowhere else.");
harness.must("observation", W, "It prints each step that was taken over by its title.", ["rerun"], typed("a person runs an ended process again"));
harness.not("observation", [E, G, T, D], "What the run did is kept with the run, and not by the command.");

const order = at("order");
order.not("purpose", ALL, "What is due serves the same goals after a rerun as before it.");
order.must("function", W, "A rerun that finished counts as the last run of its process, so the schedule does not ask for one more.", ["due"], folder("a rerun that finished is the last run"));
order.not("function", [E, G, T, D], "How a run that failed, waits or was cut off counts is the same for every run.");
order.not("authority", ALL, "What is due gives nobody a right, and nothing makes a rerun due by itself.");
order.not("behavior", ALL, "Being due is worked out again on every read, so it has no states of its own here.");
order.must("structure", W, "The run log's line of a rerun has the shape of every other line, with the run it came from beside it.", ["WorkflowRun"], folder("a rerun is refused while"));
order.not("structure", [E, G, T, D], "The two fields are optional, so a line without them reads as before.");
order.not("derivation", ALL, "The order inside a rerun comes from the inputs, as in any run, and is asked in the runtime.");
order.not("effects", ALL, "Working out what is due changes nothing.");
order.not("observation", ALL, "Why a process is due is said as before.");

const state = at("state");
state.not("purpose", ALL, "The run's kind is as it was agreed.");
state.not("function", ALL, "The kind reads a run. It does no part of one.");
state.not("authority", ALL, "The contract lets only a person fire a rerun. The runtime asks that before it opens the run, and nothing fires the event of the kind itself.");
state.must("behavior", W, "A rerun that took steps over and did the rest reads as finished, with all of them settled.", ["runStateOf"], folder("the workflow-run kind"));
state.not("behavior", [E, G, T, D], "The other endings read as they do for any run.");
state.not("structure", ALL, "The kind had the rerun in its data before this.");
state.not("derivation", ALL, "The state is read from the run's line, and never stored beside it.");
state.not("effects", ALL, "Reading a state sends nothing.");
state.not("observation", ALL, "The run's line is the record, and it is asked in the runtime.");

const catalogue = at("work-catalogue");
catalogue.not("purpose", ALL, "The process is the one APQC names, and its aim is untouched.");
catalogue.must("function", E, "A step is one the process has now. One it no longer has is refused, and its steps are named.", ["activitiesOf"], postgres(REFUSED));
catalogue.must("function", G, "In a process that runs once for each record, only the steps that record's own run owes can be named.", ["activitiesOf"], postgres("a process that runs once for each record"));
catalogue.not("function", [W, T, D], "The catalogue is read once, when the request comes.");
catalogue.not("authority", ALL, "Only a release changes a process.");
catalogue.not("behavior", ALL, "A process in the catalogue has no run state.");
catalogue.not("structure", ALL, "No process gains a field for this.");
catalogue.not("derivation", ALL, "Which steps rest on which is asked in the runtime, where it is worked out.");
catalogue.not("effects", ALL, "The catalogue is only read.");
catalogue.must("observation", W, "A person sees each step by its number and its title.", ["activitiesOf"], played);
catalogue.not("observation", [E, G, T, D], "The titles are text of the release.");

const identity = at("identity");
identity.not("purpose", ALL, "Who somebody is does not change with what they ask.");
identity.not("function", ALL, "Signing in is as it was.");
identity.must("authority", W, "The key says who asks, and a founder's own key is enough.", ["signedIn"], postgres(NEW_RUN));
identity.must("authority", E, "The key of a founder's assistant is not the founder.", ["signedIn"], postgres(PERSON));
identity.must("authority", G, "Somebody who names another person is refused.", ["signedIn"], postgres(PERSON));
identity.not("authority", [T, D], "Each program signs in for itself.");
identity.not("behavior", ALL, "No session is kept between two commands.");
identity.not("structure", ALL, "No key and no person gains a field.");
identity.not("derivation", ALL, "Nothing is worked out from who somebody is.");
identity.not("effects", ALL, "Nobody is written to.");
identity.must("observation", W, "The rerun keeps the name of the person who asked for it.", ["signedIn"], played);
identity.not("observation", [E, G, T, D], "A request that was refused opened nothing, so there is no run to name them on.");

const decisions = at("decisions");
decisions.not("purpose", ALL, "Running again is a request, and is filed as no decision.");
decisions.not("function", ALL, "No decision is opened or settled by the request.");
decisions.must("authority", E, "Where the business is a folder, somebody it does not list among its people is refused.", ["personMeant"], typed("a person runs an ended process again"));
decisions.not("authority", [W, G, T, D], "The list of people is read as it is for every answer.");
decisions.not("behavior", ALL, "A decision that was settled stays settled, whatever is run again.");
decisions.not("structure", ALL, "No decision record gains a field.");
decisions.not("derivation", ALL, "Which rights somebody holds is worked out as before.");
decisions.not("effects", ALL, "No decision is sent to anybody.");
decisions.not("observation", ALL, "The decision log has no line for a rerun, because the run log has one.");

const asked = at("harness -> runtime"), kept = at("runtime -> records");
asked.not("purpose", ALL, "The request carries the person's wish as they typed it.");
asked.not("derivation", ALL, "Nothing is worked out on the way to the runtime.");
asked.not("effects", ALL, "Both ends are one program.");
asked.not("observation", ALL, "What was asked is kept with the run it opened.");
kept.not("purpose", ALL, "The write serves the run.");
kept.not("derivation", ALL, "What is written is what was asked.");
kept.not("effects", ALL, "The database is the business's own.");
kept.not("observation", ALL, "The row is what there is to see, and it is asked in the records layer.");
asked.must("function", W, "The run, the step and who asks pass as one request, and nothing else is needed.", ["AskRerun", "startRun"], postgres(NEW_RUN));
asked.must("function", E, "A request that is refused comes back as a sentence, and nothing was opened.", ["rerunOf"], postgres(REFUSED));
asked.not("function", [G, T, D], "One request is one call in one program.");
asked.must("authority", E, "The runtime asks again who the person is, and does not take the command's word.", ["rerunOf"], postgres(PERSON));
asked.not("authority", [W, G, T, D], "The same question is asked of every request.");
asked.not("behavior", ALL, "A request has no states.");
asked.not("structure", ALL, "It is asked under function: three fields.");
kept.must("function", W, "A run is opened with its rerun, and read back with it.", ["postgresKeeper"], postgres(KILLED));
kept.must("function", G, "A business kept in a folder does the same as one on Postgres.", ["folderKeeper"], folder("a rerun is refused while"));
kept.not("function", [E, T, D], "A write that fails opens no run. Two at once and a death are asked under behavior.");
kept.not("authority", ALL, "It is asked in the records layer, which holds the rights.");
kept.must("behavior", T, "The claim is held before the open run is looked at, so nobody opens one in between.", ["postgresKeeper"], postgres(AT_ONCE));
kept.must("behavior", D, "The program can die between any two writes.", ["postgresKeeper"], postgres(KILLED));
kept.not("behavior", [W, E, G], "It is one insert.");
kept.not("structure", ALL, "It is asked in the records layer: one column.");

const TABLES = "packages/naive/src/store/postgres/tables.sql", CLI = "packages/naive/src/interfaces/cli/process.ts", KEEPER = `${HERE}/postgres-keeper.ts`;
export const design = {
  id: "rerun",
  groundwork: {
    done: [["node", IN_FOLDER], ["node", ON_POSTGRES]],
    touches: [
      { place: "runtime" }, { place: "records" }, { place: "harness" }, { place: "order" }, { place: "state" }, { place: "work-catalogue" }, { place: "identity" }, { place: "decisions" },
      { place: "harness -> runtime", passes: ["the run, the step and who asks, as one typed request"] },
      { place: "runtime -> records", passes: ["the opened run with its rerun, as one row", "the line of the run before, as JSON"] },
    ],
    decidedBefore: [
      { decision: "EE-543", holds: true, because: "A new version of a result that was approved waits beside it. That rule is not built, and nothing here goes against it: a create leaves the record as it stands, and a change to an approved one waits for a yes." },
      { decision: "EE-542", holds: true, because: "Naive decides within the limits of the business. A rerun sets aside what a finished run settled, and the agreed contract of the run's kind lets only a person ask for one." },
      { decision: "EE-548", holds: true, because: "Levels 3 to 6 run and end. A run that ended is never opened again: a rerun is a new one." },
      { decision: "EE-546", holds: true, because: "The open run is a row on Postgres and its steps are in Effect's journal there. The rerun is one more column of that row." },
      { decision: "EE-182", holds: true, because: "What is due is still worked out from the run log. A rerun that finished is the last run of its process, and one that failed moves no schedule." },
      { decision: "EE-213", holds: true, because: "What a run finished is read from its line. A step that was taken over counts as finished, because its records passed when the rerun began." },
      { decision: "EE-227", holds: true, because: "No step is taken over on the word of the run before. Its exit check is asked again." },
      { decision: "EE-181", holds: true, because: "Every activity of a program is owed by each run, and a rerun owes them all." },
      { decision: "EE-263", holds: true, because: "A judge answers inside the run that asked. A step whose exit check needs such an answer runs again, because the new run has none." },
      { decision: "EE-484", holds: true, because: "A rerun writes through the same door, so what its writes set off is worked out as for any run." },
      { decision: "EE-490", holds: true, because: "A rerun is asked for by a person, so it closes no circle." },
      { decision: "EE-553", holds: true, because: "A step that reaches an outside tool runs again as it ran before. The port that never repeats an unclear call is not built, and this adds no call of its own." },
      { decision: "EE-167", holds: true, because: "That is about where the activity catalog comes from. The rerun it names is of an importer." },
      { decision: "EE-169", holds: true, because: "That is about proposals from the activity catalog. The rerun it names is of a command that files them." },
      { decision: "EE-339", holds: true, because: "The check on pull requests stands, and this passes through it." },
      { decision: "EE-274", holds: true, because: "A process that is held back by its prerequisites is not started again either." },
      { decision: "EE-193", holds: true, because: "The person who asked is kept by name with the run, and the function's agent stays the one who writes." },
      { decision: "EE-723", holds: true, because: "The mark of a rerun is on the row of the open run, and what it took over is on the run's line. Neither is only in what the engine keeps." },
      { decision: "EE-582", holds: true, because: "That is about a new record that lacks a person's words. A rerun asks for them as any run does." },
      { decision: "EE-707", holds: true, because: "That is about work one activity hands to another. A rerun writes no brief of its own." },
      { decision: "EE-583", holds: true, because: "That is about a run that waits for a yes. It is not built here, and the page says so. A rerun judges the records once, when it begins." },
      { decision: "EE-644", holds: true, because: "That a no is remembered is not built here. A rerun that reaches the question asks it as any run does." },
      { decision: "EE-235", holds: true, because: "A rerun writes as the same agent of the function that any run writes as." },
      { decision: "EE-236", holds: true, because: "That is about gate questions. A rerun asks the exit checks of the steps, and those read the business's own records." },
      { decision: "EE-730", holds: true, because: "That is about what Daedalus reports. A rerun reports nothing for it." },
      { decision: "EE-557", holds: true, because: "The code ran before this was written down." },
    ],
    usedAs: [{ who: "a founder on the first day", command: ["node", "packages/daedalus/src/groundwork/run-use.ts", `${HERE}/rerun.use.ts`], recording: `${HERE}/rerun.recording.json` }],
  },
  aspectTests: {
    purpose: postgres(NEW_RUN), function: postgres("a step before it whose records"), authority: postgres(PERSON), behavior: postgres(KILLED), structure: folder("the workflow-run kind"),
    derivation: folder("it takes over the steps"), effects: missing("A rerun does nothing outside by itself."), observation: postgres(NEW_RUN),
  },
  plumbing: {
    ...part("runtime", "function", `${HERE}/rerun.ts`, "mayCarry", "carryOver"), ...part("runtime", "type", `${HERE}/rerun.ts`, "Rerun", "AskRerun"),
    ...part("runtime", "function", `${HERE}/run.ts`, "runProgram"), ...part("runtime", "function", `${HERE}/start.ts`, "startRun", "rerunOf", "runLine"),
    ...part("records", "column", TABLES, "run.rerun", "run.reads", "run.ended"), ...part("records", "guard", TABLES, "one_open_run"),
    ...part("order", "function", "packages/naive/src/engine/due.ts", "due"), ...part("order", "type", "packages/naive/src/engine/due.ts", "WorkflowRun"), ...part("state", "function", "packages/naive/src/engine/kinds/workflow-run.ts", "runStateOf"),
    ...part("work-catalogue", "function", `${HERE}/intake.ts`, "activitiesOf"), ...part("decisions", "function", "packages/naive/src/engine/decisions.ts", "personMeant"), ...part("identity", "function", "packages/naive/src/interfaces/signed-in.ts", "signedIn"),
    ...part("records", "function", KEEPER, "postgresKeeper"), ...part("records", "function", `${HERE}/folder-keeper.ts`, "folderKeeper"), ...part("harness", "function", CLI, "rerun", "personOf", "processForAssistant"),
  },
  outside: [],
  requirements,
  notApplicable,
};
