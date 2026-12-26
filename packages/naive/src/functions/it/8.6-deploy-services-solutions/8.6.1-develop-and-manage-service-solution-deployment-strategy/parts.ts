// What 8.6.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { filled } from "../../accept-writing.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_6_1_3, E8_6_1_4, E8_6_1_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights";
/** Whether a record is in one of these states. One that says no state is taken to be in use. */
const isIn = (r: Rec, ...states: readonly string[]): boolean => r.value["status"] === undefined || states.includes(String(r.value["status"]));

/** The rules in force. Those written for the business's systems come alone where there are any, and else every one, because the rule on changes may stand in another. */
const rulesOnChanges = (read: Read): Item["from"][number] => {
  const all = read(Policy).filter((p) => isIn(p, "approved") && filled(p.value, "rules[].text")), it = all.filter((p) => p.value["topic"] === "it");
  return [Policy, it.length ? it : all];
};
/** Outside systems that neither keep the code nor run the software, by what they are for (../../capability-clusters.json). */
const FOR_SOMETHING_ELSE: readonly unknown[] = ["identity-and-secrets", "messaging-delivery", "money-and-books", "signatures-and-privileged-records", "private-contact-records"];
/** The copies of the system a version passes through: an application or a whole environment that is there and says what it is for. */
const isCopy = (r: Rec): boolean => isIn(r, "active") && ["application", "environment"].includes(String(r.value["kind"])) && ["development", "staging", "production"].includes(String(r.value["environment"]));

export const roadIntoUse: readonly [Writing, How] = [specOf(writing, E8_6_1_3), {
  title: "Define and create deployment procedure workflow",
  parts: {
    [Process.id]: {
      prompt: "Ask for the written steps that take an approved change into use, in the order they are done. Go from copy to copy of the system with the tools in the inputs, and put at least one check before anything reaches the people who use it. Where only the copy they use is listed, say that this is a weakness.",
      items: (read) => {
        const systems = read(Connection).filter((c) => c.value["status"] !== "revoked" && !FOR_SOMETHING_ELSE.includes(c.value["cluster"]));
        return systems.length ? [{ about: "taking-changes-into-use", from: [[Connection, systems], rulesOnChanges(read), [ConfigurationItem, read(ConfigurationItem).filter(isCopy)]] }] : [];
      },
    },
  },
}];

export const standardsForChanges: readonly [Writing, How] = [specOf(writing, E8_6_1_4), {
  title: "Define IT change/release standards",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one set of rules that sorts every change and release into a kind, and says what each kind must have before it goes out. Learn from how the past changes and releases in the inputs went. Treat a service strictly where nobody knows who uses it. Do not set the hours or days in which a change may go out.",
      items: (read) => {
        const services = read(Service).filter((s) => isIn(s, "active"));
        // Only what has ended, or was looked at once it was out, can teach anything. An ended release nobody checked is shown, because that is a lesson too.
        const changes = read(ChangeRequest).filter((c) => filled(c.value, "type") && filled(c.value, "outcome"));
        const releases = read(SoftwareRelease).filter((r) => ["completed", "failed"].includes(String(r.value["status"])) || filled(r.value, "verification"));
        return services.length ? [{ about: "changes-and-releases", from: [[Service, services], [ChangeRequest, changes], [SoftwareRelease, releases]] }] : [];
      },
    },
  },
}];

export const whoApproves: readonly [Writing, How] = [specOf(writing, E8_6_1_5), {
  title: "Assign deployment approval responsibilities",
  parts: {
    [DecisionRights.id]: {
      prompt: "The business keeps one list of who may decide what. Add three kinds of decision to it: letting out a routine change, a risky one and an urgent one. Tell the three apart in the words of the rules in the inputs, and where no rule does, say so in the description. Do not touch the other entries in the list.",
      items: (read) => {
        // A role that may be empty can't say yes, so only the filled ones are shown.
        const team = read(TeamPlan).map((t): Rec => { const roles = t.value["roles"]; return Array.isArray(roles) ? { ...t, value: { ...t.value, roles: roles.filter((r: { readonly status?: unknown }) => r.status === "filled") } } : t; });
        return [{ about: RIGHTS, from: [[DecisionRights, read(DecisionRights)], rulesOnChanges(read), [TeamPlan, team], [Delegation, read(Delegation)]] }];
      },
      question: "Who says yes before a change goes out: a routine one, a risky one, and an urgent one while something is broken? May they decide alone, or do you have the last word, and what has to be true for the yes to count? Where no other role is filled, that is you.",
    },
  },
}];
