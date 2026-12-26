// Internal controls (9.8): what the activities that write no record on main should write.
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
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { E9_8_1_1, E9_8_1_4, E9_8_1_5, E9_8_3_1, E9_8_3_2, E9_8_3_3, E9_8_3_4 } from "../handles.ts";
import { askMaker, goOn, startAgain, stop, useInstead, wait, type Fills, type SilentActivity } from "./shape.ts";

/** The parts of a new request that are filled the same way whatever is asked for. */
const newRequest: readonly Fills[] = [
  { field: "id", from: ["a new id made from what is asked and the date"], by: "worked out by code" },
  { field: "from", from: ["the number of this activity"], by: "worked out by code" },
  { field: "raised", from: ["the day it is raised"], by: "worked out by code" },
  { field: "status", from: ["a new request always starts as requested"], by: "worked out by code" },
];

export const internalControlActivities: readonly SilentActivity[] = [
  {
    activity: E9_8_1_1,
    writes: [
      {
        record: Request,
        asserts: "Finance asked for a board of directors to be formed, or for an empty or missing seat on it to be filled.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["a change to the board record, which only the founders may make"], by: "worked out by code" },
          { field: "about", from: ["board.boards[].seats[].type", "obligation.title", "people.people[].skills[]"], by: "answered by a model" },
          { field: "basis[]", from: ["obligation.id", "the board record as it stood"], by: "copied" },
        ],
      },
      {
        record: Request,
        asserts: "Finance asked for an audit committee to be set up, with these duties and these people proposed for it.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["an org unit record of the committee kind, which Human capital keeps"], by: "worked out by code" },
          { field: "about", from: ["board.boards[].seats[].person", "people.people[].skills[]", "obligation.title"], by: "answered by a model" },
          { field: "basis[]", from: ["obligation.id", "the board record as it stood"], by: "copied" },
        ],
      },
    ],
    reads: [
      {
        record: Board, fields: ["boards[].id", "boards[].kind", "boards[].seats[].person", "boards[].seats[].type", "boards[].reserved_matters[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder whether the business has a board and who sits on it."),
          beingMade: wait(14, "ask a person", "The board is being formed, so wait before asking for a committee of it."),
          lookedAndNone: goOn("The business has no board, so ask for one only if the law, an investor or the founders want it."),
          doesNotApply: stop("This kind of business needs no board, so the owners oversee the books themselves."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the names and the kind of each seat."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask which members are independent, and propose only the ones who are known to be."),
        changed: startAgain("Check that the committee still has an independent member, and ask only for what is now missing."),
        takenBack: stop("Hold the requests until it is clear who sits on the board."),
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
        takenBack: startAgain("Take the name out of the request and ask for another person."),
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
        notGoodEnough: askMaker(7, "ask a person", "Ask for the law or clause the duty comes from."),
        changed: startAgain("Check the board and the committee against the new duty."),
        takenBack: goOn("Tell the founder that nothing now requires it, and leave what was already formed as it is."),
      },
    ],
    worksOut: [{ what: "Whether the committee has an independent member and one who can read accounts", from: ["board.boards[].seats[].type", "board.boards[].seats[].person", "people.people[].skills[]"] }],
    waitsFor: [],
  },
  {
    activity: E9_8_1_4,
    writes: [
      {
        record: Request,
        asserts: "Finance asked for this thing that could go wrong in this process to be put on the list of risks.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["a risk record, which Risk and compliance keeps"], by: "worked out by code" },
          { field: "about", from: ["process.name", "process.steps[].do", "process.steps[].control_point"], by: "answered by a model" },
          { field: "basis[]", from: ["process.id"], by: "copied" },
        ],
      },
      {
        record: Request,
        asserts: "Finance asked for a figure that shows whether this process does what it is for, and how far it may slip.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["a metric record, which Capabilities keeps"], by: "worked out by code" },
          { field: "about", from: ["process.purpose", "process.measures.cycle_time_days", "process.measures.rework_rate"], by: "answered by a model" },
          { field: "basis[]", from: ["process.id"], by: "copied" },
        ],
      },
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
        notGoodEnough: askMaker(7, "go on without it", "Ask what the process is for, and look at the steps that are written."),
        changed: startAgain("Look only at the steps that changed, and ask only for risks not yet asked for."),
        takenBack: stop("Withdraw the requests that nobody has answered yet, because the process is no longer run."),
      },
      {
        record: Risk, fields: ["id", "title", "cause", "status", "related[]", "likelihood.low", "likelihood.high", "impact.low", "impact.high"],
        missing: {
          nobodyLooked: goOn("Ask for every risk found, and say that nobody checked the list for the same one."),
          beingMade: wait(7, "go on without it", "Wait for the list, so that the same risk is not asked for twice."),
          lookedAndNone: goOn("No risk is listed for this process, so ask for each one found."),
          doesNotApply: goOn("No risk is listed for this process, so ask for each one found."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the titles alone, to avoid asking twice."),
        },
        notGoodEnough: goOn("Ask for the missing cause or likelihood to be filled in, and not for a second risk."),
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
        takenBack: startAgain("The risk has nothing holding it down again, so tell its owner."),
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
      { what: "What the listed risks of the process could cost in a year", from: ["risk.likelihood.low", "risk.likelihood.high", "risk.impact.low", "risk.impact.high"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_1_5,
    writes: [{
      record: Request,
      asserts: "Finance asked for these limits on how much risk each part of the business may take to be put in the risk policy.",
      fields: [
        ...newRequest,
        { field: "wants", from: ["a change to the risk policy, which Risk and compliance keeps"], by: "worked out by code" },
        { field: "about", from: ["org-unit.name", "risk.category", "policy.limits[].amount.value", "a figure a person gives for each part of the business"], by: "answered by a person" },
        { field: "basis[]", from: ["policy.id", "risk.id", "org-unit.id"], by: "copied" },
      ],
    }],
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
        takenBack: stop("Withdraw a request nobody has answered, because the parts have no whole to fit in."),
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
        changed: goOn("Keep the limits, because a bigger risk is no reason to accept more."),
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
      { what: "How much risk each kind carries today against its limit", from: ["risk.category", "risk.likelihood.high", "risk.impact.high", "policy.limits[].amount.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_1,
    writes: [{
      record: Request,
      asserts: "Finance asked for the signed letter on the controls to be sent to the outside auditor.",
      fields: [
        ...newRequest,
        { field: "wants", from: ["a disclosure record, which logs the exact copy sent and who approved it"], by: "worked out by code" },
        { field: "about", from: ["audit.party", "audit.period_end", "audit.conclusion"], by: "worked out by code" },
        { field: "basis[]", from: ["audit.id", "control-test.id", "audit-finding.id", "corrective-action.id"], by: "copied" },
      ],
    }],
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
        takenBack: stop("Stop a letter not yet sent, and ask the signer to tell the auditor if it has gone."),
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
        notGoodEnough: goOn("Count a test with no result as not tested."),
        changed: startAgain("Draft a new letter if a result changed, and keep the signed one beside it."),
        takenBack: startAgain("Count the control as not tested, and draft a new letter beside the signed one."),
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
        takenBack: startAgain("Take it out of the next letter, and ask the signer whether the auditor should be told why."),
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
      { what: "Which controls worked, which failed and which were not tested", from: ["control-test.control", "control-test.result", "control-test.tested_on"] },
      { what: "Which weaknesses reported before are still open", from: ["audit-finding.status", "corrective-action.finding", "corrective-action.verified_on"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_2,
    writes: [
      {
        record: Request,
        asserts: "Finance asked for the yearly report on the controls to be filed with the regulator or exchange that requires it.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["a filing record, which Risk and compliance keeps"], by: "worked out by code" },
          { field: "about", from: ["obligation.title", "obligation.authority", "obligation.due_date", "audit.period_end"], by: "worked out by code" },
          { field: "basis[]", from: ["obligation.id", "audit.id", "audit-finding.id"], by: "copied" },
        ],
      },
      {
        record: Request,
        asserts: "Finance asked for the same report to be sent to the owners and lenders who are due a copy.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["a disclosure record, which logs the exact copy sent and who approved it"], by: "worked out by code" },
          { field: "about", from: ["obligation.title", "obligation.authority", "obligation.due_date", "audit.period_end"], by: "worked out by code" },
          { field: "basis[]", from: ["obligation.id", "audit.id", "audit-finding.id"], by: "copied" },
        ],
      },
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
        notGoodEnough: askMaker(5, "ask a person", "Ask for the date or the rule it comes from."),
        changed: startAgain("Ask again with the new date, and withdraw the earlier request if nobody has answered it."),
        takenBack: stop("Withdraw a request nobody has answered, and leave a filed report as it is."),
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
        takenBack: stop("Stop a report not yet filed, and tell the founder at once if it has been."),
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
        takenBack: startAgain("Say in the next report that the control was dropped."),
      },
    ],
    worksOut: [
      { what: "Whether the report may say the controls worked", from: ["audit.conclusion", "audit-finding.grade", "audit-finding.status"] },
      { what: "Which controls changed in the last quarter", from: ["control.updated", "audit.period_end"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_8_3_3,
    writes: [{
      record: Request,
      asserts: "Finance asked for the report on the controls to be sent to this customer, supplier or partner.",
      fields: [
        ...newRequest,
        { field: "wants", from: ["a disclosure record, which logs the exact copy sent and who approved it"], by: "worked out by code" },
        { field: "about", from: ["service.name", "audit.period_end", "the customer, supplier or partner who asked"], by: "worked out by code" },
        { field: "basis[]", from: ["audit.id", "service.id"], by: "copied" },
      ],
    }],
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
        changed: startAgain("Draft a new report beside the one sent, and ask who should have it."),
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
        notGoodEnough: goOn("Leave out a control that does not say what it is for."),
        changed: startAgain("Use the change in the next report, and leave copies already sent as they are."),
        takenBack: startAgain("Take the control out of the next report, and ask a person whether readers must be told."),
      },
      {
        record: Service, fields: ["id", "name", "status", "description", "supplier", "connections[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder which service the reader uses."),
          beingMade: goOn("Leave out a service that is not running yet."),
          lookedAndNone: stop("The reader uses no service of ours, so there is nothing to assure them of."),
          doesNotApply: goOn("The reader buys goods and not a service, so report on the controls over their orders and bills."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the service's name and what it does."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask which outside suppliers it relies on, and say in the report that they were not listed."),
        changed: startAgain("Describe the service as it is now in the next report."),
        takenBack: stop("The service has ended, so send no new report on it."),
      },
    ],
    worksOut: [{ what: "Whether the report is still recent enough to rely on", from: ["audit.period_end", "audit.reported_on"] }],
    waitsFor: [],
  },
  {
    activity: E9_8_3_4,
    writes: [],
    because: "It gathers test results, weaknesses and fixes that others have already written down, and managers and the board see them in the internal controls report.",
    reads: [
      {
        record: Control, fields: ["id", "name", "status", "owner", "component", "tested_every"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Ask for the list of controls, because the report cannot show gaps without it."),
          beingMade: goOn("Report on the controls in use, and list the ones on their way."),
          lookedAndNone: goOn("Report that the business has no written controls, which managers need to know."),
          doesNotApply: goOn("Leave out a control that no longer applies."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask how many controls there are and how many are in use."),
        },
        notGoodEnough: goOn("List a control with no owner as a gap."),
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
        notGoodEnough: goOn("Put a finding with no grade near the top until somebody grades it."),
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
        notGoodEnough: goOn("Show a fix with no owner or date as not planned."),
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
      { what: "Which tests are overdue", from: ["control-test.tested_on", "control.tested_every"] },
      { what: "Whether the controls work, grouped by kind of control", from: ["control.component", "control-test.result"] },
      { what: "Which promised fixes are late", from: ["corrective-action.steps[].due", "corrective-action.steps[].done"] },
    ],
    waitsFor: [],
  },
];
