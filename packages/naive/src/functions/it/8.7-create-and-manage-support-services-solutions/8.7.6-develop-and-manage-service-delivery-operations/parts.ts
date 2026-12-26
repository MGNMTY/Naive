// What 8.7.6's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_7_6_3, E8_7_6_7 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { asked, inUse, lastDayOf, linked, monthAfter, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

export const whatGivesWay: readonly [Writing, How] = [specOf(writing, E8_7_6_3), {
  title: "Manage service delivery workloads",
  parts: {
    [DecisionRecord.id]: {
      named: ["what-gives-way-"],
      prompt: "Hold the work the services will bring next month against the hours people have and what the systems can carry. Where nobody has counted the work, say so and leave the amount to whoever answers for the services. Set out what could give way, what each choice frees and what is lost by it. Do not choose.",
      // Asked for the month ahead, while there is still time to act on the answer. Its last useful day is the last one before that month.
      items: (read, f) => {
        const services = read(Service).filter(inUse);
        return services.length ? [{
          about: `what-gives-way-${monthAfter(f.today)}`, settled: { due: `${lastDayOf(f.today.slice(0, 7))}T17:00:00.000Z` },
          from: [[Service, services], [People, read(People)], [ServiceRequest, read(ServiceRequest).filter(asked)], [ConfigurationItem, read(ConfigurationItem).filter(inUse)]],
        }] : [];
      },
      question: "Is there more work next month than there are hours for it? If so, what do you move, put off, hand to an agent, pay somebody for or turn away? If it all fits, say that nothing gives way.",
      yes: () => ({ status: "decided" }),
    },
  },
}];

/** Whether a system is not what was agreed: nothing was agreed, or the version in use is another one or not written down. */
const strays = (system: Rec): boolean => { const agreed = wordsAt(system, "baseline.version")[0]; return agreed === undefined || wordsAt(system, "version")[0] !== agreed; };
/** Whether nobody has written down what an outside tool may read or change. */
const reachUnknown = (tool: Rec): boolean => !wordsAt(tool, "access.reads[].scope").length && !wordsAt(tool, "access.writes[].scope").length;
/** Whether the rules of a policy bind today. */
const binds = (p: Rec): boolean => stands(p) && !["draft", "in-review"].includes(String(p.value["status"]));

export const weakSpots: readonly [Writing, How] = [specOf(writing, E8_7_6_7), {
  title: "Monitor IT infrastructure security",
  parts: {
    [AuditFinding.id]: {
      prompt: "This system or outside tool is not what was agreed, or nobody wrote down what was agreed. Say what was found, which rule or setting it departs from, what could get out and what could stop. Use only the rules that are about keeping systems safe. Do not say how serious it is.",
      items: (read) => {
        // What is inside an application, its libraries included, is looked at when that application is gone through.
        const systems = read(ConfigurationItem).filter((s) => inUse(s) && s.value["kind"] !== "dependency"), tools = read(Connection).filter(stands), rules = read(Policy).filter(binds);
        const behind = (system: Rec, tool: Rec): boolean => linked(wordsAt(system, "connection"), [tool.id]);
        return [
          ...systems.filter(strays).map((s) => ({ about: s.id, from: [[ConfigurationItem, [s]], [Policy, rules], [Connection, tools.filter((t) => behind(s, t))]] as const })),
          ...tools.filter(reachUnknown).map((t) => ({ about: `reach-of-${t.id}`, from: [[Connection, [t]], [Policy, rules], [ConfigurationItem, systems.filter((s) => behind(s, t))]] as const })),
        ];
      },
    },
  },
}];
