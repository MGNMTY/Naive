// What each element that reads a record type says about a new version of it (EE-620), for `naive sets-off --write`. It
// reads the elements as written and no business's store, so each one is taken to have read an earlier version of one record of the type. It says
// what is owed and starts nothing: raising an item at a gate and starting the run are not built (B2).

import { elementId, type ElementId } from "../../core/element-id.ts";
import { valueOf, type Element, type Input, type OnChange } from "../../functions/metamodel/element.ts";
import { owedOnChange, type Owed } from "../../functions/metamodel/record-changed.ts";

/** One element's input on the record type: the answer it states, or null when it states none, and what it is owed. */
export type ChangedInput = { readonly element: ElementId; readonly states: OnChange | null; readonly owed: Owed["_tag"] };

const readersOf = (elements: readonly Element[], record: string): readonly { readonly element: ElementId; readonly input: Input }[] =>
  elements.flatMap((e) => (valueOf(e.inputs) ?? []).filter((i) => i.record.id === record).map((input) => ({ element: elementId(e.id), input })));

/** What every element that reads this record type is owed when a person writes a new version of it. Pure. */
export const changedInputs = (elements: readonly Element[], record: string): readonly ChangedInput[] => {
  const readers = readersOf(elements, record);
  const owed = owedOnChange({ record, id: "a record", version: 2, by: { person: "a person" } }, readers.map((r) => ({ ...r, read: 1, approved: false })));
  return readers.map((r, i) => ({ element: r.element, states: r.input.changed ?? null, owed: owed[i]!._tag }));
};

/** The answers as lines a person reads: the counts, then each element that states an answer. Pure. */
export const changedLines = (inputs: readonly ChangedInput[]): readonly string[] => {
  const count = (tag: Owed["_tag"]) => inputs.filter((i) => i.owed === tag).length;
  return [
    `Element inputs that read it (${inputs.length}): ${count("RaiseAtGate")} say raise it at the next phase gate (${inputs.filter((i) => i.states === null).length} by default, because they state nothing), ${count("RunAgain")} say run again, ${count("LeftAlone")} say leave it. Nothing raises it or starts a run yet`,
    ...inputs.flatMap((i) => i.states === null ? [] : [`  ${i.element} says ${i.states}`]),
  ];
};
