// Internal controls (9.8): what the activities that wrote no record write now, or work out.
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { E9_8_1_1, E9_8_1_4, E9_8_1_5, E9_8_3_1, E9_8_3_2, E9_8_3_3, E9_8_3_4 } from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type Specified } from "./what-an-activity-writes.ts";

export const internalControlActivities: readonly Specified[] = [
  {
    activity: E9_8_1_1,
    writes: [
      asksFor(
        "board",
        "Finance asked for a board of directors to be formed, or for an empty or missing seat on it to be filled.",
        { from: ["board.boards[].seats[].type", "obligation.title", "people.people[].skills[]"], by: "answered by a model" },
        ["board.boards[].id", "obligation.id"],
      ),
      asksFor(
        "org-unit",
        "Finance asked for an audit committee to be set up or completed, with these duties and these people proposed for it.",
        { from: ["board.boards[].seats[].person", "people.people[].skills[]", "obligation.title", "org-unit.name"], by: "answered by a model" },
        ["board.boards[].id", "obligation.id"],
      ),
    ],
    reads: [
      {
        record: Board, fields: ["boards[].id", "boards[].kind", "boards[].seats[].id", "boards[].seats[].person", "boards[].seats[].type", "boards[].reserved_matters[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder whether the business has a board and who sits on it."),
          beingMade: wait(14, "ask a person", "The board is being formed, so wait before asking for a committee of it."),
          lookedAndNone: goOn("The business has no board, so ask for one only if the law, an investor or the founders want it."),
          doesNotApply: stop("This kind of business needs no board, so the owners oversee the books themselves."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the names and the kind of each seat."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask which members are independent, and propose only the ones who are known to be."),
        changed: startAgain("Check that the committee still has an independent member, and ask only for what is now missing."),
        takenBack: stop("Ask for nothing until it is clear who sits on the board."),
      },
      {
        record: OrgUnit, fields: ["id", "name", "status", "classification", "purpose", "posts[].person"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask whether an audit committee exists already, so that nobody sets up a second."),
          beingMade: wait(14, "go on without it", "A committee is being set up, so wait before asking for one."),
          lookedAndNone: goOn("There is no audit committee, so ask for one if the business needs it."),
          doesNotApply: goOn("The whole board does the committee's work, so ask for the duties to be given to the board."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only whether the committee exists and who chairs it."),
        },
        notGoodEnough: goOn("Ask for the missing chair, member or purpose, and not for a new committee."),
        changed: startAgain("Ask only for what is still missing, and never because the committee asked for here has arrived."),
        takenBack: startAgain("The committee has ended, so check whether the business still needs one."),
      },
      {
        record: People, fields: ["people[].id", "people[].role", "people[].skills[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder who could read accounts and is free of the daily work."),
          beingMade: goOn("Ask for the committee now and leave the names to the founder."),
          lookedAndNone: goOn("Nobody inside fits, so ask for someone from outside."),
          doesNotApply: goOn("The founder is alone, so ask for someone from outside."),
          mayNotBeSeen: goOn("Describe the skills needed and leave the names to the founder."),
        },
        notGoodEnough: goOn("Say that nobody is shown as able to read accounts, and ask the founder to name someone."),
        changed: startAgain("If a proposed person has left or changed role, ask for another."),
        takenBack: startAgain("Take the name out of a request still open and ask for another person."),
      },
      {
        record: Obligation, fields: ["id", "title", "authority", "basis", "due_date", "status"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask whether any law, listing rule or investor agreement calls for a board or an audit committee."),
          beingMade: wait(14, "ask a person", "Wait for the duties to be listed, because they say what must exist and by when."),
          lookedAndNone: goOn("No duty calls for one, so the founder chooses whether it is worth having yet."),
          doesNotApply: goOn("No duty calls for one, so the founder chooses whether it is worth having yet."),
          mayNotBeSeen: askMaker(7, "ask a person", "Ask only what must exist and by when."),
        },
        notGoodEnough: askMaker(7, "ask a person", "Where its date has passed and nobody has said whether it was met, ask that and whether the duty still stands."),
        changed: startAgain("Check the board and the committee against the new duty."),
        takenBack: goOn("Ask only for an empty seat to be filled, because nothing now calls for a committee, and leave what was already formed as it is."),
      },
    ],
    worksOut: [{ what: "Which seats on the board are empty, and who its independent members are", from: ["board.boards[].seats[].id", "board.boards[].seats[].type", "board.boards[].seats[].person"] }],
    waitsFor: [],
  },
  {
    activity: E9_8_1_4,
    writes: [
      asksFor(
        "risk",
        "Finance asked for this thing that could go wrong in this process to be put on the list of risks.",
        { from: ["process.name", "process.steps[].do", "process.steps[].control_point", "risk.title"], by: "answered by a model" },
        ["process.id"],
      ),
      asksFor(
        "metric",
        "Finance asked for a figure that shows whether this process does what it is for, and how far it may slip.",
        { from: ["process.purpose", "process.measures.cycle_time_days", "process.measures.rework_rate"], by: "answered by a model" },
        ["process.id"],
      ),
    ],
    reads: [
      {
        record: Process, fields: ["id", "name", "purpose", "owner", "status", "steps[].do", "steps[].by", "steps[].control_point", "measures.cycle_time_days", "measures.rework_rate"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask for the process to be written down, starting with the ones that move money."),
          beingMade: wait(14, "go on without it", "Wait for the steps, then name risks from the purpose alone."),
          lookedAndNone: useInstead("a person", "Ask whoever does the work to say how it goes, because the work exists even if nobody wrote it down."),
          doesNotApply: stop("The business does not run this process, so it has no aim or risk here."),
          mayNotBeSeen: askMaker(7, "ask a person", "Ask for the steps without the names or amounts in them."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask for the steps, because a danger is found in what is done. If nobody answers, name risks from the purpose alone."),
        changed: startAgain("Look only at the steps that changed, and ask only for risks not yet asked for."),
        takenBack: stop("Ask for nothing, because the process is no longer run. Only a person withdraws a request that is still open."),
      },
      {
        record: Risk, fields: ["id", "title", "cause", "status", "related[]", "likelihood.low", "likelihood.high", "impact.low", "impact.high", "impact.currency"],
        missing: {
          nobodyLooked: goOn("Ask for every risk found, and say that nobody checked the list for the same one."),
          beingMade: wait(7, "go on without it", "Wait for the list, so that the same risk is not asked for twice."),
          lookedAndNone: goOn("No risk is listed for this process, so ask for each one found."),
          doesNotApply: goOn("No risk is listed for this process, so ask for each one found."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the titles alone, to avoid asking twice."),
        },
        notGoodEnough: goOn("Ask which process a listed risk is about, and not for a second risk. Give no list and no cost of the risks until it is known."),
        changed: startAgain("Check the process against the changed risk, and never because a risk asked for here has arrived."),
        takenBack: startAgain("Check whether the danger is really gone, and ask for the risk again only if it is not."),
      },
      {
        record: Control, fields: ["id", "name", "status", "objective", "risks[]"],
        missing: {
          nobodyLooked: goOn("Ask for the risks as if nothing held them down, and say so."),
          beingMade: goOn("Do not count a control that is not in use yet."),
          lookedAndNone: goOn("Nothing holds these risks down, which the request says plainly."),
          doesNotApply: goOn("Nothing holds these risks down, which the request says plainly."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only which risks have a control in use."),
        },
        notGoodEnough: goOn("Do not count a control that does not say which risk it is for."),
        changed: goOn("Use the changed control the next time the process is looked at."),
        takenBack: startAgain("Say in the request to the owner of the risks that nothing holds this one down any more."),
      },
      {
        record: Metric, fields: ["id", "entity", "status", "target.value", "bands.breach"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask whether the process is already measured, then ask for a figure if nobody answers."),
          beingMade: wait(7, "go on without it", "A figure is on its way, so wait before asking for one."),
          lookedAndNone: goOn("The process has no figure, so ask for one."),
          doesNotApply: goOn("The process runs too rarely to measure, so its purpose alone says whether it worked."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only whether there is a figure to meet."),
        },
        notGoodEnough: goOn("Ask for the figure to meet, and not for a second measure."),
        changed: goOn("Use the new figure, because someone has already agreed it."),
        takenBack: startAgain("Ask for a figure again if the process is still run."),
      },
    ],
    worksOut: [
      { what: "Which dangers in the process have nothing in use to hold them down", from: ["risk.related[]", "control.risks[]", "control.status"] },
      { what: "What the listed risks of the process could cost in a year", from: ["risk.likelihood.low", "risk.likelihood.high", "risk.impact.low", "risk.impact.high", "risk.impact.currency"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_1_5,
    writes: [
      asksFor(
        "policy",
        "Finance proposed these limits on how much risk each part of the business may take. They hold once a person has agreed them and they are in the risk policy.",
        { from: ["org-unit.name", "risk.category", "policy.limits[].amount.value"], by: "answered by a model" },
        ["policy.id", "risk.id", "org-unit.id"],
      ),
    ],
    reads: [
      {
        record: Policy, fields: ["id", "topic", "status", "rules[].text", "limits[].name", "limits[].amount.value", "limits[].amount.currency", "review_date"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask how much risk the whole business accepts, because the parts must fit inside it."),
          beingMade: wait(14, "ask a person", "Wait for the limit for the whole business before dividing it."),
          lookedAndNone: useInstead("a person", "Ask the founder for the most the whole business could bear to lose."),
          doesNotApply: useInstead("a person", "Ask the founder for the most the whole business could bear to lose."),
          mayNotBeSeen: askMaker(7, "stop", "Ask for the limit for the whole business, and propose nothing without it."),
        },
        notGoodEnough: askMaker(7, "ask a person", "Ask for a figure where the policy gives only words."),
        changed: startAgain("Check that the parts still fit inside the whole, and not when the only change is the limits asked for here."),
        takenBack: stop("Propose nothing, because the parts have no whole to fit in. Only a person withdraws a request that is still open."),
      },
      {
        record: Risk, fields: ["id", "title", "category", "status", "likelihood.low", "likelihood.high", "impact.low", "impact.high", "impact.currency"],
        missing: {
          nobodyLooked: askMaker(14, "go on without it", "Ask for the list of risks, then propose limits from what the business can bear to lose."),
          beingMade: goOn("Propose limits from what the business can bear to lose, and check them when the list arrives."),
          lookedAndNone: goOn("No risk is listed, so propose limits from what the business can bear to lose."),
          doesNotApply: goOn("Leave out a kind of risk the business does not have."),
          mayNotBeSeen: askMaker(7, "go on without it", "Ask for the total in each kind of risk."),
        },
        notGoodEnough: goOn("Leave out a risk with no cost beside it, and say how many were left out."),
        changed: goOn("Keep the limits, because a bigger risk is no reason to accept more. The figures show how much of the limit is left."),
        takenBack: goOn("Keep the limits, because they do not rest on any one risk."),
      },
      {
        record: OrgUnit, fields: ["id", "name", "status", "classification", "unit_of"],
        missing: {
          nobodyLooked: goOn("Propose one limit for the whole business, and say that the parts were not looked at."),
          beingMade: goOn("Propose one limit for the whole business until the parts are settled."),
          lookedAndNone: goOn("The business has no separate parts, so one limit covers everything."),
          doesNotApply: goOn("The business has no separate parts, so one limit covers everything."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the names of the parts alone."),
        },
        notGoodEnough: goOn("Propose limits for the parts that are clear, and leave the rest under the whole."),
        changed: startAgain("Give a new part a limit, and let the others stand."),
        takenBack: startAgain("Take the closed part's limit out, and do not hand it to another part without asking."),
      },
    ],
    worksOut: [
      { what: "How much risk each kind carries today", from: ["risk.category", "risk.status", "risk.likelihood.high", "risk.impact.high"] },
      { what: "How much of the limit for the whole business is left", from: ["policy.limits[].amount.value", "risk.status", "risk.likelihood.high", "risk.impact.high"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_1,
    writes: [
      asksFor(
        "disclosure",
        "Finance asked for the signed letter on the controls to be sent to the outside auditor.",
        { from: ["audit.party", "audit.period_end", "audit.conclusion", "control-test.control", "audit-finding.condition", "audit-finding.grade", "corrective-action.verified_on"], by: "worked out by code" },
        ["audit.id", "control-test.id", "audit-finding.id", "corrective-action.id"],
      ),
    ],
    reads: [
      {
        record: Audit, fields: ["id", "kind", "status", "scope", "criteria[]", "party", "period_start", "period_end", "conclusion"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask for the business's own check of its controls, because the letter states what it found."),
          beingMade: wait(21, "ask a person", "The check is not finished, so wait for its conclusion and tell the auditor the date."),
          lookedAndNone: stop("No one checked the controls, so management has nothing it can sign."),
          doesNotApply: stop("The business has no outside auditor, so no letter is needed."),
          mayNotBeSeen: askMaker(7, "stop", "Ask for the conclusion and its date, because nobody can sign a letter without them."),
        },
        notGoodEnough: askMaker(7, "stop", "Ask for the conclusion, the date or the standard it was judged by."),
        changed: startAgain("Draft a new letter beside the signed one, and ask the signer to read it."),
        takenBack: stop("Ask for no letter, because the check it rests on no longer stands. Only a person withdraws a request that is still open."),
      },
      {
        record: ControlTest, fields: ["id", "control", "tested_on", "method", "sample", "exceptions", "result"],
        missing: {
          nobodyLooked: askMaker(14, "go on without it", "Ask for the tests, and list any control that was not tested in the letter."),
          beingMade: wait(14, "go on without it", "Wait for the last tests, then say which are not finished."),
          lookedAndNone: goOn("Say plainly that no control was tested, because the auditor must know."),
          doesNotApply: goOn("Leave out a control that did not run in the period, and say why."),
          mayNotBeSeen: askMaker(7, "go on without it", "Ask for the result and date of each test, without what was read."),
        },
        notGoodEnough: goOn("Count a test that examined nothing as not tested, whatever result it gives."),
        changed: startAgain("Draft a new letter if a result changed, and keep the signed one beside it."),
        takenBack: startAgain("Count the control as not tested. An answered request stands, with a new one beside it."),
      },
      {
        record: AuditFinding, fields: ["id", "status", "condition", "effect", "grade", "control"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Ask for the weaknesses found, because leaving one out would mislead the auditor."),
          beingMade: wait(7, "ask a person", "Wait for the finding to be written, then ask the signer how to name it."),
          lookedAndNone: goOn("No weakness was found, and the letter says so."),
          doesNotApply: goOn("No weakness was found, and the letter says so."),
          mayNotBeSeen: askMaker(5, "stop", "Ask the signer to read it, because the auditor must be told of every weakness."),
        },
        notGoodEnough: askMaker(7, "ask a person", "Ask how serious it is, because the serious ones are named apart."),
        changed: startAgain("Draft a new letter beside the signed one if the weakness is now more or less serious."),
        takenBack: startAgain("Take it out of a letter nobody has signed yet, and leave a signed one as it is."),
      },
      {
        record: CorrectiveAction, fields: ["id", "finding", "status", "target_date", "verified_on"],
        missing: {
          nobodyLooked: goOn("List each weakness as not fixed."),
          beingMade: goOn("List the weakness as not fixed, with a fix being planned."),
          lookedAndNone: goOn("List each weakness as not fixed, and say that no fix is planned."),
          doesNotApply: goOn("There was no weakness to fix."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only whether each weakness is fixed and checked."),
        },
        notGoodEnough: goOn("Count a fix nobody has checked as not fixed."),
        changed: startAgain("Use the new state in a letter that is not signed yet, and leave a signed one as it is."),
        takenBack: startAgain("List the weakness as not fixed in a new letter beside the signed one."),
      },
    ],
    worksOut: [
      { what: "Which controls worked, which failed and which were not tested", from: ["control-test.control", "control-test.result", "control-test.sample"] },
      { what: "Which weaknesses reported before are still open", from: ["audit-finding.status", "corrective-action.finding", "corrective-action.verified_on"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_2,
    writes: [
      asksFor(
        "filing",
        "Finance asked for the yearly report on the controls to be filed with the regulator or exchange that requires it.",
        { from: ["obligation.title", "obligation.authority", "obligation.due_date", "audit.period_end", "audit.conclusion", "audit-finding.condition"], by: "worked out by code" },
        ["obligation.id", "audit.id", "audit-finding.id"],
      ),
      asksFor(
        "disclosure",
        "Finance asked for the same report to be sent to the owners and lenders who are due a copy.",
        { from: ["obligation.title", "obligation.authority", "obligation.due_date", "audit.period_end", "audit.conclusion", "audit-finding.condition"], by: "worked out by code" },
        ["obligation.id", "audit.id", "audit-finding.id"],
      ),
    ],
    reads: [
      {
        record: Obligation, fields: ["id", "title", "kind", "authority", "basis", "due_date", "cure", "status"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask who must be sent this report and by when, because a missed date can bring a penalty."),
          beingMade: wait(7, "ask a person", "Wait for the duty to be listed, then ask the founder who is owed the report."),
          lookedAndNone: stop("Nobody is owed this report, so nothing is sent outside."),
          doesNotApply: stop("The business is not one that has to report on its controls."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask only who is owed the report and by when."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Where its date has passed and nobody has said whether the report was sent, ask that and ask for the next date."),
        changed: startAgain("Put the new date in a request nobody has answered, and ask anew beside one that is answered."),
        takenBack: stop("Ask for nothing more, and leave a filed report as it is. Only a person withdraws a request that is still open."),
      },
      {
        record: Audit, fields: ["id", "kind", "status", "criteria[]", "party", "period_end", "conclusion", "report"],
        missing: {
          nobodyLooked: askMaker(14, "ask a person", "Ask for management's own check at the year end, because the report states what it found."),
          beingMade: wait(21, "ask a person", "Wait for the conclusion. If the due date comes first, a person asks the regulator for more time."),
          lookedAndNone: stop("Nobody judged the controls, so the report cannot say whether they worked. Tell the founder the date it is due."),
          doesNotApply: goOn("No outside opinion is required, so send management's own report alone."),
          mayNotBeSeen: askMaker(7, "stop", "Ask for the conclusion and its date, because the report cannot be made without them."),
        },
        notGoodEnough: askMaker(7, "stop", "Ask for the conclusion or the standard, because the rules require both."),
        changed: startAgain("Draft a corrected report beside the filed one, and let a person decide whether to file it."),
        takenBack: stop("Ask for no report, because the check it rests on no longer stands. Only a person withdraws a request that is still open."),
      },
      {
        record: AuditFinding, fields: ["id", "status", "condition", "effect", "grade", "control"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Ask for the weaknesses, because one serious weakness means the report cannot say the controls worked."),
          beingMade: wait(7, "ask a person", "Wait to learn how serious it is before saying the controls worked."),
          lookedAndNone: goOn("No weakness was found, and the report says so."),
          doesNotApply: goOn("No weakness was found, and the report says so."),
          mayNotBeSeen: askMaker(5, "stop", "Ask only whether any weakness is serious enough to be reported."),
        },
        notGoodEnough: askMaker(7, "ask a person", "Ask how serious it is, because only the serious ones go in this report."),
        changed: startAgain("Draft a corrected report beside the filed one if the weakness is now more or less serious."),
        takenBack: startAgain("Take it out of a report not yet filed, and leave a filed one until a person decides."),
      },
      {
        record: Control, fields: ["id", "name", "status", "component", "updated"],
        missing: {
          nobodyLooked: askMaker(7, "ask a person", "Ask what changed in the controls in the last quarter."),
          beingMade: goOn("Report on the controls in use at the year end, and leave out new ones."),
          lookedAndNone: goOn("Say plainly that the business has no written controls."),
          doesNotApply: goOn("Leave out a control that has nothing to do with the accounts."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only which controls changed in the last quarter."),
        },
        notGoodEnough: useInstead("a person", "Ask a manager whether a change matters to the accounts, because the date alone does not say."),
        changed: startAgain("Check whether the change belongs in a report that has not been filed."),
        takenBack: startAgain("Count the control among the ones that changed in the quarter it was dropped in."),
      },
    ],
    worksOut: [
      { what: "Whether a serious weakness stops the report from saying the controls worked", from: ["audit-finding.grade", "audit-finding.status"] },
      { what: "Which controls changed in the last quarter", from: ["control.updated", "audit.period_end"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_3,
    writes: [
      asksFor(
        "disclosure",
        "Finance asked for the report on the controls to be sent to the customers, suppliers or partners who rely on this service.",
        { from: ["service.name", "service.users", "audit.period_end", "audit.conclusion", "control.name"], by: "worked out by code" },
        ["audit.id", "service.id"],
      ),
    ],
    reads: [
      {
        record: Audit, fields: ["id", "kind", "status", "criteria[]", "party", "period_start", "period_end", "reported_on", "conclusion", "report"],
        missing: {
          nobodyLooked: askMaker(10, "go on without it", "Ask whether the controls were examined, and tell whoever asked that no report is ready."),
          beingMade: wait(21, "go on without it", "Wait for the examination, then give whoever asked the date it is expected."),
          lookedAndNone: stop("Nobody has examined the controls, so say so and claim nothing."),
          doesNotApply: goOn("No outside opinion was bought, so send the business's own statement and call it that."),
          mayNotBeSeen: askMaker(7, "stop", "Ask for the part that may be shared outside."),
        },
        notGoodEnough: askMaker(7, "stop", "Ask for the period or the conclusion, because a report without them can mislead."),
        changed: startAgain("Ask for the new report to be sent as well, because those who have the old one would go on relying on it."),
        takenBack: stop("Send no more copies, and ask a person whether those who have one must be told."),
      },
      {
        record: Control, fields: ["id", "name", "objective", "status", "component"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Ask for the controls, because the report describes them."),
          beingMade: goOn("Describe only the controls in use."),
          lookedAndNone: stop("The business has no written controls, so there is nothing to report."),
          doesNotApply: goOn("Leave out a control that has nothing to do with this service."),
          mayNotBeSeen: goOn("Describe what the control is for, and leave out how it works, which could help a thief."),
        },
        notGoodEnough: goOn("Leave out a control that is only proposed, because it protects nobody yet, and say so when none is left to describe."),
        changed: startAgain("Use the change in the next report, and leave copies already sent as they are."),
        takenBack: startAgain("Take the control out of a report not yet sent, and say so when none is left to describe."),
      },
      {
        record: Service, fields: ["id", "name", "status", "description", "users", "supplier", "connections[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder which service the reader uses."),
          beingMade: goOn("Leave out a service that is not running yet."),
          lookedAndNone: stop("The reader uses no service of ours, so there is nothing to assure them of."),
          doesNotApply: goOn("The reader buys goods and not a service, so report on the controls over their orders and bills."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the service's name and what it does."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask which outside suppliers it relies on, and say in the report that they were not listed."),
        changed: startAgain("Describe the service as it is now in a report not yet sent."),
        takenBack: stop("The service has ended, so send no new report on it."),
      },
    ],
    worksOut: [{ what: "How many days ago the period the report covers ended", from: ["audit.period_end"] }],
    waitsFor: [],
  },
  {
    activity: E9_8_3_4,
    writes: [],
    because: "It gathers test results, weaknesses and fixes that others have already written down, and managers and the board see them in the internal controls report.",
    reads: [
      {
        record: Control, fields: ["id", "name", "status", "component", "tested_every"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Ask for the list of controls, because the report cannot show gaps without it."),
          beingMade: goOn("Report on the controls in use, and list the ones on their way."),
          lookedAndNone: goOn("Report that the business has no written controls, which managers need to know."),
          doesNotApply: goOn("Leave out a control that no longer applies."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask how many controls there are and how many are in use."),
        },
        notGoodEnough: goOn("List a control that does not say how often it is tested as a gap, and do not call its test late."),
        changed: goOn("Use the change in the next report."),
        takenBack: goOn("Leave the control out of the next report and say that it was dropped."),
      },
      {
        record: ControlTest, fields: ["id", "control", "tested_on", "exceptions", "result", "finding"],
        missing: {
          nobodyLooked: goOn("Show every control as not tested, which is what managers need to see."),
          beingMade: goOn("Show the last finished test and its date."),
          lookedAndNone: goOn("Show the controls as not tested."),
          doesNotApply: goOn("Show that the control did not have to run in this period."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the results without what was read, because some tests look at pay."),
        },
        notGoodEnough: goOn("Show a test with no result as not tested."),
        changed: startAgain("Draw a corrected report beside the one already read."),
        takenBack: startAgain("Show the control as not tested in a corrected report."),
      },
      {
        record: AuditFinding, fields: ["id", "status", "criterion", "condition", "effect", "grade", "owner", "due"],
        missing: {
          nobodyLooked: goOn("Show the failed tests, and say that nobody has written up why they failed."),
          beingMade: goOn("Show the finding as being written."),
          lookedAndNone: goOn("Report that no weakness was found."),
          doesNotApply: goOn("Report that no weakness was found."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask how many are open and how serious, and give the rest to the board alone."),
        },
        notGoodEnough: goOn("List a weakness that names no owner as one nobody answers for."),
        changed: goOn("Use the change in the next report, unless it is now serious, and then tell managers at once."),
        takenBack: goOn("Leave it out of the next report and say why it was withdrawn."),
      },
      {
        record: CorrectiveAction, fields: ["id", "finding", "status", "owner", "steps[].step", "steps[].due", "steps[].done", "target_date", "verified_on"],
        missing: {
          nobodyLooked: goOn("Show each weakness as having no fix."),
          beingMade: goOn("Show the fix as being planned."),
          lookedAndNone: goOn("Show each weakness as having no fix."),
          doesNotApply: goOn("There is no weakness to fix."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only for the date of each fix and whether it is late."),
        },
        notGoodEnough: goOn("Do not count a step with no date as late, because nobody promised one."),
        changed: goOn("Use the new date or owner in the next report, and show that the date moved."),
        takenBack: startAgain("Show the weakness as having no fix in a corrected report."),
      },
      {
        record: Board, fields: ["boards[].kind", "boards[].meets", "boards[].seats[].person"],
        missing: {
          nobodyLooked: goOn("Send the report to the founder."),
          beingMade: goOn("Send the report to the founder until the board is formed."),
          lookedAndNone: goOn("The business has no board, so the founder reads the report."),
          doesNotApply: goOn("The business has no board, so the founder reads the report."),
          mayNotBeSeen: goOn("Send the report to the founder, who passes it on."),
        },
        notGoodEnough: goOn("Send the report to the members who are named."),
        changed: goOn("Send the next report to the new members."),
        takenBack: goOn("Send the report to the founder until it is clear who sits on the board."),
      },
    ],
    worksOut: [
      { what: "Which tests are overdue", from: ["control-test.control", "control-test.tested_on", "control.tested_every"] },
      { what: "Whether the controls work, grouped by kind of control", from: ["control.component", "control-test.control", "control-test.result"] },
      { what: "Which controls do not say how often they are tested", from: ["control.tested_every", "control.status"] },
      { what: "Which weaknesses are open, the most serious first, and who must answer each", from: ["audit-finding.status", "audit-finding.grade", "audit-finding.owner"] },
      { what: "Which promised fixes are late", from: ["corrective-action.status", "corrective-action.steps[].due", "corrective-action.steps[].done"] },
      { what: "Which members of the board the report goes to", from: ["board.boards[].kind", "board.boards[].seats[].person"] },
    ],
    waitsFor: [],
  },
];
