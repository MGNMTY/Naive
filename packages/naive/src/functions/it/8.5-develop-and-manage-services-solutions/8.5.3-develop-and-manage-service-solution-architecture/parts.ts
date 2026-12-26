// What 8.5.3's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_5_3_1, E8_5_3_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { at, counts, mayShare, openOr } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

/** What takes only so much: a program, a place where programs run or data is kept, an account and a network. A part inside a program, a name and a machine on a desk do not. */
const CARRIES = ["application", "environment", "data-store", "account", "network"] as const;
/** A system the business goes on with: it is in use, and no day is set to switch it off. */
const staying = (c: Rec): boolean => counts(c) && !at(c, "planned_retirement.on").length;

export const limitsOfSystems: readonly [Writing, How] = [specOf(writing, E8_5_3_1), {
  title: "Assess IT application and infrastructure architecture constraints",
  parts: {
    [ConfigurationItem.id]: {
      prompt: "Say the most the system in the inputs can take before it refuses work or gets slower than was promised. Read it from the plan that is paid for or from the promise. Where neither says a figure, leave the limit out.",
      items: (read) => read(ConfigurationItem).filter((c) => staying(c) && openOr(c, "kind", ...CARRIES)).map((c) => ({ about: c.id, from: [
        [ConfigurationItem, [c]],
        [SpendRegister, read(SpendRegister).filter((x) => counts(x) && mayShare(c, x, "connection"))],
        // A promise still being written binds nobody.
        [ServiceLevel, read(ServiceLevel).filter((x) => openOr(x, "status", "approved"))],
      ] })),
    },
  },
}];

/** Whether an open question may be about getting software: it names no other thing it settles, and one of the ways it lists, if any, is to build, to buy or to use a part again. */
const getsSoftware = (d: Rec, parts: ReadonlySet<string>): boolean => {
  const ways = [...at(d, "candidates[].id"), ...at(d, "candidates[].label")];
  return openOr(d, "decides.record", ConfigurationItem.id) && (!ways.length || ways.some((w) => /^\s*(build|buy)\b/i.test(w)) || at(d, "candidates[].evidence").some((e) => parts.has(e)));
};

export const partsToUseAgain: readonly [Writing, How] = [specOf(writing, E8_5_3_4), {
  title: "Identify opportunities for IT component reuse",
  parts: {
    [DecisionRecord.id]: {
      prompt: "The question in the inputs asks how to get a piece of software. Add one way to the ones that are there: use a part again that the business already has. Pick the part that covers most of the need, and say what is missing. Do not change the other ways, and do not choose one.",
      items: (read) => {
        const parts = read(ConfigurationItem).filter(staying), all = new Set(read(ConfigurationItem).map((c) => c.id));
        // With no part to use again there is nothing to add to any question.
        return (parts.length ? read(DecisionRecord) : []).filter((d) => getsSoftware(d, all)).map((d) => {
          const needs = read(Requirement).filter(counts), named = needs.filter((r) => d.id === `build-or-buy-${r.id}` || at(d, "requirements[].id").includes(r.id));
          return { about: d.id, from: [[DecisionRecord, [d]], [ConfigurationItem, parts], [Requirement, named.length ? named : needs]] };
        });
      },
      refuse: (d, item) => { const parts = item.from.flatMap(([r, rs]) => r.id === ConfigurationItem.id ? rs.map((x) => x.id) : []); return at({ id: item.about, value: d }, "candidates[].evidence").some((e) => parts.includes(e)) ? null : `no way names the part to use again; it is one of ${parts.join(", ")}`; },
    },
  },
}];
