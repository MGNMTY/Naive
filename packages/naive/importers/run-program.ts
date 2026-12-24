// Runs one level 3 process's program on a business and prints its trace (B15, EE-340).
//
//   node packages/naive/importers/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <answers.json>] [--answer <wait>@<run>=retry|end|confirm:<person>|reject:<person> [--records <file.json>]] [--json]
//
// In a program that runs once for each record of a type (6.2.2 runs once for each support case), --subject names the
// record by its id, and without it the run is the intake, which makes those records. A subject no record has is refused.
//
// A person starts and answers a process with `naive process` (../src/interfaces/cli/process.ts), which starts runs the same
// way (../src/engine/program/start.ts). This is what the loop starts, and it names waits and runs as the engine does.
//
// The program is found by its process id in packages/naive/src/functions/programs.ts. Every write goes through the door,
// so the router is loaded here. With --fixtures the model is a stand-in that replays saved answers by prompt id (the
// generate and judge tasks' fixtures slot), and cited pages are read from the file's `pages` (a URL not there cannot be
// read); without it the business's configured model answers and cited pages are read over fetch. The run lives on the
// durable engine (D4), so a run that waits on a person prints the wait it is on (end-or-retry/<activity>/<n>) and
// stays open; a later call with --answer <wait>=retry|end completes that wait and the run carries on from its journal.
// A person task waits on confirm/<task>/<n>, answered --answer <wait>@<run>=confirm:<person> or reject:<person>. A yes
// speaks for one record. When the run asks about several, --records names what the person says of each, by its id:
// { "<id>": { "answer": "confirm" | "reject", "fill": { "<field>": <value> }, "why": "<words>" } }.
//
// A run whose workflow finished records itself in the business's run log under its program key, `<function>/<process>`
// (B15 section 9): done when every activity is met, incomplete when nothing failed and records it needs are missing, and
// failed when a person ended it or for a program with no activity written yet, which did nothing. The line names the activities
// met (`steps`) and the program version. A run that waits on a person records nothing, stays open and exits 5, and so
// does a start while another process holds the run's claim: the loop (packages/naive/src/engine/loop.ts) reads 5 as a
// run already under way. A workflow that naive blocked names is refused before anything runs or is asked. Exit 0 is a done run, 1 a failed one and 4 an incomplete one.

import { Effect } from "effect";
import { CannotRun } from "../src/core/effect/errors.ts";
import { readJson } from "../src/core/effect/fs.ts";
import { out } from "../src/core/effect/print.ts";
import { runMain } from "../src/core/effect/run.ts";
import { allPrograms } from "../src/functions/programs.ts";
import { functionOf, versionOf, type RunTrace, type Said, type WaitAnswer } from "../src/engine/program/run.ts";
import { codeOf, startRun, type SavedAnswers } from "../src/engine/program/start.ts";
import "../src/router/router.ts";

/**
 * A person's answer as typed: `retry` or `end` at an end-or-retry wait, `confirm:<person>` or `reject:<person>` at a
 * person task's wait (`confirm/<task>/<n>`). Null when it is neither. Pure.
 */
export const answerOf = (at: string, said: string | undefined, records?: Readonly<Record<string, Said>>): WaitAnswer | null => {
  const [wait, run] = at.split("@");
  if (!wait || !run) return null;
  if (said === "retry" || said === "end") return { run, wait, answer: said };
  const [word, by] = said?.split(":") ?? [];
  return (word === "confirm" || word === "reject") && by ? { run, wait, answer: word, by, ...(records ? { records } : {}) } : null;
};

/** One trace as lines a person reads. Pure. */
export const traceText = (t: RunTrace): string => [
  `program ${t.process}, version ${t.version}`,
  ...t.lines.map((l) => l.task
    ? `  ${l.task} ${l.step ?? ""} ${l.op ?? ""}${l.by ? ` (${l.by})` : ""}${l.node ? ` ${l.node}${l.before || l.after ? `: ${l.before ?? "?"} to ${l.after ?? "?"}` : ""}` : ""}. ${l.note}`.replace(/ {2,}/g, " ").replace(/^ /, "  ")
    : `${l.activity} ${l.state}: ${l.note}`),
  `${t.outcome}: ${t.why}${t.waitsOn ? ` (--answer ${t.waitsOn}@${t.run}=${t.waitsOn.startsWith("confirm/") ? "confirm:<person>|reject:<person>" : "retry|end"})` : ""}`,
  ...(t.grade === "lower" ? [`graded lower: ${(t.lowered ?? []).join("; ")}`] : []),
].join("\n");

const main = Effect.gen(function* () {
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const [dir, id] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1]?.startsWith("--") && args[i - 1] !== "--json"));
  if (!dir || !id) return yield* new CannotRun({ message: "usage: node packages/naive/importers/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <file>] [--answer <wait>@<run>=retry|end|confirm:<person>|reject:<person> [--records <file.json>]] [--json]" });
  const p = allPrograms.find((x) => x.id === id);
  if (!p) return yield* new CannotRun({ message: `no program ${id}: a program belongs to a level 3 process, such as 6.2.2` });
  const fixtures = flag("--fixtures");
  const given = flag("--answer");
  const [wait, said] = given?.split("=") ?? [];
  const named = flag("--records");
  const records = named ? (yield* readJson(named)) as Record<string, Said> : undefined;
  const answer = wait ? answerOf(wait, said, records) ?? undefined : undefined;
  if (given !== undefined && !answer) return yield* new CannotRun({ message: `--answer takes <wait>@<run>=retry|end, or <wait>@<run>=confirm:<person>|reject:<person> at a person task, as a waiting run prints it; got ${given}` });
  const ran = yield* startRun(p, dir, { subject: flag("--subject"), answer, ...(fixtures ? { saved: (yield* readJson(fixtures)) as SavedAnswers } : {}) });
  process.exitCode = codeOf(ran);
  if (ran.kind === "under-way") return yield* out(`${p.id}: ${ran.why}. It is already under way, so nothing was started or recorded.`);
  const { trace, recorded } = ran, json = args.includes("--json");
  yield* out(json ? JSON.stringify(trace, null, 2) : traceText(trace));
  if (!recorded || json) return;
  yield* out(`recorded ${recorded.workflow} ${recorded.outcome} at ${recorded.at} (program version ${versionOf(p)})`);
  if (recorded.outcome === "incomplete") return yield* out(`Nothing failed. It goes on when one of these is written: ${(recorded.waits_for ?? []).join(", ")}.`);
  if (recorded.outcome !== "done" && !Object.keys(p.activities).length) yield* out(`${functionOf(p)}/${p.id} has no activity written yet (row B6), so its run did nothing and is recorded failed.`);
});

if (import.meta.url === `file://${process.argv[1]}`) runMain(main);
