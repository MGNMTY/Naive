// 13.9.3.3 "Implement emergency response program": what people do at each place when they are in danger, and the check of the
// equipment they then rely on. It does what ./writes.ts says of it.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { EmergencyPlan } from "../../../../records/types/emergency-plan.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { applying, duties, nextYear, show } from "../ehs-parts.ts";

/** The prompts this activity sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatPeopleDo: {
    id: "whatPeopleDo",
    text: "Write what people do at this place when they are in danger. First list the emergencies: a fire, somebody badly hurt, and whatever else the dangers and the substances you are given could bring here. Give each a short id in lower case with hyphens and say what could happen. When it comes from a danger on record, name that danger's id as its risk. Leave out a danger that is closed, a substance that is retired and a duty that does not apply. Leave out a danger that is not about people being hurt or something burning, spilling or breaking down, and one that belongs to another place. Then give the steps in order: raise the alarm, shut down what can be shut down safely, leave or shelter, call for help from outside, count people, and go back in. Give each step a short id, the part it belongs to, and what is done, in words short enough to follow in a hurry. Say how people who cannot see, hear or move easily are reached. When a step is for one emergency only, name it by its short id. Follow the duties on record that are about this. Do not name a person, a phone number, a way out or a meeting place, because a person gives those.",
  },
  equipmentLookedAt: {
    id: "equipmentLookedAt",
    text: "Ask for the equipment this emergency plan relies on to be looked at. Name each piece and where it is kept, and ask for the day it was looked at and whether it is ready to use to be written down. Name the duty on record that asks for this, when there is one, and what else it asks to be looked at. When no duty is on record, say so and that a person should check. Do not name one that does not apply.",
  },
} as const;

const LEASES = placeOf(Lease), PLAN = "emergency-at-", EQUIPMENT = "emergency-equipment";
/** The places people work in now, one plan for each. */
const places = (f: Facts): readonly Rec[] => all(f, Lease).filter((r) => (r.value["kind"] === "premises" || r.value["kind"] === "coworking") && (r.value["status"] === "active" || r.value["status"] === "notice-given"));
const somewhere: Guard = { says: `${LEASES} holds a place where people work now`, reads: [LEASES], holds: (f) => places(f).length > 0 };
const planOf = (place: Rec): string => `${PLAN}${place.id}`;
/** Money, plans, privacy and good name put nobody in danger. */
const DANGERS: readonly unknown[] = ["operational", "legal", "regulatory"];
const dangers = (f: Facts): readonly Rec[] => all(f, Risk).filter((r) => DANGERS.includes(r.value["category"]));

type Named = { readonly id?: unknown; readonly risk?: unknown; readonly emergency?: unknown };
const list = (r: Rec, field: string): readonly Named[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly Named[] : []);
/** A plan may name only a danger that is still open, and a step only an emergency of its own plan. */
const strange = (r: Rec, f: Facts): string | null => {
  const emergencies = list(r, "emergencies"), risk = emergencies.find((e) => e.risk !== undefined && !dangers(f).some((d) => d.id === e.risk && d.value["status"] !== "closed"));
  if (risk) return `${String(risk.risk)} is no danger on record that is still open`;
  const step = list(r, "steps").find((s) => s.emergency !== undefined && !emergencies.some((e) => e.id === s.emergency));
  return step ? `the step ${String(step.id)} is for ${String(step.emergency)}, which is no emergency of this plan` : null;
};
const SAID = ["in_charge", "stands_in", "areas", "ways_out", "meeting_place", "outside_help", "equipment", "owner"] as const;

export const plansForEmergencies = activity({
  title: "Implement emergency response program",
  entry: somewhere,
  exit: leftBehind("each place has a plan for an emergency, and the equipment it relies on is asked to be looked at", [
    { record: EmergencyPlan, which: (r) => r.id.startsWith(PLAN), fields: ["id", "place", "emergencies", "steps", ...SAID, "review_due", "status"] },
    { record: Request, which: requestsFor(ControlTest, EQUIPMENT), fields: RAISED },
  ], [Risk, HazardousSubstance, Obligation]),
  tasks: {
    "13.9.3.3.N1": leaving(task.worker.generate({
      title: "Write what people do in an emergency at each place", act: create(EmergencyPlan, "id", { ids: [PLAN] }), reads: [Lease], mayRead: [Risk, HazardousSubstance, Obligation],
      prompt: prompts.whatPeopleDo, fills: ["emergencies", "steps"], refuse: strange,
      each: (f) => places(f).map((p) => ({
        about: planOf(p),
        inputs: {
          place: p.id, kind_of_place: p.value["kind"], dangers: show(dangers(f), "title", "cause", "consequence", "status"), substances: show(all(f, HazardousSubstance), "name", "hazard_classes", "protection", "location", "status"), duties: show(duties(f), "title", "basis", "status"),
        },
        fixed: { id: planOf(p), place: p.id, review_due: nextYear(f), status: "draft" },
      })),
    }), SAID),
    "13.9.3.3.N2": task.person({
      title: "Say who takes charge, the ways out and whom to call", act: create(EmergencyPlan, "id", { ids: [PLAN] }), reads: [Lease], mayRead: [Risk, HazardousSubstance, Obligation],
      asks: { id: "emergency", text: "Walk through this place. Who takes charge in an emergency, and who when they are away? Who takes charge of each part of it? Which ways out are there, and where does everybody meet? Whom do you call, on which numbers? What must be at hand, and where is it kept? Who keeps this plan true? Say no, and what is missing, when something else could happen here." },
      only: (r) => r.id.startsWith(PLAN), fill: SAID, confirm: {},
    }),
    "13.9.3.3.N3": request({
      title: "Ask for the equipment to be looked at", from: "13.9.3.3", wants: ControlTest, subject: EQUIPMENT, reads: [Lease, EmergencyPlan], mayRead: [Obligation], prompt: prompts.equipmentLookedAt,
      due: (f) => places(f).flatMap((p) => all(f, EmergencyPlan).filter((r) => r.id === planOf(p)).map((plan) => ({
        of: p.id, inputs: { place: p.id, plan: show([plan], "equipment", "ways_out"), duties: show(duties(f), "title", "basis", "status") }, basis: [...basisOf(Lease, [p]), ...basisOf(Obligation, applying(f))],
      }))),
    }),
  },
});
