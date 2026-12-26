// Whether the acceptance tests of what IT's activities write (./run-writing-for-tests.ts) can tell a right build from a wrong one.
//   node packages/naive/src/functions/it/run-writing-test.ts                  every activity
//   node packages/naive/src/functions/it/run-writing-test.ts 8.3              the activities under 8.3
//
// Each activity is built from its own specification and run. The build to the letter has to be accepted. Then it is built
// again with each of the nine faults of ./built-to-writing-for-tests.ts, one at a time, and every one has to be refused. A fault an
// activity can't have, such as making up a person's field where a person says nothing, is counted and not run. The
// activities are shared out over the machine's cores, since each one runs dozens of times.
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { lacks } from "./accept-writing.ts";
import { builtFrom, canDo, elementFor, type Fault, WRONG } from "./built-to-writing-for-tests.ts";
import { wrongsOf } from "./run-writing-for-tests.ts";
import { WRITING } from "./what-it-writes.ts";

type Tally = { readonly can: number; readonly ran: number; readonly guard: number };
type Told = { readonly bad: readonly string[]; readonly tally: Readonly<Record<Fault, Tally>> };
const faults = Object.keys(WRONG) as Fault[];

/** Builds one activity right and in each wrong way, and says which verdicts were not the ones they should be. */
const judge = async (s: (typeof specs)[number]): Promise<Told> => {
  const bad: string[] = [], right = await wrongsOf(s, builtFrom(s));
  if (right.length) bad.push(`${s.activity}: an activity built to the letter is refused: ${right.join("; ")}`);
  const tally = {} as Record<Fault, Tally>;
  for (const fault of faults) {
    if (!canDo(fault, s)) { tally[fault] = { can: 0, ran: 0, guard: 0 }; continue; }
    const a = builtFrom(s, fault), ran = (await wrongsOf(s, a, false)).length > 0;
    // One that finds nothing to work on leaves nothing wrong behind, and its entry guard is still wrong.
    const guard = !ran && lacks(s, elementFor(s), a).length > 0;
    if (!ran && !guard) bad.push(`${s.activity}: a build is accepted though ${WRONG[fault]}`);
    tally[fault] = { can: 1, ran: ran ? 1 : 0, guard: guard ? 1 : 0 };
  }
  return { bad, tally };
};

const under = isMainThread ? process.argv[2] : undefined;
const specs = WRITING.flatMap((p) => p.writes).filter((s) => under === undefined || s.activity === under || s.activity.startsWith(`${under}.`));

if (!isMainThread) {
  for (const id of workerData as readonly string[]) parentPort!.postMessage(await judge(specs.find((s) => s.activity === id)!));
} else {
  const cores = Math.max(1, Math.min(availableParallelism(), specs.length)), told: Told[] = [], bad: string[] = [];
  if (specs.length === 0) bad.push(`no activity under ${under ?? "IT"} is specified`);
  await Promise.all(Array.from({ length: specs.length ? cores : 0 }, (_, n) => new Promise<void>((done) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: specs.filter((_s, i) => i % cores === n).map((s) => s.activity) });
    worker.on("message", (t: Told) => told.push(t));
    worker.on("error", (e) => bad.push(`the run broke off: ${e.message}`));
    worker.on("exit", () => done());
  })));
  if (told.length !== specs.length) bad.push(`${specs.length - told.length} of ${specs.length} activities were not judged`);
  bad.push(...told.flatMap((t) => t.bad).toSorted());

  for (const b of bad) console.log(`FAIL  ${b}`);
  console.log(`${bad.length ? "FAIL" : "pass"}  ${specs.length} IT activities ${bad.length ? "were built to their specification, and with" : "built to their specification are accepted, and refused with"} any one of ${faults.length} faults`);
  for (const f of faults) {
    const sum = (k: keyof Tally): number => told.reduce((n, t) => n + t.tally[f][k], 0), can = sum("can");
    console.log(`      ${f}: ${sum("ran") + sum("guard")} of ${can} refused${sum("guard") ? `, ${sum("guard")} by the entry guard alone` : ""}${can < specs.length ? `; ${specs.length - can} can't do it` : ""}`);
  }
  if (bad.length) process.exitCode = 1;
}
