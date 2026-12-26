// What was turned down among the drafts of 2026-12-23, and where the contents that waited for it go instead.
import { E8_1_2_2, E8_1_2_4, E8_1_4_4, E8_1_4_5, E8_1_5_4, E8_1_5_6, E8_1_5_7, E8_1_6_5, E8_1_7_1, E8_2_3_4, E8_2_4_3, E8_2_4_5, E8_3_3_8, E8_3_8_6, E8_4_2_4, E8_4_2_5, E8_5_2_5, E8_6_2_1, E8_6_2_2, E8_6_2_3, E8_6_2_7, E8_6_3_1, E8_6_3_4, E8_6_4_3, E8_6_4_5, E8_6_4_7, E8_6_4_9, E8_7_6_6, E8_7_7_3 } from "../handles.ts";
import type { Moved, Refused } from "./shape.ts";

/** Drafts that get no record type. */
export const REFUSED: readonly Refused[] = [
  {
    type: "it-opportunity",
    why: "An idea for a better use of the systems is an idea on an open decision about which ideas to take up. That decision already holds any number of ideas at once, each with who put it forward, why and what it rests on, and it keeps the reason one was dropped.",
    contents: [
      { activity: E8_1_4_4, at: 0, goes_to: "decision-record.candidates[].label says what could be done, candidates[].why says why, and candidates[].evidence[] names what pointed to it. All three exist today." },
      { activity: E8_1_4_4, at: 1, goes_to: "decision-record gains candidates[].serves, the ids of the goals an idea is for. It belongs to the whole business." },
      { activity: E8_1_5_7, at: 1, goes_to: "change-request gains prompted_by, the ids of the readings, incidents and findings that led to it. It is IT's own type, and an improvement to a running service is already written there." },
    ],
  },
  {
    type: "it-service-level",
    why: "service-level already holds a promise about how well a service runs, whether it is made to a customer, inside the business or by a supplier, and IT is already to write the inside ones there. It lacks the link to an IT service and three smaller fields. Two types would give one promise two homes.",
    contents: [
      { activity: E8_1_5_4, at: 0, goes_to: "service-level gains service, the id of the IT service the promise is about. Service Delivery adds it." },
      { activity: E8_2_4_3, at: 5, goes_to: "service-level.targets[].measures and targets[].target hold the level today, and the same new field service ties them to the entry in the catalog." },
      { activity: E8_1_2_4, at: 6, goes_to: "service-level.targets[].target and service-level.effective_from exist today. Each step is a promise that starts on its own day and stays a draft until both sides agree, and the new field service says what it is for." },
      { activity: E8_1_5_6, at: 0, goes_to: "service-level gains agreed, one line for each side with who said yes and on which day. Service Delivery adds it." },
      { activity: E8_1_5_6, at: 1, goes_to: "service-level gains user_duties, what the people who use the service must do for the promise to hold. Service Delivery adds it." },
      { activity: E8_1_7_1, at: 1, goes_to: "service-level gains targets[].metric, the id of the metric that measures the target. Its latest metric-reading.value is the result, read again each time and never copied. Service Delivery adds it." },
    ],
  },
  {
    type: "architecture-version",
    why: "The draft gathers facts that belong to other records: what runs and what it passes on, whether a design keeps the rules, what meets a requirement, and what was moved. What is left is the design of one system, and whether that gets a record of its own is the choice below.",
    contents: [
      { activity: E8_1_2_2, at: 2, goes_to: "configuration-item gains passes, one line for each other system it sends data to, with what is sent. It is IT's own type, and this is about systems that run today." },
      { activity: E8_1_4_5, at: 5, goes_to: "decision-record.reasons[] on the open choice of a design exists today: a claim for each rule, for or against, with the architecture principle cited in reasons[].citations[].ref." },
      { activity: E8_1_6_5, at: 5, goes_to: "requirement gains met_by, the ids of the system, service or project that will meet it. Strategy adds it, and a requirement with none is then easy to find." },
      { activity: E8_4_2_5, at: 6, goes_to: "change-request.title, change-request.reason and change-request.status exist today. Each move of a kind of record is one change: those fulfilled since the last version are what changed, and the reason says what no longer served." },
    ],
  },
  {
    type: "project-advice",
    why: "Advice on a project is given while a person still has to decide whether and how it starts. The open decision already takes reasons for and against, other ideas and what each rests on, with who put them forward. Kept apart from it, the advice could be missed by the person who decides.",
    contents: [
      { activity: E8_2_3_4, at: 1, goes_to: "decision-record.reasons[] exists today: one claim for each principle, for it when the project keeps to it and against it when not, with the reviewer's remark in the claim and the principle cited in reasons[].citations[].ref." },
      { activity: E8_2_3_4, at: 2, goes_to: "decision-record.candidates[].patch[] exists today: it names the project, the field and the new value, with candidates[].why as the reason. If the person agrees, the project is changed from it." },
      { activity: E8_2_3_4, at: 3, goes_to: "decision-record.candidates[].label says when to start it, such as now, after another project or not at all. candidates[].why gives the reason and candidates[].evidence[] the research behind it. All three exist today." },
      { activity: E8_2_3_4, at: 5, goes_to: "project gains touches.systems[] and touches.connections[], the ids of the systems and connections it will disturb. Capabilities has specified both, since they are true of the project whoever reviews it." },
    ],
  },
  {
    type: "system-of-record",
    why: "Which system holds a kind of record, and which role answers for it, is already one line of the business's map of its sources. A second record for the same line could say something else, and nobody would know which was right.",
    contents: [
      { activity: E8_4_2_4, at: 1, goes_to: "knowledge-sources gains rules[].steward, the role that keeps that kind of record right from day to day, beside rules[].owner. It belongs to the whole business." },
      { activity: E8_4_2_5, at: 2, goes_to: "change-request.title and change-request.description exist today and already name the new home, one change for each kind of record that should move. A kind of record with no such change stays where the map says it is." },
    ],
  },
  {
    type: "implementation-plan",
    why: "The steps of a change are part of the change. A person approves the change request after it is planned and before anything moves, so a plan beside it would ask for a second yes to the same thing. Work that is bigger than one change is a project, whose steps the project plan of Capabilities holds.",
    contents: [
      { activity: E8_2_4_5, at: 2, goes_to: "project.budget for the money, project.ends for the last day, and two fields that Capabilities adds: project.hours_allowed for the hands, and project.scope.limits[] for the rest, such as a signed agreement it must keep to." },
      { activity: E8_5_2_5, at: 7, goes_to: "change-request.steps[], a new field of IT's own, on the change that takes the service out of use. Each step says what is done, who does it, when it starts, how many hours it takes, which steps it waits for, when it ended and how." },
      { activity: E8_6_2_1, at: 4, goes_to: "change-request.steps[], the same new field. What is done about a danger before the change goes in is a step with somebody to do it." },
      { activity: E8_6_2_2, at: 3, goes_to: "change-request.steps[], the same new field, with when each step starts and which steps it waits for." },
      { activity: E8_6_2_3, at: 3, goes_to: "change-request.steps[], the same new field, with who does each step and its hours. The total is added up from them." },
      { activity: E8_6_2_3, at: 5, goes_to: "change-request.workaround, a new field of IT's own for how people go on working while the service is down, named as it is on incident." },
      { activity: E8_6_2_3, at: 6, goes_to: "change-request.needs[], a new field of IT's own. Each line says what must be in place before the first step and whether it is." },
      { activity: E8_6_3_4, at: 7, goes_to: "software-release.carried_out_by, a new field of IT's own, named as it is on change-request." },
      { activity: E8_6_4_3, at: 1, goes_to: "change-request.steps[], the same new field, on the change that brings the system into use, with when each step ended and how." },
      { activity: E8_6_4_5, at: 2, goes_to: "change-request.steps[], the same new field, read through software-release.changes[] when a release carries several changes." },
      { activity: E8_7_7_3, at: 1, goes_to: "change-request.needs[], the same new field, for the access, the licenses and the copies that configuration-item.depends_on[] leaves out." },
      { activity: E8_7_7_3, at: 2, goes_to: "change-request.steps[], the same new field, on the change that puts the component in." },
      { activity: E8_6_3_4, at: 2, goes_to: "change-request.after[], a new field of IT's own that names the changes that must go in before this one. It waited for the calendar, and a window that comes back every week cannot hold the order of the changes in one of them." },
      { activity: E8_6_3_4, at: 3, goes_to: "Worked out from change-request.services[], change-request.configuration_items[] and change-request.window, which exist. A clash that a person sees beyond these is settled by saying which goes first, in the new field change-request.after[]." },
    ],
  },
  {
    type: "release-package",
    why: "A version that is ready to go in is already said by three records: the version scope says what it carries, the change request says why and how it goes in and comes back, and the software release says which version went where. What was missing is a handful of fields on the last two, and the trial of the whole is a system test.",
    contents: [
      { activity: E8_6_2_3, at: 2, goes_to: "change-request.needs[], a new field of IT's own. Data that must be moved, converted or copied first is one of the things that must be in place before the first step." },
      { activity: E8_6_2_7, at: 4, goes_to: "change-request.rollback_data, a new field of IT's own for which copy of the data it goes back to and what becomes of what was entered since." },
      { activity: E8_6_4_5, at: 6, goes_to: "software-release.sha256, a new field of IT's own for the mark of the exact build, named as it is on artifact." },
      { activity: E8_6_4_7, at: 1, goes_to: "change-request.rollout_groups[].reached_by, a new field of IT's own beside who is in the group, for whether it updates itself, a tool pushes it or people open a link." },
      { activity: E8_6_4_7, at: 6, goes_to: "software-release.sha256, the same new field. Users compare their copy with it." },
      { activity: E8_6_4_9, at: 3, goes_to: "change-request.rollback, which exists and already holds these steps when the way back is planned. The release names its changes in software-release.changes[]." },
      { activity: E8_6_4_9, at: 4, goes_to: "incident.resolution and incident.data_lost_hours, which exist, on the incident that made the business go back. software-release.incidents[] names it." },
      { activity: E8_7_7_3, at: 0, goes_to: "configuration-item.version for the version in use, configuration-item.baseline.version for the one agreed to replace it, and configuration-item.planned_retirement.replaced_by when another item takes over. All three exist, beside the name and the environment." },
    ],
  },
  {
    type: "system-output",
    why: "A report, an export or a print is an artifact, which already says what it shows, which records it is made from, its form and who it is for. The activity that makes these copies is specified to write artifact. A copy that leaves the business is a disclosure.",
    contents: [
      { activity: E8_7_6_6, at: 5, goes_to: "artifact.data_class, a new field for the most sensitive thing the copy shows, in the four words configuration-item uses, with details about people counted as confidential or stricter. The whole business owns artifact and adds it." },
      { activity: E8_7_6_6, at: 6, goes_to: "artifact.destroy_by, a new field for the day the copy must be taken down or destroyed. The whole business owns artifact and adds it." },
    ],
  },
  {
    type: "remediation-review",
    why: "No content of the register waits for it, and harm to land, air or water is not IT's to judge. Risk and Compliance has drafted the record of the contaminated site, which compares the ways of treating it, and the yes or no to one of them is a decision record.",
    contents: [],
  },
  {
    type: "access-review",
    why: "The round is an audit already, and an account that is wrong is already an audit finding. What was missing is one answer for each account, and that is a fact about the account. user-account.reviewed holds the last answer, who gave it, when and in which round, and the version history keeps the answers of earlier rounds. Its one content is listed under user-account.",
    contents: [],
  },
  {
    type: "it-threat-assessment",
    why: "One dated look at the systems, with what was in, what was left out and what was concluded, is what an audit record says, and IT already asks for one for each look at an application and each round through the accounts. Each danger found is a risk and each weak point an audit finding. Only two contents wait for it, and looking for dangers is no different in the other functions, so a type for IT alone would soon have a twin.",
    contents: [
      { activity: E8_3_3_8, at: 0, goes_to: "audit.scope says what was looked at and what was left out, and audit.period_start and audit.period_end say on which days" },
      { activity: E8_3_3_8, at: 1, goes_to: "audit.criteria[] names the risk policy or the outside standard whose rules set the method and the scales. audit.limitations, a new field that Risk and Compliance adds, says what was taken for granted, what could not be looked at and how sure the assessors are" },
    ],
  },
];

/** Single contents that waited for a type that passed and is no home for them. */
export const MOVED: readonly Moved[] = [
  {
    activity: E8_1_6_5, at: 1, waited_for: "it-customer-need", why: "Many requirements come from a goal, and no group raised them as a need.",
    goes_to: "requirement gains kind: what a system does, how well it runs, its equipment, its software or its data. Strategy adds it.",
  },
  {
    activity: E8_6_3_1, at: 5, waited_for: "it-customer-need", why: "A change such as a security repair answers nobody's need.",
    goes_to: "change-request gains if_not_made, what happens when the change is not made. It is IT's own type.",
  },
  {
    activity: E8_3_8_6, at: 4, waited_for: "security-alert", why: "The proof is about the break-in and not about the warning, and a break-in that a customer or a supplier reports has no warning to hang it on.",
    goes_to: "incident gains evidence[]: where each log or copy is kept, the day it was put there, and the mark (sha256) taken that day, which shows that it was not altered. It is IT's own type.",
  },
];
