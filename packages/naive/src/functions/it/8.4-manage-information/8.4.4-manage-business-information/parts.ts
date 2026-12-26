// What 8.4.4's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import type { How, Read } from "../../as-specified.ts";
import { E8_4_4_3, E8_4_4_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const isOneOf = (r: Rec, ...states: readonly string[]): boolean => valuesAt(r.value, "status").some((s) => states.some((x) => x === s));
const models = (read: Read): readonly Rec[] => read(VentureDataModel).filter((r) => !isOneOf(r, "superseded", "retired"));

/** The last three calendar months that are over, such as 2026-q1 for January to March. */
const quarterOver = (today: string): string => { const year = Number(today.slice(0, 4)), n = Math.ceil(Number(today.slice(5, 7)) / 3) - 1; return n ? `${year}-q${n}` : `${year - 1}-q4`; };

export const usageRounds: readonly [Writing, How] = [specOf(writing, E8_4_4_3), {
  title: "Perform internal usage audits",
  parts: {
    [Audit.id]: {
      prompt: "Ask for one round of looking at how the business's information was used. The id ends in the year and the quarter it covers, so 2026-q1 is January to March 2026. Say that the agents' own steps can't be read as records yet, so only the logs of the outside systems are looked at. Do not say what the logs show, because nobody has read them.",
      // A tool that was never connected has no log. One that was closed since still tells how it was used.
      items: (read, f) => [{ about: `information-use-${quarterOver(f.today)}`, from: [[Permission, read(Permission).filter((p) => !isOneOf(p, "drafted"))], [Connection, read(Connection).filter((c) => !isOneOf(c, "declared"))]] }],
    },
    [AuditFinding.id]: {
      prompt: "Ask for the finding on one use of information that went beyond what somebody's work needs.",
      // What a log shows is on no record this activity reads, so nothing here says that a use went too far.
      items: () => [],
    },
  },
}];

/** Whether it holds a kind of record about people. One that does not say is taken as if it were. */
const aboutPeople = (model: Rec): boolean => valuesAt(model.value, "entities[]").some((e) => valuesAt(e, "personal_data")[0] !== false);

export const allowedUses: readonly [Writing, How] = [specOf(writing, E8_4_4_4), {
  title: "Implement and administer business information access",
  parts: {
    [VentureDataModel.id]: {
      prompt: "For each kind of record about people, list what they were told their details would be used for and what allows it. Do not add a use they were never told of.",
      items: (read, f) => models(read).filter(aboutPeople).map((m) => ({ about: m.id, from: [[VentureDataModel, [m]], [Connection, read(Connection).filter((c) => !isOneOf(c, "revoked"))],
        [Policy, read(Policy).filter((p) => !isOneOf(p, "draft", "in-review", "superseded", "retired") && valuesAt(p.value, "effective_from").every((d) => String(d).slice(0, 10) <= f.today.slice(0, 10)))]] })),
      question: "For each kind of record about people, what were they told their details would be used for? For each use, what allows it: their consent, a contract with them, a law, or something else? Leave out any use they were never told of.",
    },
  },
}];
