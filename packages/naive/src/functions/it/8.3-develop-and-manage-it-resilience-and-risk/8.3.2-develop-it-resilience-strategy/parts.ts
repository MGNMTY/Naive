// What 8.3.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { filled } from "../../accept-writing.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_2_1, E8_3_2_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { live, risksToSystems, words } from "../8.3.1-develop-it-compliance-risk-and-security-strategy/which-records.ts";
import { writing } from "./what-it-writes.ts";

export const stayingUp: readonly [Writing, How] = [specOf(writing, E8_3_2_1), {
  title: "Determine IT delivery resiliency",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one written standard on how much trouble a system must be able to take, with a level for each degree of need. Take the hours from what the services say is lost as time goes by, and never allow longer than anybody was promised. Say which figures and rules a person still has to settle.",
      items: (read) => [{
        about: "how-our-systems-stay-up",
        // A draft is no promise yet, and what a supplier promises the business is not the business's own to keep.
        from: [[Service, read(Service).filter(live)], [ConfigurationItem, read(ConfigurationItem).filter(live)], [ServiceLevel, read(ServiceLevel).filter((l) => ["approved", undefined].includes(l.value["status"] as string | undefined) && l.value["kind"] !== "supplier")]],
      }],
    },
  },
}];

/** The risks somebody has chosen to do something about. */
const toTreat = (read: Read): readonly Rec[] => risksToSystems(read(Risk)).filter((r) => r.value["treatment"] !== "accept");
const against = (risk: Rec, controls: readonly Rec[]): readonly Rec[] => controls.filter((c) => words(c, "risks[]").includes(risk.id));
const high = (r: Rec, range: string): number => Number((r.value[range] as { readonly high?: unknown } | undefined)?.high ?? 0);
/** What a bad case costs, as likely as it may be. */
const size = (r: Rec): number => high(r, "impact") * high(r, "likelihood");
/** Whether putting a safeguard in is work of its own: it is not in place, a tool has to do it, and no such tool is connected. */
const isWork = (c: Rec): boolean => c.value["status"] !== "active" && c.value["operation"] !== "manual" && !filled(c.value, "connection");

export const treatment: readonly [Writing, How] = [specOf(writing, E8_3_2_4), {
  title: "Establish mitigation approaches for IT risks",
  parts: {
    [Risk.id]: {
      prompt: "Somebody chose to avoid this risk, make it smaller or pass it on. Say in a few sentences what is done about it: which of the safeguards in the inputs go in and who puts each one in. Where no safeguard answers it, say that it is still uncovered. Do not promise a day.",
      items: (read) => { const controls = read(Control).filter(live); return toTreat(read).map((r) => ({ about: `plan-for-${r.id}`, from: [[Risk, [r]], [Control, against(r, controls)]] })); },
    },
    [Project.id]: {
      named: ["safeguards-against-"],
      prompt: "Describe one piece of work that puts the safeguards in the inputs in place together. Say which risks get smaller and what harm becomes less likely. Give it one milestone for each safeguard. Do not set a day or a sum: a person says those.",
      // Safeguards go in together when the largest risk they answer is the same one, so each is in one project only.
      items: (read, f) => {
        const risks = toTreat(read).toSorted((a, b) => size(b) - size(a)), left = new Set(read(Control).filter((c) => live(c) && isWork(c)));
        return risks.flatMap((r): readonly Item[] => {
          const group = against(r, [...left]);
          for (const c of group) left.delete(c);
          if (!group.length) return [];
          const budgets = read(Budget).filter((b) => b.value["scenario"] === "base" && (words(b, "end")[0] ?? "") >= f.today.slice(0, 7));
          return [{ about: `safeguards-against-${r.id}`, from: [[Risk, risks.filter((x) => against(x, group).length)], [Control, group], [Budget, budgets]], settled: { kind: "it", sponsor: words(r, "owner")[0], deliverables: group.flatMap((c) => words(c, "name")) } }];
        });
      },
      question: "When can this work start, when should it be finished, on which day should each safeguard be working, and what is the most it may cost?",
    },
  },
}];
