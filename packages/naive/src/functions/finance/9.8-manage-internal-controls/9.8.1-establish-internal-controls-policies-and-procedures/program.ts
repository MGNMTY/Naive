// finance 9.8.1 "Establish internal controls, policies, and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// Finance asks and does not set up: a seat, a committee, a risk, a measure and a limit each belong to another owner. Code
// works out what is missing (./controls-set-up.ts), and a model puts it into words. Activities 9.8.1.2 and 9.8.1.3 are
// not built.

import { e9_8_1 } from "./element.ts";
import { overseers, partLimits, processDangers } from "./controls-set-up.ts";
import { draft, redraft } from "../../asks-for-records.ts";
import { entry, settled } from "../../findings.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

/** What every prompt here asks of the words, and what to do with words that stand already. */
const plainly = "Write in `about`, in plain words for a founder with no training in finance, in one to four short sentences. Say everything listed in `must_say` word for word, and nothing listed in `must_not_say`. Never invent a person, a number, a date, a law or a fact that the inputs do not hold.";
const standing = "`standing` is what the request says now, and nobody has answered it. If it is still true and leaves nothing out, answer with an empty array. Otherwise write it again and change only what is no longer true.";

const seats = "The inputs hold the board of this business, its people and the duties that say who must watch over it. Ask for each seat in `empty_seats` to be filled: name it by its id and say what kind of member it needs. If the business has no board, ask for one to be formed and say which duty calls for it.";
const committee = "The inputs hold the board of this business, its people and the duties that say who must watch over it. Ask for an audit committee. Where `committee` says there is none, say which duty calls for it and who asks for it, and that the committee reads the accounts and meets the auditor. Where there is one, ask only for what it lacks: a member or a purpose. Propose a person only if they sit in an independent seat and their skills say they can read accounts. If nobody fits, say so and ask for a name.";
const danger = "The inputs hold one process of the business, the risks already listed and the controls in use. Look at each step, and at what nobody checks between them. Name the one danger that could cost the most and that no listed risk and nothing in `asked_before` covers: what could happen, and which step lets it. Begin with the name of the process. Say so if nobody made a list of risks, if no control is in use, or if listed risks name no process. If you find no such danger, answer with an empty array.";
const measure = "The inputs hold one process of the business and how it does today. Ask for one figure that shows whether the process does what it is for, and how far it may slip. Say how the process does today where the inputs say it. If `measures_without_a_figure_to_meet` names a measure, ask only for the figure it has to meet, and not for a second measure.";
const limit = "The inputs hold what the whole business may lose in a year, its parts and its open risks. Propose a limit for each part in `parts`, in the same currency, and say which kind of risk it covers. All the parts together stay inside `whole_business`, and something is left over for the rest. If `parts` is empty, ask to keep the one limit for the whole business and say why. Say how many risks were left out because no cost stands beside them. These are proposals, and a person agrees them.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askForSeats: { id: "askForSeats", text: `${seats} ${plainly}` },
  askForSeatsAgain: { id: "askForSeatsAgain", text: `${seats} ${plainly} ${standing}` },
  askForCommittee: { id: "askForCommittee", text: `${committee} ${plainly}` },
  askForCommitteeAgain: { id: "askForCommitteeAgain", text: `${committee} ${plainly} ${standing}` },
  nameDanger: { id: "nameDanger", text: `${danger} ${plainly}` },
  nameDangerAgain: { id: "nameDangerAgain", text: `${danger} ${plainly} ${standing}` },
  askForMeasure: { id: "askForMeasure", text: `${measure} ${plainly}` },
  askForMeasureAgain: { id: "askForMeasureAgain", text: `${measure} ${plainly} ${standing}` },
  proposeLimits: { id: "proposeLimits", text: `${limit} ${plainly}` },
  proposeLimitsAgain: { id: "proposeLimitsAgain", text: `${limit} ${plainly} ${standing}` },
} as const;

export const program = process(e9_8_1, {
  title: "Establish internal controls, policies, and procedures",
  // One try, because a draft is already asked for again when it is refused, and what is missing after that is a person's.
  maxTries: 1,
  activities: {
    "9.8.1.1": activity({
      title: "Establish board of directors and audit committee",
      entry: entry(overseers, "the board says who sits in each seat, and no duty about the board or a committee is past its date"),
      exit: settled(overseers, "each empty seat, and the committee a duty calls for, is asked for"),
      tasks: {
        "9.8.1.1.N1": draft(overseers, Board, "Ask for each empty seat on the board to be filled", prompts.askForSeats),
        "9.8.1.1.N2": redraft(overseers, Board, "Bring an open request for the seats up to date", prompts.askForSeatsAgain),
        "9.8.1.1.N3": draft(overseers, OrgUnit, "Ask for the audit committee a duty calls for", prompts.askForCommittee),
        "9.8.1.1.N4": redraft(overseers, OrgUnit, "Look again at an open request for the committee", prompts.askForCommitteeAgain),
      },
    }),
    "9.8.1.2": activity({
      title: "Define and communicate code of ethics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.3": activity({
      title: "Assign roles and responsibility for internal controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.1.4": activity({
      title: "Define business process objectives and risks",
      entry: entry(processDangers, "a process the business runs has its steps written down, and its measures were looked at"),
      exit: settled(processDangers, "the danger found in each process, and a figure for each one that has none, is asked for"),
      tasks: {
        "9.8.1.4.N1": draft(processDangers, Risk, "Name the danger in each process that no list holds yet", prompts.nameDanger),
        "9.8.1.4.N2": redraft(processDangers, Risk, "Look again at each danger nobody has answered", prompts.nameDangerAgain),
        "9.8.1.4.N3": draft(processDangers, Metric, "Ask for a figure for each process that has none to meet", prompts.askForMeasure),
        "9.8.1.4.N4": redraft(processDangers, Metric, "Bring an open request for a figure up to date", prompts.askForMeasureAgain),
      },
    }),
    "9.8.1.5": activity({
      title: "Define entity/unit risk tolerances",
      entry: entry(partLimits, "an approved policy on risk gives an amount for the whole business, and the risks are listed"),
      exit: settled(partLimits, "a limit is proposed for each part of the business that has none"),
      tasks: {
        "9.8.1.5.N1": draft(partLimits, Policy, "Propose a limit for each part of the business", prompts.proposeLimits),
        "9.8.1.5.N2": redraft(partLimits, Policy, "Bring limits nobody has agreed up to date", prompts.proposeLimitsAgain),
      },
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). A board seat or a risk limit can wait some days.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [],
});
