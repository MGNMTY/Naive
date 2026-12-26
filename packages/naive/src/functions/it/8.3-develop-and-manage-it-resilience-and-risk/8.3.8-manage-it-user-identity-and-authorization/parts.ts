// What 8.3.8's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for and what the model is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_8_5, E8_3_8_8 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const isIn = (r: Rec, field: string, words: readonly string[]): boolean => words.some((w) => r.value[field] === w);
/** The quarter a round belongs to, because this process runs every quarter (./program.ts). */
const quarterOf = (f: Facts): string => `${f.today.slice(0, 4)}-q${Math.ceil(Number(f.today.slice(5, 7)) / 3)}`;
/** The outside systems the business has joined and not left. */
const joined = (read: Read): readonly Rec[] => read(Connection).filter((c) => !isIn(c, "status", ["declared", "revoked"]));
/** The permissions that give a role its rights today. A drafted or a replaced one gives none. */
const inForce = (read: Read): readonly Rec[] => read(Permission).filter((p) => !isIn(p, "status", ["drafted", "superseded"]));
const systemsOf = (p: Rec): readonly string[] => valuesAt(p.value, "tooling.connections").flat().map(String);
/** The list of people with only those who hold a role, or the whole list where nobody is written down with it. */
const holding = (read: Read, role: unknown): readonly Rec[] => read(People).map((r) => {
  const all = (Array.isArray(r.value["people"]) ? r.value["people"] : []) as readonly Readonly<Record<string, unknown>>[], own = all.filter((p) => p["role"] === role);
  return own.length ? { ...r, value: { ...r.value, people: own } } : r;
});

export const accessRounds: readonly [Writing, How] = [specOf(writing, E8_3_8_5), {
  title: "Audit IT user identity and authorization systems",
  parts: {
    [Audit.id]: {
      prompt: "Ask for one round in which every account and right that people and agents hold is gone through one by one. Name the systems and roles it covers. Do not say how the round came out.",
      items: (read, f) => [{ about: `accounts-and-rights-${quarterOf(f)}`, from: [[Permission, inForce(read)], [People, read(People)], [Connection, joined(read)]] }],
    },
    [AuditFinding.id]: {
      prompt: "The role in the inputs may use the one outside system named in tooling, and the business has not joined that system or has left it. Ask for that right to be written down, so that whoever gave it takes it back or says why it stays. Where nobody listed holds the role, say that the right belongs to the role, and name no person.",
      // The records show one kind of right that nobody should hold: one to a system the business does not use. An account
      // somebody kept after they left is on no record today, so it can't be found here.
      items: (read) => {
        const here = joined(read);
        return inForce(read).flatMap((p) => systemsOf(p).filter((id) => !here.some((c) => c.id === id)).map((id): Item => ({ about: `right-of-${p.id}-to-${id}`, from: [[Permission, [{ ...p, value: { ...p.value, tooling: { connections: [id] } } }]], [People, holding(read, p.value["role"])], [Connection, here]] })));
      },
    },
  },
}];

/** What the business runs on a joined system: the items that name it, and those that name none. */
const runsOn = (read: Read, c: Rec): readonly Rec[] => read(ConfigurationItem).filter((i) => !isIn(i, "status", ["proposed", "retired"]) && (i.value["connection"] === undefined || i.value["connection"] === c.id));
/** The rules about access. Where none is filed under security or IT, one may stand under another topic, so all are shown. */
const accessRules = (read: Read): readonly Rec[] => { const all = read(Policy).filter((p) => !isIn(p, "status", ["superseded", "retired"])), own = all.filter((p) => isIn(p, "topic", ["security", "it"])); return own.length ? own : all; };

export const sharedSignIn: readonly [Writing, How] = [specOf(writing, E8_3_8_8), {
  title: "Audit integration of user identity and authorization systems",
  parts: {
    [Audit.id]: {
      prompt: "Ask for one look at how the business's systems share one sign-in, from end to end. Name the systems it covers and the rules about access it is held against. Do not say how the look came out.",
      items: (read, f) => joined(read).length ? [{ about: `shared-sign-in-${quarterOf(f)}`, from: [[Connection, joined(read)], [ConfigurationItem, read(ConfigurationItem).filter((i) => !isIn(i, "status", ["proposed", "retired"]))], [Policy, accessRules(read)]] }] : [],
    },
    [AuditFinding.id]: {
      prompt: "Nobody has written down how people sign in to the joined system in the inputs, which is itself something wrong with it. Ask for that to be written down as a gap, with what somebody could reach through it. Do not say that anybody got in.",
      // Whether a described sign-in is a side door takes a trial of it. A system whose sign-in nobody can describe is a gap already.
      items: (read) => joined(read).filter((c) => c.value["protection"] === undefined || c.value["protection"] === "").map((c) => ({ about: `sign-in-to-${c.id}`, from: [[Connection, [c]], [ConfigurationItem, runsOn(read, c)], [Permission, inForce(read).filter((p) => p.value["tooling"] === undefined || systemsOf(p).includes(c.id))], [Policy, accessRules(read)]] })),
    },
  },
}];
