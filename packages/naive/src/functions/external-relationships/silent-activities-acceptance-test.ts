// What each silent activity should write (silent-activities.ts), asked of the function's own programs. Red until a person
// agrees the specification and the programs are written.
//   node packages/naive/src/functions/external-relationships/silent-activities-acceptance-test.ts
//
// An activity is built when it leaves exactly the records its case has, word for word, whatever state its inputs are in,
// leaves alone what a person has answered, writes nothing else, and its element names every input it reads.
// silent-activities-for-tests.ts says what of a run is real.

import { expect, finish, problemsOf } from "./silent-activities-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";

const named = (id: string): ReadonlySet<string> => {
  const e = elements.find((x) => x.id === id);
  const inputs = e && "value" in e.inputs && Array.isArray(e.inputs.value) ? e.inputs.value as readonly { readonly record: { readonly id: string; readonly owed?: string } }[] : [];
  const controls = e && "value" in e.controls && Array.isArray(e.controls.value) ? e.controls.value as readonly { readonly ref: { readonly id: string } }[] : [];
  return new Set([...inputs.map((i) => i.record.owed === "decision" ? "decision-record" : i.record.id), ...controls.map((c) => c.ref.id)]);
};
for (const s of SPECIFIED) expect(`${s.activity} leaves ${s.writes.map((w) => w.wants ? `a request for ${w.wants}` : `an open ${w.record.id}`).join(" and ")}, and nothing else`, [
  ...await problemsOf(programs, s),
  ...s.inputs.filter((i) => !named(s.activity).has(i.record.id)).map((i) => `its element does not name ${i.record.id}, which it reads`),
]);
finish();
