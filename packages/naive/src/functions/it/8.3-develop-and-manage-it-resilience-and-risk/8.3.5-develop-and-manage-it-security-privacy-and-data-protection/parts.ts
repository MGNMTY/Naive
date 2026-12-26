// What 8.3.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
//
// 8.3.5.4 is not built: ./program.ts says why.
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import type { How, Read } from "../../as-specified.ts";
import { E8_3_5_2, E8_3_5_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights", GOVERNANCE = "security-and-privacy-governance", LOOSENING = "security-loosening";
const isIn = (r: Rec, field: string, words: readonly string[]): boolean => words.some((w) => r.value[field] === w);

/** The rules on security and privacy. Where none is filed under those topics, one may stand under another, so all are shown. */
const securityRules = (read: Read): readonly Rec[] => {
  const all = read(Policy).filter((p) => !isIn(p, "status", ["superseded", "retired"])), own = all.filter((p) => isIn(p, "topic", ["security", "privacy"]));
  return own.length ? own : all;
};

export const governance: readonly [Writing, How] = [specOf(writing, E8_3_5_2), {
  title: "Create IT security, privacy, and data protection risk governance",
  parts: {
    [DecisionRecord.id]: {
      prompt: "The founder has to choose who answers for security and privacy, and who checks that person. Set out the ways that fit the people in the inputs, and what the duties and rules on security and privacy say for and against each. Leave aside duties and rules about anything else. Do not choose.",
      items: (read) => [{ about: GOVERNANCE, from: [[People, read(People)], [Obligation, read(Obligation).filter((o) => !isIn(o, "status", ["not-applicable"]))], [Policy, securityRules(read)]] }],
      question: "Who answers for keeping your systems and the data you hold about people safe, and who checks them? If nobody else is there to check, say so.",
      yes: () => ({ status: "decided" }),
    },
    [DecisionRights.id]: {
      prompt: `Set out two entries of the list of who may decide what: living with a known security risk, and loosening a safeguard. Use the entry that is there already where there is one, and leave every other entry out. In decision, write ${GOVERNANCE}, the id of the decision these entries follow.`,
      items: (read) => [{ about: RIGHTS, from: [[DecisionRights, read(DecisionRights)], [People, read(People)]] }],
      question: "Who may decide to live with a known security risk, and who may switch a safeguard off? How large may the risk be, or how long may the safeguard be off, before it goes to somebody higher?",
      refuse: (d) => {
        const lines = Array.isArray(d["classes"]) ? d["classes"] as readonly Readonly<Record<string, unknown>>[] : [];
        return lines.some((c) => c["id"] === LOOSENING && String(c["owner"]).endsWith("-agent") && (c["level"] === "decide" || c["level"] === "decide-inform")) ? `${LOOSENING} lets an agent decide, and an agent never loosens a safeguard by itself` : null;
      },
    },
  },
}];

const applications = (read: Read): readonly Rec[] => read(ConfigurationItem).filter((a) => a.value["kind"] === "application" && !isIn(a, "status", ["proposed", "retired"]));
/**
 * The protections of one application. One that is enforced in a listed application belongs to that one alone. Any other,
 * such as a sign-in kept in a separate directory, may protect them all.
 */
const protections = (read: Read, app: Rec): readonly Rec[] => read(Control).filter((c) => {
  const at = c.value["connection"], home = at === undefined ? [] : applications(read).filter((a) => a.value["connection"] === at);
  return !isIn(c, "status", ["proposed", "retired"]) && (!home.length || home.some((a) => a.id === app.id));
});
/** The outside systems an application is reached at: the one it names, or all of them where it names none. */
const reachedAt = (read: Read, app: Rec): readonly Rec[] => read(Connection).filter((c) => !isIn(c, "status", ["revoked"]) && (app.value["connection"] === undefined || app.value["connection"] === c.id));

export const applicationSecurity: readonly [Writing, How] = [specOf(writing, E8_3_5_5), {
  title: "Review and monitor application security controls",
  parts: {
    [Audit.id]: {
      prompt: "Ask for a security look at the one application in the inputs. Say which version and which outside addresses it covers, and which protections it has to show are working. Do not say how the look came out, because nobody has looked yet.",
      items: (read) => applications(read).map((a) => ({ about: `security-of-${a.id}`, from: [[ConfigurationItem, [a]], [Control, protections(read, a)], [Connection, reachedAt(read, a)]] })),
    },
    [ControlTest.id]: {
      prompt: "Ask for a trial of the one protection in the inputs, on the one application in the inputs. Say what it should stop and how somebody could try to get past it. Do not say whether it holds.",
      items: (read) => applications(read).flatMap((a) => protections(read, a).map((c) => ({ about: `${c.id}-on-${a.id}`, from: [[Control, [c]], [ConfigurationItem, [a]]] }))),
    },
    [AuditFinding.id]: {
      prompt: "Ask for the weakness that was found to be written down, with what an attacker could do with it here. Do not name a weakness that the inputs do not show.",
      // None of the three inputs says how a trial came out, so nothing here can show a weakness. Guessing one would accuse
      // an application of a fault nobody has seen. Not built: reading the trials that were asked for.
      items: () => [],
    },
  },
}];
