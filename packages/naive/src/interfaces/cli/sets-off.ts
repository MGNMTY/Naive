// What one action sets off, on the terminal (EE-484, docs/master/B15-programs/what-an-action-sets-off.md): the query of
// ../../engine/action-effects.ts for the shipped programs over an empty store, where no record exists and no program has
// run, and the two controls of ../../engine/action-controls.ts over the programs as written: the most runs the action
// starts in any store against the cap, and the started programs that write one record type with no order between them.
// For a write it also says what each element that reads the record type is owed (./changed-inputs.ts, EE-620).
//
//   naive sets-off <function>/<process> | --write <record type> [--json]

import { Effect } from "effect";
import { asWritten, typeOfPlace } from "../../checks/check-programs.ts";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { runMain } from "../../core/effect/run.ts";
import { controlLines, controlsOf, readFanOut } from "../../engine/action-controls.ts";
import { documentSections, lines, personPrograms, setsOff, type Action, type World } from "../../engine/action-effects.ts";
import { catalog } from "../../engine/documents.ts";
import { buildGraph, shippedInput } from "../../engine/element-graph.ts";
import { pcfElements } from "../../functions/metamodel/pcf-elements.ts";
import { allPrograms } from "../../functions/programs.ts";
import { routes } from "../../records/routes/routes.ts";
import { changedInputs, changedLines } from "./changed-inputs.ts";

const USAGE = "usage: naive sets-off <function>/<process> | --write <record type> [--json]";

const program: Effect.Effect<void, NaiveError, "kernel/Files"> = Effect.gen(function* () {
  const args = process.argv.slice(2), json = args.includes("--json"), rest = args.filter((a) => a !== "--json");
  const action: Action | null = rest.length === 2 && rest[0] === "--write" ? { kind: "write", record: rest[1]! } : rest.length === 1 && !rest[0]!.startsWith("--") ? { kind: "start", program: rest[0]! } : null;
  if (!action) return yield* new CannotRun({ message: USAGE });
  const input = yield* shippedInput();
  if (action.kind === "start" && !input.workflows.some((w) => `${w.function}/${w.id}` === action.program)) return yield* new CannotRun({ message: `no program ${action.program}: name one as <function>/<process>, such as strategy/1.1.1` });
  const world: World = { graph: buildGraph({ ...input, roles: [], documents: {} }), documents: documentSections(catalog()), person: personPrograms(input.workflows), existing: new Set(), ran: new Set() };
  const answer = setsOff(world, action);
  // A program module is named by its process alone, so the function in front is dropped.
  const table = routes(), written = asWritten(allPrograms, (place) => typeOfPlace(table, place));
  const controls = controlsOf(written, yield* readFanOut(), action.kind === "start" ? { kind: "start", program: action.program.slice(action.program.indexOf("/") + 1) } : action);
  const inputs = action.kind === "write" ? changedInputs(pcfElements, action.record) : null;
  console.log(json ? JSON.stringify({ ...answer, fan_out: controls.fan_out, unordered: controls.unordered, ...(inputs ? { inputs } : {}) }, null, 2) : [...lines(answer), ...controlLines(controls), ...(inputs ? changedLines(inputs) : [])].join("\n"));
});
await runMain(program);
