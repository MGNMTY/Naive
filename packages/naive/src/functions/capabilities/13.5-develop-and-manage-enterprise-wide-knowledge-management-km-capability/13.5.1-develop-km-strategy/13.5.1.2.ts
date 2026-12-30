// 13.5.1.2 "Define roles and accountability of core group versus operating units": what it does is agreed in ./writes.ts.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, asWhen, both, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Team } from "../../../../records/types/team.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { defineCoreAndUnitRolesRule } from "./13.5.1.2-define-roles-and-accountability-of-core-group-versus-operating-units/three-or-more-functions.ts";
import { chosen, DECIDED, decision, governed, having, listOf, notHaving, show, wayChosen } from "./parts.ts";

export const prompts = {
  waysToSplit: {
    id: "waysToSplit",
    text: "Read the way of looking after knowledge that was chosen, and the units the business has. List two or three ways to split what is known between one shared place for everyone and what each unit keeps for itself, each in one plain sentence. Name the kinds of knowledge and the units, using only the units you are given, and keep to the way that was chosen. Do not say which split is best, because a person chooses.",
  },
  whoKeepsWhat: {
    id: "whoKeepsWhat",
    text: "Some units are not run as a team on record. Say which kinds of knowledge each unit answers for, so that no kind is held by two of them, and whether the unit that looks after what is shared helps the others, works beside them or only serves them. Work from the way that was chosen, what each unit does and who owns which pages. Do not count the pages listed as no longer kept. When no page is listed, go by the work each unit does.",
  },
  seats: {
    id: "seats",
    text: "Ask for one seat in each unit that looks after its pages. For each unit you are given say whether it has that seat, who sits in it or that it is empty, who heads the unit and whom it reports to. The seat that looks after pages is the one with the id pages. Say plainly when the records name nobody.",
  },
  unitRights: {
    id: "unitRights",
    text: "Not every unit is headed by the person who decided how knowledge is looked after. Ask for the rights between them to be settled: what the core team may settle for everyone, what a unit may settle alone, and what either may spend without asking. Work from the way that was chosen and the heads you are given. State no right or sum as already agreed.",
  },
} as const;

type Post = { readonly id: string; readonly person?: string };
const UNITS = placeOf(OrgUnit), SPLIT = "which-knowledge-is-kept-together";
const KEEPERS = "knowledge-each-team-answers-for", SEATS = "seats-that-look-after-knowledge", RIGHTS = "knowledge-between-teams";
const units = (f: Facts): readonly Rec[] => having(f, OrgUnit, "active");
const pages = (f: Facts): readonly Rec[] => notHaving(f, KnowledgeArticle, "retired", "superseded");
const runAsNoTeam = (r: Rec): boolean => r.value["team"] === undefined;
/** Whether nobody sits in the unit's seat for looking after pages, or it has no such seat. */
const seatEmpty = (r: Rec): boolean => !listOf<Post>(r.value["posts"]).some((p) => p.id === "pages" && p.person !== undefined);
/** Whether somebody other than the person who decided heads the unit. A unit with no head on record is not counted. */
const headedByAnother = (f: Facts) => (r: Rec): boolean => {
  const head = r.value["head"] as { readonly person?: string; readonly role?: string } | undefined, who = head?.person ?? head?.role;
  return who !== undefined && who !== governed(f)[0]?.value["decided_by"];
};
const unitAtWork: Guard = { says: `${UNITS} holds a unit that is active`, reads: [UNITS], holds: (f) => units(f).length > 0 };

const [listSplits, chooseSplit] = decision({
  id: SPLIT, question: "What do we keep in one place for everyone, and what does each team keep for itself?", title: "List the ways to split what is known", reads: [DecisionRecord, OrgUnit], ways: "options", prompt: prompts.waysToSplit,
  inputs: (f) => ({ way_chosen: chosen(f), units: show(units(f), "name", "function") }),
  choose: "Choose what is kept together and what each team keeps",
  asks: { id: "split", text: "Which split do you choose, and who decided it? For the reasons, say what people in more than one team need and what only one team uses." },
});

export const coreAndUnits = activity({
  title: "Define roles and accountability of core group versus operating units",
  entry: both(wayChosen, unitAtWork),
  exit: leftBehind("a person decided what knowledge is kept together, and what is missing for it is asked of its owner", [
    { record: DecisionRecord, which: (r) => r.id === SPLIT, fields: [...DECIDED, "options"] },
    { record: Request, which: requestsFor(Team, KEEPERS), fields: RAISED, unless: "every unit is run as a team" },
    { record: Request, which: requestsFor(OrgUnit, SEATS), fields: RAISED, unless: "somebody sits in every seat for looking after pages" },
    { record: Request, which: requestsFor(DecisionRights, RIGHTS), fields: RAISED, unless: "the one who decided heads every unit" },
  ], [KnowledgeArticle]),
  when: [asWhen(defineCoreAndUnitRolesRule)],
  tasks: {
    "13.5.1.2.N1": listSplits,
    "13.5.1.2.N2": chooseSplit,
    "13.5.1.2.N3": request({
      title: "Ask which team answers for which knowledge", from: "13.5.1.2", wants: Team, subject: KEEPERS, reads: [DecisionRecord, OrgUnit], mayRead: [KnowledgeArticle], prompt: prompts.whoKeepsWhat,
      due: (f) => (units(f).some(runAsNoTeam) ? [{
        inputs: { way_chosen: chosen(f), units: show(units(f), "name", "function", "team"), pages: show(pages(f), "title", "category", "owner"), no_longer_kept: show(having(f, KnowledgeArticle, "retired", "superseded"), "title", "category", "owner") },
        basis: [...basisOf(DecisionRecord, governed(f)), ...basisOf(OrgUnit, units(f)), ...basisOf(KnowledgeArticle, pages(f))],
      }] : []),
    }),
    "13.5.1.2.N4": request({
      title: "Ask for a seat in each unit that looks after pages", from: "13.5.1.2", wants: OrgUnit, subject: SEATS, reads: [OrgUnit], prompt: prompts.seats,
      due: (f) => (units(f).some(seatEmpty) ? [{ inputs: { units: show(units(f), "name", "posts", "head", "reports_to") }, basis: basisOf(OrgUnit, units(f)) }] : []),
    }),
    "13.5.1.2.N5": request({
      title: "Ask what each team may settle alone", from: "13.5.1.2", wants: DecisionRights, subject: RIGHTS, reads: [DecisionRecord, OrgUnit], prompt: prompts.unitRights,
      due: (f) => (units(f).some(headedByAnother(f)) ? [{
        inputs: { way_chosen: show(governed(f), "answer", "decided_by"), units: show(units(f), "name", "head") }, basis: [...basisOf(DecisionRecord, governed(f)), ...basisOf(OrgUnit, units(f))],
      }] : []),
    }),
  },
});
