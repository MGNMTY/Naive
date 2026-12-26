// What 8.4.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_4_1_2, E8_4_1_3 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights";
/** What a field says, as words. Nothing where the record does not say. */
const says = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).filter((x): x is string => typeof x === "string" && x !== "");
/** The records whose state is one of these. A record that names no state counts as in use. */
const inState = (rs: readonly Rec[], ...states: readonly string[]): readonly Rec[] => rs.filter((r) => says(r, "status").every((s) => states.includes(s)));
const models = (read: Read): Item["from"][number] => [VentureDataModel, inState(read(VentureDataModel), "draft", "in-review", "approved")];

export const dataRights: readonly [Writing, How] = [specOf(writing, E8_4_1_2), {
  title: "Establish data, information, and analytic governance",
  parts: {
    [DecisionRights.id]: {
      prompt: "The business keeps one list of who may decide what. Add to it one line for each sort of decision about data: what a term means, who may see a record, how long it is kept, whether records about people may be put to a new use, and what a model may be trained on. Do not change a line about anything else.",
      items: (read) => [{ about: RIGHTS, from: [[DecisionRights, read(DecisionRights)], models(read), [People, read(People)]] }],
      question: "For each of these decisions about your records, which one role has the last word? May they decide alone, and when must they come to you first?",
    },
  },
}];

/** Whether somebody asks to see or use records. Asking for a laptop or for access to end is another matter. */
const asksForData = (r: Rec): boolean => says(r, "kind").some((k) => k === "access" || k === "information") && !says(r, "access_action").includes("remove");
/** The rules in force on the day. */
const rules = (read: Read, f: Facts): Item["from"][number] => [Policy, inState(read(Policy), "approved").filter((p) => says(p, "effective_from").every((d) => d.slice(0, 10) <= f.today.slice(0, 10)))];
const questionOn = (r: Rec): string => `data-use-${r.id}`;
const dataRequests = (read: Read): readonly Rec[] => read(ServiceRequest).filter((r) => asksForData(r) && !says(r, "status").includes("cancelled"));

export const dataRequestAnswers: readonly [Writing, How] = [specOf(writing, E8_4_1_3), {
  title: "Access IT data/analytic capabilities",
  parts: {
    [DecisionRecord.id]: {
      prompt: "Somebody asked to see or analyze records. Set out the question a person answers: may they use these records for this purpose? Give what speaks for it and against it. Treat a record nobody has graded as secret and as being about people. Do not answer the question.",
      // Whether a rule already settles a request is written in words that code can't weigh, so each one goes to a person with
      // the rules beside it. One that was answered without a question gets none afterwards.
      items: (read, f) => dataRequests(read).filter((r) => says(r, "status").includes("submitted") || (f.records.get(placeOf(DecisionRecord)) ?? []).some((d) => d.id === questionOn(r)))
        .map((r) => ({ about: questionOn(r), from: [[ServiceRequest, [r]], models(read), rules(read, f)] })),
      question: "May these records be used for this purpose? If only within limits, write the limits out.",
      yes: () => ({ status: "decided" }),
    },
    [ServiceRequest.id]: {
      prompt: "Somebody asked to see or analyze records, and a person answers them. Name who opens the access after a yes, or tells the asker after a no. Do not say which answer it will be.",
      items: (read, f) => dataRequests(read).map((r) => ({ about: r.id, from: [[ServiceRequest, [r]], rules(read, f)] })),
      question: "What is the last day these records may be used? Any copies go after that day. If your answer to the request was no, give today's date, and the request is turned down.",
      // A refused request ends on the day of the refusal, so a last day that is not after today is a no.
      yes: (r, f) => ({ status: says(r, "access_ends").some((d) => d.slice(0, 10) > f.today.slice(0, 10)) ? "approved" : "rejected" }),
    },
  },
}];
