// What each input says its element does when the record it read gets a new version, counted.
//   node packages/naive/src/checks/check-inputs-on-change.ts [--json]
//
// EE-543 asks every input to say beside itself what its element does when the input is changed. The proposed shape is
// `changed` on an input (../functions/metamodel/element.ts, InputOnChange): raise it at the next phase gate, run again
// at once, or leave it alone. This check reads every input an element's own inputs slot states, declared, proposed or
// verified, and counts the ones that state nothing. An input a rule works out is not counted, because its element
// states none.
//
// It fails when:
//   - an input states an answer that is not one of the three;
//   - the count of inputs that state nothing is above the baseline below, once an element can state an answer.
//
// It does not fail a higher count today. The proposal is not built, so Input has no `changed` field and no element can
// lower the count; a baseline nobody can lower would refuse every pull request that fills an element's inputs. So the
// count is reported, as check-record-obligations.ts reports the retention period no field holds yet. From the change
// that puts `changed` on Input the baseline is held and may only shrink (EE-409).
//
// What it does not prove: that an answer an input states is the right one for that input.

import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import { Input, ON_CHANGE, valueOf, type Element, type InputOnChange, type OnChange } from "../functions/metamodel/element.ts";

/** The inputs that stated nothing when this check started (2026-12-26). It may only shrink once an element can state an answer. */
export const BASELINE = 6276;

/** The inputs an element's own inputs slot states: declared, proposed or verified. A hole or a rule states none. Pure. */
export const statedInputs = (e: Element): readonly InputOnChange[] => valueOf(e.inputs) ?? [];

export type Counts = { readonly elements: number; readonly inputs: number; readonly unstated: number } & Readonly<Record<OnChange, number>>;

/** How many elements state inputs, how many inputs they state, how many state nothing, and how many give each answer. Pure. */
export function countsOf(elements: readonly Element[]): Counts {
  const all = elements.map(statedInputs).filter((i) => i.length > 0);
  const inputs = all.flat();
  const giving = (a: OnChange) => inputs.filter((i) => i.changed === a).length;
  return {
    elements: all.length, inputs: inputs.length, unstated: inputs.filter((i) => i.changed === undefined).length,
    "raise-at-gate": giving("raise-at-gate"), "run-again": giving("run-again"), leave: giving("leave"),
  };
}

/** Every input that states an answer outside the three, by element and record type. Pure. */
export const unknownAnswers = (elements: readonly Element[]): readonly string[] => elements.flatMap((e) =>
  statedInputs(e).flatMap((i) => i.changed === undefined || (ON_CHANGE as readonly string[]).includes(i.changed) ? []
    : [`${e.id}: the input ${i.record.id} states ${JSON.stringify(i.changed)}, which is not one of ${ON_CHANGE.join(", ")}`]));

/** Whether an element can state an answer: Input carries `changed`. Until it does the count cannot be lowered. */
export const STATABLE: boolean = Object.hasOwn(Input.fields, "changed");

/** The count above the baseline, as a failure once an element can state an answer and as nothing before. Pure. */
export const over = (unstated: number, baseline: number, statable: boolean): readonly string[] =>
  statable && unstated > baseline
    ? [`${unstated} inputs state nothing about a changed record, over the baseline of ${baseline}; say on each new input what its element does when the record changes`]
    : [];

/** The whole report, as this check reads the repository. */
export const checkInputsOnChange = Effect.fn("checkInputsOnChange")(function* () {
  const { pcfElements } = yield* Effect.tryPromise({
    try: () => import("../functions/metamodel/pcf-elements.ts"),
    catch: (e) => new CannotRun({ message: `pcf-elements.ts: ${String(e)}` }),
  });
  const counts = countsOf(pcfElements);
  return { counts, baseline: BASELINE, statable: STATABLE, failures: [...unknownAnswers(pcfElements), ...over(counts.unstated, BASELINE, STATABLE)] };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  runMain(checkInputsOnChange().pipe(Effect.map((out) => {
    const c = out.counts;
    if (argv.includes("--json")) console.log(JSON.stringify(out, null, 2));
    for (const f of out.failures) console.log(`FAIL ${f}`);
    if (!argv.includes("--json")) {
      if (!out.statable && c.unstated !== out.baseline) console.log(`the count was ${out.baseline} when this check started; it is reported and not held until an input can state an answer`);
      console.log(`${c.inputs} inputs on ${c.elements} elements; ${c.unstated} state nothing about a changed record (${c["raise-at-gate"]} raise at the gate, ${c["run-again"]} run again, ${c.leave} leave)`);
    }
    if (out.failures.length > 0) process.exitCode = 1;
  })));
}
