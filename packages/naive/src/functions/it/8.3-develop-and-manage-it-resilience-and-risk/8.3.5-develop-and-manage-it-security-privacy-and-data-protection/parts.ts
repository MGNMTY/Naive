// What 8.3.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { filled } from "../../accept-writing.ts";
import type { How, Read } from "../../as-specified.ts";
import { E8_3_5_4, E8_3_5_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const isIn = (r: Rec, field: string, words: readonly string[]): boolean => words.some((w) => r.value[field] === w);

/** The places where data sits that the business would not show to a stranger. One that does not say how secret it is may hold the most secret kind. */
const secretStores = (read: Read): readonly Rec[] => read(ConfigurationItem).filter((s) => isIn(s, "kind", ["data-store", "device", "account"]) && !isIn(s, "status", ["proposed", "retired"]) && !isIn(s, "data_class", ["public"]));

export const dataSafeguards: readonly [Writing, How] = [specOf(writing, E8_3_5_4), {
  title: "Review and monitor physical and logical IT data security measures",
  parts: {
    [ControlTest.id]: {
      prompt: "Ask for a trial of the one safeguard in the inputs: whether it keeps the wrong people away from the business's data. Say which keys and roles in the inputs it should cover, and what has to be read to see whether it does. Say so where nothing it leaves behind can be read. If it guards something other than data, say that instead. Do not say how the trial came out.",
      items: (read) => read(Control).filter((c) => !isIn(c, "status", ["proposed", "retired"])).map((c) => ({ about: `keeping-data-safe-${c.id}`, from: [[Control, [c]],
        [Permission, read(Permission).filter((p) => !isIn(p, "status", ["drafted", "superseded"]))], [AccessGrant, read(AccessGrant).filter((g) => !isIn(g, "status", ["proposed", "retired"]) && !filled(g.value, "returned.date"))]] })),
    },
    [ConfigurationItem.id]: {
      prompt: "Say how what is kept in this one place is scrambled.",
      items: (read) => secretStores(read).map((s) => ({ about: s.id, from: [[ConfigurationItem, [s]]] })),
      question: "Open the settings of each of these places. Is what it holds scrambled while it is stored there, and while it is sent? If it is not scrambled at all, say that.",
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
      items: (read) => applications(read).map((a) => ({ about: `security-of-${a.id}`, on: { type: ConfigurationItem, id: a.id }, from: [[ConfigurationItem, [a]], [Control, protections(read, a)], [Connection, reachedAt(read, a)]] })),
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
