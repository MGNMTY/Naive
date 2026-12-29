// The two ways a Human Capital activity asks. A record another function owns is asked for with a request, named after the
// record wanted and which one it is, never after who asks: another activity that wants the same record joins the request.
// What only the founder decides is put to them as an open question: Naive words the options and never the answer.
import type { ElementId } from "../../core/element-id.ts";
import { requestIdFor } from "../../engine/program/import.ts";
import type { Activity } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { type Given, type Reads, writesOneRecord } from "./writes-one-record.ts";

type From = readonly [Reads, ...Reads[]];
const TO_WHOM = "Write for the person who has to act on it. Use plain, whole sentences. Say only what the records shown say: name no figure, name or date that is not in them, and where one is missing, say that it is missing.";

/** Asks the function that owns a record type for one. `which` is what the wanted record is to be called, fixed or worked out from the inputs, so the record that comes under that name answers the request (EE-609). Where another process asks for the type about a record of the same type, `about` is the type it is about here, and `which` that record's id with a word for this want. */
export const asksFor = (element: ElementId, ask: { readonly title: string; readonly wants: RecordHandle; readonly which: string | ((_g: Given) => string); readonly about?: RecordHandle; readonly from: From; readonly told: string }): Activity => {
  const { which } = ask, type = ask.about ?? ask.wants;
  return writesOneRecord<Request>(element.split(".").length === 3 ? `${element}.N1` : element, {
    title: ask.title, writes: Request, named: requestIdFor(ask.wants, { type, id: typeof which === "string" ? which : "" }), from: ask.from,
    settled: (g) => ({ id: requestIdFor(ask.wants, { type, id: typeof which === "string" ? which : which(g) }), wants: ask.wants.id, from: element, status: "requested", basis: [...g.routes], raised: g.today }),
    renews: ["basis"], raised: true,
    worded: { fields: ["about"], told: `${ask.told}\n${TO_WHOM}` },
    open: (r) => r.status === "requested",
  });
};

/** Puts a question to the founder, with the options worded and no answer. */
export const asksTheFounder = (element: ElementId, ask: { readonly title: string; readonly id: string; readonly question: string; readonly from: From; readonly told: string }): Activity => writesOneRecord<DecisionRecord>(element, {
  title: ask.title, writes: DecisionRecord, named: ask.id, from: ask.from,
  settled: () => ({ id: ask.id, question: ask.question, status: "open" }),
  worded: { fields: ["options"], told: `${ask.told}\nWrite two to four options in \`options\`. Each is one thing the founder could choose, whole in itself, with what it would cost or ask of them where the records say so. Favor none, and do not say which to take. Give each option two or three short sentences, and say a thing is missing only where the founder needs it to choose, and once.\n${TO_WHOM}` },
  open: (d) => d.status === "open",
});
