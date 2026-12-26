// 3.5.3.8 "Identify staffing requirements": asks the owner of the team plan for each role a bid needs and nobody fills. A role
// the plan has open is asked for under its own id, and all the roles the plan does not have are asked for in one request.
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { E3_5_3_8 } from "../../../handles.ts";
import { fileOf, latestOf, notLost, of, shown, text, verdict, without } from "../what-a-bid-rests-on.ts";

const ABOUT = `Write about in a few plain sentences: each role in plain words, the sale it is for by its title, what the person does and must be able to do, that nobody fills it, whether to hire or to contract and until when, and the day they are needed, which is the day the sale is expected to close, written as the record writes it. When there is no team plan, say so. Name no person.`;
export const prompts = {
  ask: { id: "askForPeople", text: `Read the sale and the team plan, and work out which people the work needs to meet what the buyer will judge us by. Each entry of requests is one request you may write to the owner of the team plan, under the id it has there.
An entry with a role is for that role alone, which the plan has and nobody fills. The entry with no role is for all the roles the work needs and the plan does not have. A role the plan has is never in that one.
Leave a request out when the work does not need that role, or needs nobody the plan lacks. Leave it out too when its answered shows an earlier request that asks for the same people by the same day. When none is left, answer with an empty array.
${ABOUT}` },
  again: { id: "askForPeopleAgain", text: `A request for people is waiting for its answer, and its words are shown as stands. Read the sale and the team plan as they are now.
When role is shown, the request is for that role alone. When role is null, it is for all the roles the work needs and the team plan does not have, and a role the plan has is never in it.
When the request still asks for the right people by the right day, answer with an empty array. Otherwise write it again. A role that has been filled since, or that the team plan has now and that has a request of its own, is left out. When no role is left in the request, say what became of each one and that a person can withdraw the request.
${ABOUT}` },
};

/** A request is named after what it wants, the sale and the role it is about. */
const WANTS = `wants-${TeamPlan.id}-`, IDS = { ids: [WANTS] } as const, T = { again: "3.5.3.8.N1", ask: "3.5.3.8.N2" } as const;
/** How the request for the roles the team plan does not have ends, so it is found again by the sale alone. */
const OTHER_ROLES = "other-roles";

type Role = TeamPlan["roles"][number];
/** One thing to ask for: a role the plan has and nobody fills, or, with no role, all the roles it does not have. `asked` is the latest request for it. */
type Need = { readonly o: Opportunity; readonly role: Role | null; readonly name: string; readonly asked: Request | undefined };

/** The sales that say what the work has to do and when it would start: how the buyer will judge us, and the day the deal should close. */
const toStaff = (f: Facts): readonly Opportunity[] => of(f, Opportunity).filter((o) => notLost(o) && text(o.qualification?.decision_criteria) && text(o.expected_close));
const isFilled = (r: Role): boolean => r.status === "filled";
/** Every need of every sale: a filled role is one only while a request for it still waits, because the request has to say so. */
const needs = (f: Facts): readonly Need[] => {
  const all = of(f, Request), [plan] = of(f, TeamPlan);
  return toStaff(f).flatMap((o) => [null, ...(plan?.roles ?? [])].map((role): Need => { const name = `${WANTS}${o.id}-${role?.id ?? OTHER_ROLES}`; return { o, role, name, asked: latestOf(all, name) }; }))
    .filter((n) => n.role === null || !isFilled(n.role) || n.asked?.status === "requested");
};
const inputsOf = (f: Facts, o: Opportunity) => {
  const [plan] = of(f, TeamPlan);
  return { sale: shown(fileOf(Opportunity, o.id), o, "title", "qualification", "expected_close"), team_plan: plan ? shown(fileOf(TeamPlan), plan, "roles") : null };
};
const basisOf = (f: Facts, o: Opportunity): readonly string[] => [`${Opportunity.id}/${o.id}`, ...of(f, TeamPlan).map((p) => `${TeamPlan.id}/${p.venture}`)];
/** The request to raise for a need nobody is waiting on, by its id: the first one, or the next beside one that was answered on an earlier day. */
const nextId = (f: Facts, n: Need): string | null => !n.asked ? n.name : n.asked.status === "requested" || n.asked.id === `${n.name}-${f.today}` ? null : `${n.name}-${f.today}`;

/** A request that asks for somebody gives the day they are needed. One whose roles are gone says so instead, and needs no day. */
const poorAsk = (d: Rec, f: Facts): string | null => {
  const n = needs(f).find((x) => (x.asked?.status === "requested" ? x.asked.id : nextId(f, x)) === d.id), mayBeDone = n?.asked?.id === d.id && (n.role === null || isFilled(n.role));
  if (!n) return `${d.id} is none of the requests that may be written`;
  return mayBeDone || String(d.value["about"]).includes(String(n.o.expected_close)) ? null : `it does not give the day the people are needed, ${n.o.expected_close}`;
};

export const askForPeople = activity({
  title: "Identify staffing requirements",
  entry: { says: "a sale (opportunity) that is not lost says how the buyer will judge us and when the deal should close, which whoever works the sale is asked for", reads: [placeOf(Opportunity)], holds: (f) => toStaff(f).length > 0 },
  exit: {
    says: "each role a bid needs and nobody fills is asked for",
    reads: [Opportunity, Request, TeamPlan].map(placeOf),
    check: (f) => {
      const waiting = needs(f).filter((n) => n.asked).map((n) => n.asked?.id);
      return verdict(f, [T.again, T.ask], [], waiting.length ? `asked for with ${waiting.join(", ")}` : "the work needs nobody the team plan has not filled", [without(f, TeamPlan, "who fills which role")]);
    },
  },
  tasks: {
    // What waits is gone through before a new request is written, so no words are gone through in the run that wrote them.
    [T.again]: task.worker.generate({
      title: "Go through a request nobody has answered", act: modify(Request, ["about", "basis"], IDS), reads: [Request, Opportunity], mayRead: [TeamPlan], fills: ["id", "about"], prompt: prompts.again, refuse: poorAsk,
      each: (f): readonly Brief[] => needs(f).flatMap((n) => n.asked?.status === "requested" ? [{ about: n.asked.id, inputs: { ...inputsOf(f, n.o), role: n.role, stands: n.asked.about }, fixed: { basis: basisOf(f, n.o) } }] : []),
    }),
    [T.ask]: task.worker.generate({
      title: "Ask for the roles nobody fills", act: create(Request, "id", IDS), reads: [Opportunity], mayRead: [TeamPlan, Request], fills: ["id", "about"], prompt: prompts.ask, refuse: poorAsk,
      each: (f): readonly Brief[] => toStaff(f).flatMap((o) => {
        const requests = needs(f).filter((n) => n.o.id === o.id).flatMap((n) => { const id = nextId(f, n); return id === null ? [] : [{ id, role: n.role, answered: n.asked ? { about: n.asked.about, status: n.asked.status } : null }]; });
        return requests.length ? [{ inputs: { ...inputsOf(f, o), requests }, fixed: { wants: TeamPlan.id, from: E3_5_3_8, basis: basisOf(f, o), raised: f.today, status: "requested" } }] : [];
      }),
    }),
  },
});
