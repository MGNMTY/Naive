// The record types Capabilities' documents need and main does not have: a proposal, not agreed yet, and read by no
// generator. Twenty-two were drafted on 2026-12-23 and four more were owed with no draft. Each is held here to one rule:
// a record is a fact the business asserts, never a document, a section of one, or a figure worked out from other records.
//
//   FACTS     the types that pass, why each is a fact, and the type on main that comes nearest with a field it lacks.
//             new-record-types.ts holds their fields, their class, who writes them and the contents each one settles
//   INPUTS    what the activity that writes one does about an input that is not as it should be. What becomes of a record a
//             person already approved is not settled here
//   FOLDED    a draft that gets no type, and where its facts go
//   DROPPED   a field of a draft that is not stored, and why
//   READERS   a record that can harm the person who raised it: who may read what, and what the store cannot keep apart yet
//
// new-types-test.ts holds this page to the register and the record schemas; new-types-acceptance-test.ts fails for each type until it is agreed and built.

export type Fact = { readonly fact: string; readonly near: { readonly type: string; readonly lacks: string } };

export const FACTS: Readonly<Record<string, Fact>> = {
  "analysis-result": {
    fact: "This analysis, run on this day on this data, found these figures.",
    near: { type: "pre-registration", lacks: "results[].low" },
  },
  "content-group": {
    fact: "The business sorts its content into this group, and this is what belongs in it.",
    near: { type: "glossary", lacks: "terms[].broader" },
  },
  "content-review": {
    fact: "This reader read this article on this day, and this is what they found and advise.",
    near: { type: "evidence", lacks: "fixes" },
  },
  "data-set": {
    fact: "This set of data exists, covers this, and was made in this way.",
    near: { type: "raw-source", lacks: "steps" },
  },
  "ehs-event": {
    fact: "On this day, at this place, this happened, and it hurt this many people this badly or nobody at all.",
    near: { type: "incident", lacks: "harm[].level" },
  },
  "emergency-plan": {
    fact: "At this place, when this happens, these people take charge and these steps are followed.",
    near: { type: "continuity-plan", lacks: "meeting_place" },
  },
  "environmental-aspect": {
    fact: "This thing the business does touches the environment in this way, and it does or does not matter enough to act on.",
    near: { type: "risk", lacks: "effects[].on" },
  },
  "organizational-change": {
    fact: "How people work is to move from this to that, and this is what the move alters, who speaks for it and what stands for and against it.",
    near: { type: "project", lacks: "future_state" },
  },
  "performance-assessment": {
    fact: "On this day this person judged how well this did, and named what explains it.",
    near: { type: "audit", lacks: "causes[].cause" },
  },
  "process-improvement": {
    fact: "This process was not good enough in this way, this was changed or tried, and this is what came of it.",
    near: { type: "corrective-action", lacks: "trials[].found" },
  },
  "project-step": {
    fact: "This piece of work belongs to this project, this person does it, and it is due or was done on this day.",
    near: { type: "project", lacks: "milestones[].by" },
  },
  "quality-characteristic": {
    fact: "This trait of this product or process must stay between these limits.",
    near: { type: "metric", lacks: "lowest" },
  },
  "sustainability-topic": {
    fact: "This subject is, or is not, one the business must answer for, and these duties, policies and pieces of work fall under it.",
    near: { type: "policy", lacks: "material" },
  },
};

export const INPUTS: Readonly<Record<string, { readonly missing: string; readonly poor: string; readonly changed: string; readonly taken_back: string }>> = {
  "analysis-result": {
    missing: "When there is no prepared set, it waits. When no plan was fixed beforehand, it goes on and leaves the plan empty, so the reader can see that.",
    poor: "When something the method takes for granted does not hold, it says so beside that assumption and proposes a method that suits the data.",
    changed: "When the data changes, a new result is made on the new set, and the old one stays.",
    taken_back: "When a set is withdrawn, the results that name it are marked, and nothing new is drawn from them.",
  },
  "content-group": {
    missing: "When no list of subjects exists, it proposes the first few groups from the articles and the questions people have asked, and a person agrees the names.",
    poor: "When two groups could both take the same article, it asks a person which one does, and writes the answer in what each covers.",
    changed: "When articles appear that fit no group, it proposes a new group or a wider meaning for one there is.",
    taken_back: "When a group is retired, the articles sorted into it are listed, so a person can say where each goes.",
  },
  "content-review": {
    missing: "When there is no article to read, or the rule it should be held to is not on record, it waits for the article, and marks the check as not checked for the rule.",
    poor: "When an article gives no source for a claim, the check for truth is not passed, and the claim is named in what was found.",
    changed: "When the article or the rule changes, the review stays as it was, and a new reading is proposed.",
    taken_back: "When the article is retired, the review stays as history and no new reading is proposed.",
  },
  "data-set": {
    missing: "When a source cannot be read, it records what was wanted and what was received, and says plainly that the set is short.",
    poor: "When rows are double, damaged or not what was asked for, they are not taken in silently. Each step that removes some says why and how many.",
    changed: "When the source holds newer data, a new set is proposed, and the set an answer rests on is left as it is.",
    taken_back: "When the right to use a source ends, the set is marked with every set and result made from it, and a person decides what is deleted.",
  },
  "ehs-event": {
    missing: "When nobody can say yet who was there or how bad it is, the event is written at once with the day, the place and what happened, and the rest is asked for. When the law on reporting is not on the register, the person in charge is asked today whether an authority must be told.",
    poor: "When two accounts disagree, what_happened says only what both hold and the difference goes to the postmortem. A name or a medical detail in an account is left out.",
    changed: "When the harm turns out worse, the change is put to a person at once, because it can bring a duty to report within hours.",
    taken_back: "When the event turns out not to have happened, a person is asked to withdraw it. An authority that was told already is told again.",
  },
  "emergency-plan": {
    missing: "When no place is on record, it asks where people work. When nobody is named to take charge, no plan is put forward and the person who runs the place is asked for one.",
    poor: "When the risks on record are not judged for this place, a person walks through it and says what could happen there before the plan is put forward.",
    changed: "When people, rooms, substances or the way out change, a change to the plan is proposed and the approved plan is marked as possibly out of date.",
    taken_back: "When a risk it covers is withdrawn, the emergency is marked for a person to look at. When the place is left, a person is asked to retire the plan.",
  },
  "environmental-aspect": {
    missing: "When there is no product, process or place on record, it waits, because there is nothing to judge. A supplier that gives no facts is entered with its effect and no score.",
    poor: "When the facts allow only a guess, the entry is proposed without scores and a person is asked for them.",
    changed: "When a material, a supplier or a way of working changes, the entries that come from it are proposed again and the ones in force are marked.",
    taken_back: "When the product, place or supplier it comes from is gone, a person is asked to retire the entry.",
  },
  "organizational-change": {
    missing: "With no project there is no change to describe, so it waits until a project of the change exists. When the project already has a change record, that one is filled in and no second is made.",
    poor: "When the project does not say what is wrong today, ask the sponsor what people do now that has to be different.",
    changed: "When the project's problem or deliverables change, the change record is marked for a person to read again, and what a person has approved stays as it is.",
    taken_back: "When the project is cancelled, the change record is marked and a person is asked whether to cancel it too.",
  },
  "performance-assessment": {
    missing: "With no reading or record of the thing judged, it says which one is missing and waits for it.",
    poor: "When the readings rest on too few cases, the judgement is proposed as unclear and says why.",
    changed: "When a reading it rests on is corrected, the judgement is marked as resting on an older figure. A new look makes a new record.",
    taken_back: "When a reading it rests on is withdrawn, the judgement is marked, and a person decides whether to judge again.",
  },
  "process-improvement": {
    missing: "With no process written down there is nothing to improve, so it waits for the process.",
    poor: "When no reading or finding shows the problem, it asks what makes someone think the work is not good enough.",
    changed: "When a newer reading changes how large the problem is, the improvement is marked and its owner is told. What a rerun does to one already applied is left open.",
    taken_back: "When the record that showed the problem is withdrawn, the improvement is marked and its owner is asked whether it still stands.",
  },
  "project-step": {
    missing: "With no project there is nothing to split into steps, so it waits until one is proposed.",
    poor: "When the project does not say what it will produce, it asks the person who runs it for that first.",
    changed: "When what the project produces or its dates change, the steps it touches are named to the person who runs it. What a rerun does to a step already started is left open.",
    taken_back: "When the project is cancelled, its open steps are marked so that nobody starts one by mistake.",
  },
  "quality-characteristic": {
    missing: "When no customer has said what they need, it asks the founder what a customer would leave over, and names nothing by itself.",
    poor: "When a need is too vague to test, such as good service, it proposes a trait that can be counted or seen and asks a person whether that is what was meant.",
    changed: "When a case, a requirement or the product changes, it proposes the trait or its limits again and shows the new beside the old.",
    taken_back: "When the need or the requirement is withdrawn, the trait is marked as resting on nothing, and a person decides whether to retire it.",
  },
  "sustainability-topic": {
    missing: "When no duty or request on a subject is known, the subject is proposed only if the business has an effect on it, and the entry shows no duty.",
    poor: "When it is not clear which subject a duty falls under, a person is asked. The duty is not put under a subject by guess.",
    changed: "When a duty is added or its reach changes, the subject it falls under is proposed with it, and whether the subject is material is asked again.",
    taken_back: "When a duty no longer applies, its link is proposed to be taken off. The subject stays while the business still has an effect on it.",
  },
};

export const FOLDED: Readonly<Record<string, { readonly into: string; readonly why: string }>> = {
  "analysis-data-set": { into: "data-set", why: "A gathered set and a prepared set are the same thing at two moments, and one is made from the other." },
  "analytic-model": { into: "metric", why: "metric.information_need holds the question, metric.measurement_function the calculation, and metric.limitations what it takes for granted and what it cannot show. Only the bet it tests is missing." },
  "change-plan": { into: "organizational-change, project-stakeholder-register, project-step, employee-communication", why: "A plan is a document. The change is the fact, what it does to a group belongs to that group's entry, the work is rows of steps, and what people are told is a message." },
  "content-intelligence": { into: "metric-reading, once a search tool is connected", why: "It is counts, and nothing on record produces them yet." },
  "content-version": { into: "knowledge-article", why: "The store keeps every version. What is left are facts about the article itself." },
  "ehs-activity": { into: "exercise, training-plan, training-record, control and control-test", why: "A drill is an exercise, a course is a need in a training plan with a training record for each person, and a regular check is a control with its dated tests. The calendar is worked out from their dates and from obligations." },
  "ehs-support": { into: "service-request", why: "It already holds who asks, when, for what, by when, how urgent it is and the answer with its day. Two lacking facts are asked of its owner." },
  "environmental-impact": { into: "environmental-aspect", why: "The lasting thing is the aspect, which is the term ISO 14001 uses. A new judgement is a new version of the entry, and each figure is a metric reading." },
  "job-transition": { into: "organizational-change, project-stakeholder-register", why: "Which role becomes which is a fact about the change and is kept by role. Who holds a role today is read from org-unit, and what staff asked is feedback on the entry. One person's own terms, dates and worries are private and stay with the people records." },
  "maturity-scale": { into: "metric", why: "The levels are what a reading of one measure means, so they are a field of that metric." },
  "prepared-data-set": { into: "data-set", why: "A prepared set is a data set that names the sets it was made from." },
  "process-study": { into: "performance-assessment, metric-reading and process", why: "The steps are on process, the times are readings, and what goes wrong and why is a dated judgement." },
  "project-method-review": { into: "performance-assessment and process-improvement", why: "No content waits for it. What each project cost and brought is read from project and metric-reading, the judgement on the way of working is an assessment, and what should change is an improvement." },
  "project-plan": { into: "project and project-step", why: "The plan is a document. What it says about the project is on project, and each piece of work is a project-step." },
  "published-practice": { into: "benchmark-comparison", why: "It is known only as what the better performers in one comparison do. Its source is a reference." },
  "quality-plan": { into: "quality-characteristic, project-step, policy and decision-record", why: "A quality plan is a document. What it asserts is one trait and its limits at a time. The dates are steps of a project, the scope and standards are a policy, and the way chosen is a decision." },
  "readiness-check": { into: "survey, survey-response, metric, metric-reading, decision-record", why: "The survey holds the statements, scale, audience and dates. A response may leave the customer out, so staff can answer without a name, and each area or group has its own dated reading with how many answered. The metric's bands hold the line below which an area is not ready, and the advice to go or wait is a decision." },
  "reward-plan": { into: "people-program and reward-given", why: "Both are shared drafts. A reward program starts, ends and is approved on its own, which people-program holds, and each reward given is a record of its own. It still lacks what each thing given is worth, and how often or when it is given." },
  "tool-or-template": { into: "knowledge-article", why: "A template in use already has a title, a use, an owner and a review date there. A tool is a configuration-item." },
};

export const DROPPED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "change-plan": {
    "title": "The project has a name.",
    "why": "project.problem holds why it cannot wait, and if_not the rest.",
    "accountable": "project.manager and project.sponsor hold it.",
    "sponsor": "project.sponsor holds it.",
    "committed_on": "project-stakeholder-register.agreed holds what the sponsor agreed to and when.",
    "scope.changed_by": "decision-rights and design_team.asks_sponsor say who may widen it.",
    "impacts": "What the change does to a group is on its stakeholder entry.",
    "champions[].until": "No content asks for it, and the change's own end is enough.",
    "design_team.team": "The team is read from who does the steps.",
    "resources": "Each step names what it needs.",
    "steps": "They are project-step records.",
    "messages": "They are employee-communication records.",
    "related": "project.dependencies holds it.",
    "new_roles": "roles holds what each role becomes. The dates are milestones of the project.",
    "not_needed": "It speaks of sections of a document.",
    "measures": "project.benefits points at the metrics.",
    "undo": "change-request.rollback holds it for a system, and no waiting content asks for it.",
    "corrections": "What is put right is a step with a doer and a day.",
    "review_dates": "Only the next one is set ahead. Past ones are in the history.",
  },
  "content-group": {
    "version": "The store keeps every version.",
    "sorting_checks": "How alike people sort is a figure, so it is a metric reading.",
    "replaced_by": "No content asks for it. Where articles went is read from the articles.",
    "belongs": "Joined with excludes in covers, the SKOS scope note.",
    "excludes": "Joined with belongs in covers, the SKOS scope note.",
  },
  "content-review": {
    "version": "The version that stood on the day of the review is read from the store.",
    "moment": "Read from where the article stood on that day.",
    "readers": "knowledge-article.readers holds whom it is for.",
    "next_review": "knowledge-article.review_due holds it.",
    "score": "An overall grade is worked out from how many checks passed.",
  },
  "ehs-event": {
    "severity": "The worst harm is read from harm[]. One level for the whole event cannot count two deaths or one death beside a small cut.",
    "people[].private": "The person is written as withheld instead, so no id is kept that must then be hidden.",
    "asset": "No content or decision needs it. What failed is told in what_happened and in the postmortem.",
    "immediate_actions": "corrective-action.containment holds what stops the harm at once, with who and when.",
    "rule": "The obligation that asks for a report holds the law.",
    "record_by": "It follows from the day it happened and the law on the log.",
    "report.agency": "obligation.authority holds it.",
    "report.filing": "The filing and its receipt are kept on the obligation as its evidence.",
    "environmental_harm": "Kept as release_reached, without a value for none. Left out means nothing was released.",
  },
  "emergency-plan": {
    "title": "There is one plan for each place, so the place names it.",
    "events[].harm": "The risk each emergency was judged under holds how likely and how bad it is.",
    "events[].response, report, warning, counting and stays_behind": "Each is a step with the part it belongs to, so a drill can say which one failed.",
    "duties": "Each step says who does it, and areas[] who takes charge where.",
    "practised_on": "It is read from the last exercise.",
    "practice_showed": "The exercise holds it, and the store shows what was changed in the plan after it.",
  },
  "environmental-aspect": {
    "source_kind": "The route in source says whether it is a process, a product, a lease, an asset or a supplier.",
    "arises_at": "The name says at which step it arises. No content asks for the stage of life.",
    "condition": "No content asks for it. An effect that comes only with an accident is a risk.",
    "assessed_on and assessed_by": "The store keeps who changed the entry and when.",
    "figures": "How much it amounts to is a metric reading, with its period, its raw figures and its source.",
    "previous and compared": "The store keeps every earlier version, and figures are compared across readings.",
    "significance": "Kept as scores for each criterion and one yes or no, because one overall level hides what it was judged by.",
    "measure": "It is scores[].criterion.",
    "reduce": "A way to make it smaller is a project or a decision.",
    "left_out": "What a figure leaves out is on its metric and its reading.",
  },
  "job-transition": {
    "person": "One person's move is private and stays with the people records.",
    "told_on": "It is about one person and stays with the people records.",
    "terms": "They are private terms.",
    "worries": "project-stakeholder-register.feedback holds what was asked and the answer, by group.",
    "training": "training-plan.needs holds who learns what.",
  },
  "knowledge-article": {
    "version": "The store keeps every version.",
    "replaces": "The store keeps every version.",
    "changed": "Worked out by comparing two versions.",
    "change": "Worked out from its history and from made_from.",
    "author": "The provenance log names who made each write.",
    "written_on": "The provenance log holds the moment of each write.",
    "machine_part": "The provenance log says of each write whether a person or an agent made it, and with which model.",
    "rules": "content-review.checks[].against names the rule each article was held to.",
    "missing": "Worked out from the fields left empty and the fixes of the last review.",
  },
  "performance-assessment": {
    "why": "No content needs it.",
    "beside": "against says it in words.",
    "beside_what": "Named against.",
    "gap": "The size is worked out from the readings and the target, and summary says it in words.",
    "brought": "summary says it.",
    "if_unchanged": "Named leads_to.",
    "must_change": "advice says it.",
  },
  "process-improvement": {
    "today": "Named problem, as on project.",
    "goal": "The process and the metric name the goal.",
    "facts": "seen_in points at the records, and problem says it in words.",
    "ideas": "decision-record.options holds the ones weighed, and change the one that goes ahead.",
    "choice": "Named decision, as on project.",
    "method": "decision-record and project.method hold it.",
    "barriers": "project.issues and risk hold them.",
    "trial": "A list now, since a change may be altered and tried again.",
    "trial.worked": "found and next say it.",
    "change.by": "owner holds it.",
    "change.undo": "The process before the change is an earlier version in the store.",
    "before": "The readings of the metric before changed_on.",
    "after": "The readings of the metric from changed_on to judge_on.",
    "verdict.by": "The store keeps who moved it to kept or reverted.",
    "verdict.on": "The store keeps the day.",
    "held_by": "process.steps and the metric hold what keeps it.",
    "look_again_on": "Named judge_on.",
  },
  "project-step": {
    "id": "Every record has one.",
    "start_state": "project.problem holds it.",
    "result": "project.purpose holds it.",
    "told": "project-stakeholder-register holds who is told and how.",
    "obstacles": "project.issues holds what is in the way now, with its owner and outcome, and risk what may be.",
    "means": "needs[] holds what each step takes.",
    "on_course": "The metric and the milestones show it.",
    "start.on": "project.starts holds it.",
    "start.says_go": "The sponsor and the decision hold it.",
    "start.would_move_it": "project.dependencies holds it.",
    "change_when": "scope.changed_by says who, and a decision says why.",
    "roles[].stops_at": "answers_for says it.",
    "roles[].share": "No content needs it.",
    "version": "The store keeps every version.",
    "replaces": "The store keeps every version.",
    "changed": "The store keeps what changed, and a decision why.",
  },
  "quality-characteristic": {
    "target": "metric.target.value holds it, and 13.3.1.5 sets it there. A second copy could disagree.",
    "on_fail": "metric.response says what is done first and who decides, and a process holds how failed work is dealt with.",
    "version": "The store keeps every version.",
    "replaces": "The store keeps every version.",
    "owner": "requirement.owner answers for the requirement and control.owner for the control.",
    "characteristics[].reached_by": "The controls name how it is kept.",
    "prevention": "A risk and its control hold it.",
    "accepted_gaps": "risk.treatment holds a risk that is accepted.",
    "controls[].proof": "control.evidence holds what a run leaves behind.",
    "controls[].proven_on": "The day is read from the reading that studied the check.",
    "controls[].sample.accept_at_most": "No content asks for it and no activity decides on it.",
    "goals": "A goal holds them.",
    "rollout": "Each is a step of a project.",
    "release_by": "decision-rights holds who may let work go.",
    "review_due": "The policy on quality holds its own review date.",
  },
  "readiness-check": {
    "advice": "The call is a decision-record.",
    "leaders": "Where each leader stands is project-stakeholder-register.attitude.",
    "missing": "What must be done first is a step.",
    "culture_now": "It is a reading on a metric.",
    "culture_wished": "It is a reading on a second metric.",
    "asked": "survey.audience holds who was asked, and a reading for each group what they answered.",
  },
  "sustainability-topic": {
    "effects": "One text says the effect. The size and direction of each one on the environment stand on its environmental aspect.",
    "counts and left_out": "What a figure counts is metric.boundary.",
    "size and size_for_business": "No content asks for them. The answer kept is whether it is material, with the reason.",
    "matters_to": "What somebody asked for is on the stakeholder entry and in the decision on which requests are met.",
    "judged_on": "The store keeps the day.",
    "metrics": "No waiting content asks for the link. A statement finds the figures through the metrics themselves.",
  },
};

/** Who may read a record that can harm the person who raised it, by type. */
export const READERS: Readonly<Record<string, { readonly what: string; readonly who: string; readonly unnamed: string; readonly not_yet: string }>> = {
  "service-request": {
    what: "When kind is hazard, the hazard, its place and the answer are open to everyone who works there, because they may be in danger. The description names nobody.",
    who: "Who raised it is for that person and for whoever must answer, who is the owner of the service asked. Nobody else reads it, the head of that person's group included.",
    unnamed: "The activity asks first whether they want to be named. When they do not, requested_by is written as withheld, no name goes to whoever answers, and the person reads the answer on the request.",
    not_yet: "A right to read covers a whole record type, so today anyone who may read one request reads every one of them, requested_by included. The log of writes also names who wrote it. Until both can be kept back for one record, the person is told that they can be found out before they raise it.",
  },
  "ehs-event": {
    what: "What happened, where, and how many were hurt how badly are open to everyone who works there. No field names a person or gives a medical detail in words.",
    who: "The people listed on it are for those who look into the event and for whoever keeps the injury log.",
    unnamed: "A person whose name the law keeps private is written as withheld.",
    not_yet: "A right to read covers a whole record type, so today anyone who may read one event reads the people on all of them.",
  },
};
