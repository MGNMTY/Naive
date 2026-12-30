// What the silent activities of 13.4.2 "Design the change" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.
// A change is a project of kind process, which is how an activity tells it from the other work under way.

import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.4.2.1": {
    leaves: "The change lists the goals it is for and every other piece of work it waits on or holds up, each link with what will be done about it and by whom.",
    writes: [
      {
        record: Project, act: "modify", one: "the project that is the change, not the other work it is compared with",
        fields: {
          serves: { asked: "Which of our goals is this change for?" },
          dependencies: {
            written: ["project.name", "project.purpose", "project.starts", "project.ends", "project.deliverables", "project.manager", "strategic-initiative.name", "strategic-initiative.serves", "strategic-initiative.starts", "strategic-initiative.ends", "strategic-initiative.owner"],
            saying: "one link for each piece of work that shares its dates, its people or its goals: which side waits, what it needs, what a delay or a clash of goals would do, how serious and how sure that is, what will be done, who answers for the link and who acts, and the day it was first seen",
          },
        },
        example: {
          serves: ["test-more-repeat-clients"],
          dependencies: [{
            on: "test-new-website", side: "waits-on", needs: "The booking page is live before staff stop taking calls", effect: "Staff run both ways of booking for longer",
            severity: "medium", confidence: "high", action: "Agree the date of the booking page before staff are told", link_owner: "test-founder", action_owner: "test-operations", raised: "2026-01-02",
          }, {
            on: "test-new-phones", side: "holds-up", needs: "How many calls are left once clients book on the page", effect: "Phones are bought that nobody needs",
            severity: "low", confidence: "medium", action: "Order the phones once the page has run for a month", link_owner: "test-operations", action_owner: "test-operations", raised: "2026-01-02",
          }],
        },
        closes: [1, 2, 3, 4, 5],
      },
    ],
    reads: [
      {
        record: Project, for: "the change itself, and every other project still open, with its dates and what it produces", needed: true,
        missing: { wait: "There is no change to compare with anything. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", manager: "test-operations", status: "proposed", starts: "2026-02-01", ends: "2026-04-30", deliverables: ["A booking page staff and clients use"] },
        also: [{ id: "test-new-phones", name: "Test new phones", purpose: "Test value: staff answer calls away from the desk", sponsor: "test-founder", manager: "test-operations", status: "active", starts: "2026-03-01", ends: "2026-05-31", deliverables: ["A phone for each of the staff"] }],
        poor: { when: "the change was cancelled", like: { status: "cancelled" }, then: { wait: "A cancelled change waits on nothing and holds nothing up. It opens again if the change is taken up." } },
        changed: { propose_again: "Moved dates or a new result can make or break a link, so the links are compared again and new ones proposed. A closed link stays on the list with its date." },
        taken_back: { mark: "Every link to it is marked, so whoever was waiting on it is told it is not coming." },
      },
      {
        record: StrategicInitiative, for: "the larger efforts under way, the goals each serves and who answers for each", needed: false,
        missing: { go_on: "The change is compared with other projects only, and the result says no larger effort was found.", leaves: [{ write: 0, is: { dependencies: [{
            on: "test-new-phones", side: "holds-up", needs: "How many calls are left once clients book on the page", effect: "Phones are bought that nobody needs",
            severity: "low", confidence: "medium", action: "Order the phones once the page has run for a month", link_owner: "test-operations", action_owner: "test-operations", raised: "2026-01-02",
          }] } }] },
        good: { id: "test-new-website", name: "Test new website", serves: ["test-more-repeat-clients"], owner: "test-founder", starts: "2026-01-05", ends: "2026-03-01", status: "active" },
        poor: { when: "it was dropped", like: { status: "dropped" }, then: { go_on: "Work that was dropped is left out of the comparison.", leaves: [{ write: 0, is: { dependencies: [{
            on: "test-new-phones", side: "holds-up", needs: "How many calls are left once clients book on the page", effect: "Phones are bought that nobody needs",
            severity: "low", confidence: "medium", action: "Order the phones once the page has run for a month", link_owner: "test-operations", action_owner: "test-operations", raised: "2026-01-02",
          }] } }] } },
        changed: { propose_again: "New dates or goals on that effort mean its link is judged again. The other links stand." },
        taken_back: { mark: "The link to it is marked. The owner of the link says whether the change still needs what it was waiting for." },
      },
    ],
    tries: [],
    left: [],
  },
  "13.4.2.2": {
    leaves: "The change says what is wrong today, what will be better, how the work goes now and who has which part in it, each group it touches has its gain, loss and needs written down, and what could go wrong, if it is not watched yet, is asked to be.",
    writes: [
      {
        record: Project, act: "modify", one: "the project that is the change",
        fields: {
          problem: { asked: "What is wrong today, since when, and why can it not wait?" },
          benefits: { asked: "What should be better once this is done, by how much and by when?" },
          roles: { asked: "Who works on it beside the one who sponsors it and the one who runs it, and what does each answer for?" },
        },
        example: {
          problem: "Test value: since the summer one call in five is missed, and those clients book elsewhere.",
          benefits: [{ what: "Test value: fewer missed bookings each month", metric: "test-missed-bookings", target: 2, for: "business", due: "2026-06-30" }],
          roles: [{ role: "The one who checks the page", person: "test-assistant", answers_for: "Every time a client sees on the page is right" }],
        },
        // Of content 2 the project holds the type of change. How the work goes today, and how it is to go, is on the change record below.
        closes: [1, 2, 3, 5],
      },
      {
        record: OrganizationalChange, act: "modify", one: "the change record of the project that is the change",
        only_when: "there is a change record for it, and a person says how the work goes today", due: { in_order: true, by: "person" },
        fields: {
          current_state: { asked: "How does the work go today, in the words of those who do it?" },
          future_state: { asked: "What is true once people work the new way? What was already written stands unless you say otherwise." },
        },
        example: { current_state: "Test value: clients call, and the front desk writes the time in the book", future_state: "Test value: clients choose their own time on the page" },
        closes: [],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "one entry for each person or group the change touches, which 13.4.1.1 and 13.4.1.10 listed",
        fields: {
          interest: { written: ["project-stakeholder-register.interest", "project.purpose", "project.deliverables"], saying: "what they gain and what they lose now that the result is known, in their own terms" },
          attitude: { asked: "Where does this group stand today, judged by what they have done?" },
          needs: { written: ["project.deliverables", "project-stakeholder-register.role", "project-stakeholder-register.interest"], saying: "what they must know and be able to do on the first day" },
        },
        example: { interest: "Fewer calls, and less say over who is booked when", attitude: "neutral", needs: "How to move a booking on the new page" },
        closes: [6],
      },
      asks({
        from: "13.4.2.2", wants: Risk, subject: "change-not-watched-yet", of: { field: "project.id", id: "test-new-booking" }, closes: [7], drawn: ["project.deliverables", "project-stakeholder-register.interest", "project-stakeholder-register.influence"], basis: ["project/test-new-booking", "project-stakeholder-register/test-front-desk"],
        only_when: "a person names something that could go wrong and is not watched yet", due: { in_order: true, by: "person" },
        asked: "What could go wrong because of this change that nobody is watching yet, what would it do to the business, and what is already planned to stop it?",
        saying: "what could go wrong because of the change, what it would do to the business, and what is already planned to stop it",
        about: "Test value: older clients may stop booking when the phone line closes. The line stays open for the first two months.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what the change is for and what it will produce", needed: true,
        missing: { wait: "A plan needs a change to plan for. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", deliverables: ["A booking page staff and clients use"] },
        poor: { when: "it does not say what it will produce", like: { deliverables: [] }, then: { ask: "What will people see or use once this change is in?" } },
        changed: { propose_again: "A different result changes who gains and who loses, so the reasons, the aims and the needs are put to the sponsor again." },
        taken_back: { mark: "The entries written for it are marked, and the request about its risks is marked for whoever has it." },
      },
      {
        record: ProjectStakeholderRegister, for: "who the change touches, what they are to it and how far they can help or stop it", needed: true,
        missing: { wait: "Nobody is listed yet. It opens once 13.4.1.1 has said who the change touches." },
        good: { id: "test-front-desk", name: "Test front desk", role: "The people who book clients in", interest: "Test value: they answer the phone all day", influence: "high", project: "test-new-booking" },
        poor: { when: "every entry belongs to another change", like: { project: "test-other-change" }, then: { wait: "Those people were listed for something else. It opens once somebody is listed for this change." } },
        changed: { propose_again: "The plan for that one group is written again when their work or their view changes. The other groups keep theirs." },
        taken_back: { go_on: "A group taken off the list needs nothing from the change, so the plan goes on for the ones who remain." },
      },
      {
        record: OrganizationalChange, for: "how the work is to go, which 13.4.1.7 wrote, and the place to say how it goes today", needed: false,
        missing: { go_on: "The project still says what is wrong and what will be better. How the work goes today is written once the change has a record of its own.", leaves: [{ write: 1, not_written: true }] },
        good: { id: "test-booking-change", project: "test-new-booking", status: "proposed", future_state: "Test value: clients choose their own time on the page" },
        poor: { when: "it was cancelled", like: { status: "cancelled" }, then: { go_on: "The same as when there is none. A cancelled change record is not written on.", leaves: [{ write: 1, not_written: true }] } },
        changed: { mark: "What was said about today is marked to be read again when the way it is to go is another." },
        taken_back: { go_on: "The project keeps what is wrong today and what will be better, so the plan stands without it." },
      },
    ],
    tries: [
      {
        when: "another change, which touches another group", reads: { project: { id: "test-new-invoices" }, "project-stakeholder-register": { id: "test-bookkeepers", project: "test-new-invoices" }, "organizational-change": { id: "test-invoices-change", project: "test-new-invoices" } },
        leaves: [{ write: 3, is: { id: "wants-risk--risk--change-not-watched-yet-test-new-invoices", basis: ["project/test-new-invoices", "project-stakeholder-register/test-bookkeepers"] } }],
      },
    ],
    left: [
      { contents: [4], why: "13.4.1.5 writes what the change covers and leaves out on the change record. A second list here could come to differ." },
      { contents: [8], why: "The dated actions are project steps, which 13.2.3.3 writes for every project. This activity writes none." },
    ],
  },
  "13.4.2.3": {
    leaves: "The function that looks after people has been asked for training in the new way of working: which skills, for whom, within what hours and money, and how anyone will tell it worked.",
    writes: [
      asks({
        from: "13.4.2.3", wants: TrainingPlan, subject: "working-the-new-way", of: { field: "project.id", id: "test-new-booking" }, closes: [1, 6, 7],
        drawn: ["project-stakeholder-register.name", "project-stakeholder-register.needs", "project-stakeholder-register.headcount", "project.starts", "project.hours_allowed", "project.budget", "skill.held_by"],
        basis: ["project-stakeholder-register/test-front-desk", "project/test-new-booking", "skill/test-online-booking"],
        saying: "each skill the new way calls for, who lacks it and the level they need, the hours and money training may use, the day it must be done by, and the task to watch before and after",
        about: "Test value: two people at the front desk need to move and cancel bookings on the new page, well enough to work alone, by February 1. Up to 6 hours and 200 USD. It worked if each moves a real booking without help. One of them, the test assistant, has begun and is at level 1.",
      }),
    ],
    reads: [
      {
        record: ProjectStakeholderRegister, for: "what each group must be able to do before the change lands, and how many people that is", needed: true,
        missing: { wait: "It opens once 13.4.2.2 has said what each group needs." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", needs: "How to move a booking on the new page", engagement: "involve", headcount: 2 },
        poor: { when: "every group only has to be told", like: { engagement: "inform" }, then: { ask: "Does anyone have to work differently, or is it enough to tell them?" } },
        changed: { propose_again: "When a group needs something new, a further request names only the skill that was added." },
        taken_back: { mark: "The request is marked, so nobody books training for a group the change no longer touches." },
      },
      {
        record: Project, for: "the day the change starts, and the hours and money it may use", needed: true,
        missing: { wait: "Without the change there is no day to be ready by. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", starts: "2026-02-01", hours_allowed: 40, budget: { value: 2000, currency: "USD" } },
        poor: { when: "nobody has said yes to the change yet", like: { status: "proposed" }, then: { go_on: "The request says the dates hold only if the change goes ahead, so nothing is booked or paid for before then.", leaves: [{ write: 0, is: { about: "Test value: two people at the front desk need to move and cancel bookings on the new page, well enough to work alone, by February 1. Up to 6 hours and 200 USD. It worked if each moves a real booking without help. One of them, the test assistant, has begun and is at level 1. This holds only if the change goes ahead, so book and pay for nothing before then." } }] } },
        changed: { propose_again: "A new start date moves the day people must be ready, and the request is raised again with that date. Too early and they forget." },
        taken_back: { mark: "The request is marked to be withdrawn before money is spent on it." },
      },
      {
        record: Skill, for: "who can already do it, and at what level", needed: false,
        missing: { go_on: "Everyone in the group is counted as new to it, and the request says nobody's level was checked.", leaves: [{ write: 0, is: { about: "Test value: two people at the front desk need to move and cancel bookings on the new page, well enough to work alone, by February 1. Up to 6 hours and 200 USD. It worked if each moves a real booking without help. Nobody's level was checked, so both are counted as new to it.", basis: ["project-stakeholder-register/test-front-desk", "project/test-new-booking"] } }] },
        good: { id: "test-online-booking", name: "Test online booking", held_by: [{ person: "test-assistant", level: 1, assessed_on: "2025-11-03" }] },
        poor: { when: "nobody has been checked", like: { held_by: [] }, then: { go_on: "The same as when no skill is recorded: all are counted as new to it.", leaves: [{ write: 0, is: { about: "Test value: two people at the front desk need to move and cancel bookings on the new page, well enough to work alone, by February 1. Up to 6 hours and 200 USD. It worked if each moves a real booking without help. Nobody's level was checked, so both are counted as new to it.", basis: ["project-stakeholder-register/test-front-desk", "project/test-new-booking"] } }] } },
        changed: { go_on: "Somebody who learned it since is dropped when the training is booked. The request does not need to be raised again for that." },
        taken_back: { mark: "The request is marked, because it may name a skill the business has decided it does not use." },
      },
    ],
    tries: [
      {
        when: "another change, another group and another skill", reads: { project: { id: "test-new-invoices" }, "project-stakeholder-register": { id: "test-bookkeepers" }, skill: { id: "test-online-invoices" } },
        leaves: [{ write: 0, is: { id: "wants-training-plan--training-plan--working-the-new-way-test-new-invoices", basis: ["project-stakeholder-register/test-bookkeepers", "project/test-new-invoices", "skill/test-online-invoices"] } }],
      },
    ],
    left: [{ contents: [2, 3, 4, 5], why: "A need in a training plan says what the person does once the gap is closed, in good_when. This activity asks for the plan and does not write it. The plan has no place yet for who teaches when nobody is hired, where it happens or what must be ready first." }],
  },
  "13.4.2.4": {
    leaves: "For each audience it is written down how closely it is involved, what it must know or do and what could upset it, and where the news could upset somebody, a person has signed off the words.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "modify", one: "one entry for each audience",
        fields: {
          engagement: { computed: ["project-stakeholder-register.influence", "project-stakeholder-register.needs"], by: "involve a group whose needs name something it must know or be able to do. Of the others, consult a group with high influence and inform the rest" },
          needs: { written: ["project-stakeholder-register.needs", "project.purpose", "project.starts"], saying: "the one thing they must know and the one thing they must do after hearing about it" },
          sensitivities: { asked: "What could upset or confuse this group, and what happens if they hear it badly?" },
        },
        example: { engagement: "involve", needs: "Know the phone line stays open for two months. Try the new page before February 1.", sensitivities: ["Test value: they may think their hours will be cut, and look for other work"] },
        closes: [2, 3, 4],
      },
      {
        record: DecisionRecord, act: "create", one: "one sign-off for the sensitive words about one change",
        only_when: "a person says that some part of the news could upset a group", due: { in_order: true, by: "person" },
        fields: {
          id: { computed: ["project.id"], by: "the words sensitive-messages, then the change" },
          question: { set: "Which words do we use for the part of this change that could upset people?" },
          options: { written: ["project.purpose", "project.problem", "project.starts", "project-stakeholder-register.name", "project-stakeholder-register.interest"], saying: "two or three wordings of what is happening, why, and what is not known yet" },
          answer: { asked: "Which wording may go out, and what would you change in it?" },
          reasons: { asked: "Why is this the right way to say it?" },
          decided_by: { asked: "Who signs off these words?" },
          decided_at: { set: "the day the person answered, which is before anything is sent" },
          status: { set: "decided" },
        },
        example: {
          id: "sensitive-messages-test-new-booking", question: "Which words do we use for the part of this change that could upset people?",
          options: ["Nobody loses hours. We do not know yet who will look after the page.", "The page takes over the simple bookings. Your hours stay the same until June, when we look again."],
          answer: "Nobody loses hours. We do not know yet who will look after the page.", reasons: [{ claim: "Test value: it says the thing people worry about first, and it is true", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [8],
      },
    ],
    reads: [
      {
        record: Project, for: "what is changing, why, and the day it starts", needed: true,
        missing: { wait: "There is no news to tell. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", problem: "Test value: one call in five is missed", starts: "2026-02-01" },
        poor: { when: "the change has already started", like: { starts: "2025-12-01" }, then: { go_on: "The words say that it has begun and that people should have heard sooner.", leaves: [
          { write: 0, is: { needs: "Know that the page has been in use since December 1, and that you should have heard sooner. Try it this week." } },
          { write: 1, is: {
            options: ["This began on December 1 and you should have heard sooner. Nobody loses hours.", "The page has taken the simple bookings since December 1. We are sorry to tell you late. We do not know yet who will look after it."],
            answer: "This began on December 1 and you should have heard sooner. Nobody loses hours.",
          } },
        ] } },
        changed: { propose_again: "When the reason or the date changes, the words are wrong. New ones are put up for sign-off before anything more goes out." },
        taken_back: { mark: "The signed words are marked not to be sent. If some were sent, those people are told the change is off." },
      },
      {
        record: ProjectStakeholderRegister, for: "each audience, what the change means to it and how far it can help or stop it", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has said who the change touches, because words for nobody help nobody." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", influence: "high", needs: "How to move a booking on the new page" },
        poor: { when: "the only audience is everyone at once", like: { name: "Everyone" }, then: { ask: "Which groups would hear this news differently from the others?" } },
        changed: { mark: "The signed words are marked for another look when a group gains a new worry. A new headcount does not matter." },
        taken_back: { go_on: "One audience fewer needs no new words. The others hear what was signed." },
      },
    ],
    tries: [
      { when: "another change", reads: { project: { id: "test-new-invoices" } }, leaves: [{ write: 1, is: { id: "sensitive-messages-test-new-invoices" } }] },
      {
        when: "a group that can stop the change and needs nothing from it", reads: { "project-stakeholder-register": { needs: "" } },
        leaves: [{ write: 0, is: { engagement: "consult", needs: "Know the phone line stays open for two months. Say before February 1 if anything speaks against it." } }],
      },
      {
        when: "a group that cannot stop the change and needs nothing from it", reads: { "project-stakeholder-register": { needs: "", influence: "low" } },
        leaves: [{ write: 0, is: { engagement: "inform", needs: "Know the phone line stays open for two months. There is nothing to do." } }],
      },
    ],
    left: [{ contents: [1, 5, 6, 7], why: "They wait for a record of one message to staff, a type that does not exist yet. No type holds the messages, their dates and channels, who writes and sends each one, or how anyone checks it was understood." }],
  },
  "13.4.2.5": {
    leaves: "Each team has somebody who agreed to speak for the change, the change record lists them with their hours and what they do, what they hear gets back to the one who can act on it, and what they must learn first is asked for when there is something.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on who speaks for the change, and another each time somebody joins or steps back",
        fields: {
          id: { computed: ["project.id"], by: "the words who-speaks-for, then the change" },
          question: { set: "Who speaks for this change in each team?" },
          options: { written: ["project-stakeholder-register.name", "project-stakeholder-register.attitude", "people.people[].role", "people.people[].hours_per_week"], saying: "the people in or near each team who back the change and have time, and the choice that the founder speaks for it alone" },
          answer: { asked: "Who will do it for each team, and have they said yes?" },
          reasons: { asked: "Why will that team listen to them?" },
          decided_by: { asked: "Who agreed to this?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "who-speaks-for-test-new-booking", question: "Who speaks for this change in each team?",
          options: ["The test assistant speaks for it at the front desk", "The founder speaks for it to everyone"],
          answer: "The test assistant speaks for it at the front desk", reasons: [{ claim: "Test value: the others already ask the assistant when the page confuses them", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [4],
      },
      {
        record: Process, act: "create", one: "one short routine for the change, however many people speak for it",
        only_when: "a person says that those who speak for the change do not already talk every week with the one who runs it", due: { in_order: true, by: "person" },
        fields: {
          id: { computed: ["project.id"], by: "the words what-we-hear-about, then the change" },
          name: { written: ["project.name"], saying: "that this is how word gets back about the change" },
          purpose: { set: "What people say about the change reaches the one who can act on it." },
          owner: { copied: "project.manager" },
          trigger: { asked: "How often can the people who speak for the change talk together?" },
          steps: { written: ["project-stakeholder-register.name", "project.manager"], saying: "each one says what they heard, the one who runs the change answers or takes it away, and the answer goes back to the team" },
          outputs: { set: "What was heard, and the answer each team gets" },
          ends_when: { computed: ["project.ends"], by: "the words The change is finished, planned for, and then the month and the day of that date" },
          status: { set: "draft" },
        },
        example: {
          id: "what-we-hear-about-test-new-booking", name: "Test new booking: what we hear", purpose: "What people say about the change reaches the one who can act on it.", owner: "test-operations", trigger: "Every Friday, ten minutes",
          steps: [{ id: "say", do: "Say what your team said this week", by: "test-front-desk" }, { id: "answer", do: "Answer it, or say who will and by when", by: "test-operations" }, { id: "return", do: "Take the answer back to the team", by: "test-front-desk" }],
          outputs: ["What was heard, and the answer each team gets"], ends_when: "The change is finished, planned for April 30", status: "draft",
        },
        closes: [5],
      },
      asks({
        from: "13.4.2.5", wants: TrainingPlan, subject: "speaking-for-a-change", of: { field: "project.id", id: "test-new-booking" }, closes: [6], drawn: ["project-stakeholder-register.needs", "project.deliverables", "people.people[].skills"], basis: ["project-stakeholder-register/test-front-desk", "project/test-new-booking", "people/people"],
        only_when: "a person says that somebody who speaks for the change cannot yet answer what their team will ask", due: { in_order: true, by: "person" },
        asked: "What must those who speak for the change learn before their team asks them about it, and by when?",
        saying: "what those who speak for the change must know before anyone asks them, and that they learn it ahead of their team",
        about: "Test value: the test assistant tries every step of the new page and hears the reasons for the change, a week before the front desk does.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the change record of the project that is the change",
        only_when: "there is a change record for it, and a person says that somebody beside the founder speaks for it", due: { in_order: true, by: "person" },
        fields: {
          champions: { asked: "Who speaks for it to which group, how many hours a month does each give, and on which day did they and their manager agree?" },
          champion_role: { asked: "What is each of them asked to do? What was already written about their part stands unless you say otherwise." },
        },
        example: {
          champions: [{ person: "test-assistant", covers: ["test-front-desk"], hours_a_month: 4, agreed_on: "2026-01-02" }],
          champion_role: {
            aim: "Test value: every group hears about the change from somebody it knows", chosen_for: "Test value: colleagues already ask them for help",
            does: ["Try each step of the page first", "Take what the team says to the one who runs the change"], may_not_decide: ["Whether the phone line closes"],
          },
        },
        closes: [1, 2, 3],
      },
    ],
    reads: [
      {
        record: Project, for: "what the change produces, who runs it and when it ends", needed: true,
        missing: { wait: "Nobody can speak for a change that is not written down. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", purpose: "Test value: clients book without calling", sponsor: "test-founder", manager: "test-operations", kind: "process", ends: "2026-04-30", deliverables: ["A booking page staff and clients use"] },
        poor: { when: "it buys something and changes nobody's work", like: { kind: "capital" }, then: { ask: "Will anyone have to work differently because of this?" } },
        changed: { mark: "The decision is marked when the change reaches a team that has nobody speaking for it. A new date alone does not matter." },
        taken_back: { mark: "The routine is marked to be stopped, and those who gave their time are told and thanked." },
      },
      {
        record: ProjectStakeholderRegister, for: "each team the change touches and who in it already backs the change", needed: true,
        missing: { wait: "It opens once 13.4.1.10 has said which groups the change touches." },
        good: { id: "test-front-desk", name: "Test front desk", interest: "Test value: fewer calls", attitude: "supporter", needs: "How to move a booking on the new page" },
        poor: { when: "the team is against the change", like: { attitude: "blocker" }, then: { ask: "Who does this team trust enough to hear it from, even if they are not on the team?" } },
        changed: { mark: "The decision is marked when somebody who speaks for the change has turned against it." },
        taken_back: { mark: "The person who spoke to that team is marked as free to stop." },
      },
      {
        record: People, for: "each person's part in the business, what they can do and the hours they give it", needed: false,
        missing: { go_on: "The founder names people from memory, and the decision says nobody's hours were checked.", leaves: [
          { write: 0, is: { options: ["Somebody the founder names from memory speaks for it at the front desk. Nobody's hours were checked", "The founder speaks for it to everyone"] } },
          { write: 2, is: { basis: ["project-stakeholder-register/test-front-desk", "project/test-new-booking"] } },
        ] },
        good: { venture: "test-business", mode: "team", people: [{ id: "test-assistant", name: "Test assistant", role: "assistant", hours_per_week: 30, skills: ["Test value: talking to clients"] }] },
        poor: { when: "nobody has any hours to give", like: { people: [{ id: "test-assistant", name: "Test assistant", role: "assistant", hours_per_week: 0 }] }, then: { ask: "What can somebody put down so that they have time for this?" } },
        changed: { mark: "The decision is marked when somebody it names leaves or has fewer hours." },
        taken_back: { mark: "The decision is marked, since the person it names may not work here." },
      },
      {
        record: OrganizationalChange, for: "the part that champions play, which 13.4.1.3 wrote, and the place to say who took it", needed: false,
        missing: { go_on: "The decision still says who speaks for the change. The list of them is written once the change has a record of its own.", leaves: [{ write: 3, not_written: true }] },
        good: {
          id: "test-booking-change", project: "test-new-booking", status: "proposed",
          champion_role: { aim: "Test value: every group hears about the change from somebody it knows", chosen_for: "Test value: colleagues already ask them for help", may_not_decide: ["Whether the phone line closes"] },
        },
        poor: { when: "it was cancelled", like: { status: "cancelled" }, then: { go_on: "The same as when there is none. A cancelled change record is not written on.", leaves: [{ write: 3, not_written: true }] } },
        changed: { mark: "The list is marked when the part they play is another, so that each can say whether they still want it." },
        taken_back: { go_on: "The decision still says who was chosen and why." },
      },
    ],
    tries: [
      {
        when: "another change, run by somebody else, which ends on another day and touches another group",
        reads: { project: { id: "test-new-invoices", manager: "test-bookkeeper", ends: "2026-06-15" }, "project-stakeholder-register": { id: "test-back-office" }, "organizational-change": { id: "test-invoices-change", project: "test-new-invoices" } },
        leaves: [
          { write: 0, is: { id: "who-speaks-for-test-new-invoices" } },
          { write: 1, is: {
            id: "what-we-hear-about-test-new-invoices", owner: "test-bookkeeper", ends_when: "The change is finished, planned for June 15",
            steps: [{ id: "say", do: "Say what your team said this week", by: "test-front-desk" }, { id: "answer", do: "Answer it, or say who will and by when", by: "test-bookkeeper" }, { id: "return", do: "Take the answer back to the team", by: "test-front-desk" }],
          } },
          { write: 2, is: { id: "wants-training-plan--training-plan--speaking-for-a-change-test-new-invoices", basis: ["project-stakeholder-register/test-back-office", "project/test-new-invoices", "people/people"] } },
          { write: 3, is: { champions: [{ person: "test-assistant", covers: ["test-back-office"], hours_a_month: 4, agreed_on: "2026-01-02" }] } },
        ],
      },
    ],
    left: [],
  },
  "13.4.2.6": {
    leaves: "A person has decided whether and how taking up the change is rewarded, and where there is a reward, there is one fair way to choose and any money it takes is asked for.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on rewards for one change",
        fields: {
          id: { computed: ["project.id"], by: "the words rewards-for, then the change" },
          question: { set: "How do we reward people for taking up this change?" },
          options: { written: ["project.benefits", "project.deliverables", "project.ends", "budget.lines", "budget.currency", "budget.end"], saying: "ways that cost nothing, ways that cost money, and no reward at all, each with what it would take from the budget and any month of the change the budget does not cover" },
          answer: { asked: "Which of these do you want?" },
          reasons: { asked: "Why would this make people work the new way, and could it feel unfair to anyone?" },
          decided_by: { asked: "Who approves it?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "rewards-for-test-new-booking", question: "How do we reward people for taking up this change?",
          options: ["Thank people by name at the Friday meeting", "A free half day for each person who has moved over, out of the 4,000 USD planned for pay in February", "No reward"],
          answer: "A free half day for each person who has moved over", reasons: [{ claim: "Test value: everyone can earn it, so nobody has to win against another", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [8],
      },
      {
        record: Process, act: "create", one: "one way of choosing, the same for everyone",
        only_when: "a person says that somebody has to be chosen or checked for the reward", due: { in_order: true, by: "person" },
        fields: {
          id: { computed: ["project.id"], by: "the words choosing-rewards-for, then the change" },
          name: { written: ["project.name"], saying: "that this is how people are rewarded for the change" },
          purpose: { set: "Everyone is put forward and chosen in the same way." },
          owner: { copied: "project.sponsor" },
          trigger: { asked: "When are people put forward?" },
          steps: { written: ["project.benefits", "project.deliverables", "project.manager", "project.sponsor"], saying: "anyone may put a person forward, the work is checked against what was asked for, and one person who was not put forward says yes" },
          status: { set: "draft" },
        },
        example: {
          id: "choosing-rewards-for-test-new-booking", name: "Test new booking: choosing who is rewarded", purpose: "Everyone is put forward and chosen in the same way.", owner: "test-founder", trigger: "The last Friday of each month until April",
          steps: [{ id: "put-forward", do: "Name a person and what they did", by: "anyone" }, { id: "check", do: "See that the person books every client on the new page", by: "test-operations", control_point: true }, { id: "say-yes", do: "Say yes or no, and tell the person why", by: "test-founder", control_point: true }],
          status: "draft",
        },
        closes: [6],
      },
      asks({
        from: "13.4.2.6", wants: Budget, subject: "rewards-for-a-change", of: { field: "project.id", id: "test-new-booking" }, closes: [7], drawn: ["project.benefits", "project.ends", "budget.currency", "budget.lines"], basis: ["project/test-new-booking", "budget/2026-base"],
        only_when: "a person says that the reward costs money", due: { in_order: true, by: "person" },
        asked: "What does the reward cost in each month, and what does that figure rest on?",
        saying: "what the rewards should cost each month and the count that rests on",
        about: "Test value: 3 half days in all, about 240 USD of paid time, 80 USD a month from February to April. It rests on three people moving over.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what the change should bring, which is what a reward has to encourage", needed: true,
        missing: { wait: "With no change there is nothing to reward. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", manager: "test-operations", ends: "2026-04-30", deliverables: ["A booking page staff and clients use"], benefits: [{ what: "Test value: fewer missed bookings" }] },
        poor: { when: "it does not say what should get better", like: { benefits: [] }, then: { ask: "What do you want to see people do differently?" } },
        changed: { mark: "The decision is marked when the aim changes, because a reward for the old aim pulls people the wrong way." },
        taken_back: { mark: "The decision is marked. A person says whether rewards already promised are still given." },
      },
      {
        record: Budget, for: "the money there is, by month, and its currency", needed: false,
        missing: { go_on: "The choices that cost nothing are put first, the options say there is no budget yet, and the request rests on the change alone.", leaves: [
          { write: 0, is: { options: ["Thank people by name at the Friday meeting", "No reward", "A free half day for each person who has moved over. There is no budget yet to take it from"] } },
          { write: 2, is: { basis: ["project/test-new-booking"] } },
        ] },
        good: { id: "2026-base", title: "Test budget", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 10000, as_of: "2026-01-01", source: "money/_summary" }, lines: [{ category: "payroll", period: "2026-02", kind: "spend", amount: 4000, source: "people/team-plan" }] },
        poor: { when: "it ends before the change does", like: { end: "2026-02" }, then: { go_on: "The options name the months the budget does not cover.", leaves: [{ write: 0, is: { options: ["Thank people by name at the Friday meeting", "A free half day for each person who has moved over, out of the 4,000 USD planned for pay in February. The budget does not cover March and April", "No reward"] } }] } },
        changed: { mark: "The decision is marked when the money for it was cut. More money changes nothing that was promised." },
        taken_back: { mark: "The decision is marked, and no new reward is promised until there is a budget again." },
      },
    ],
    tries: [
      {
        when: "another change with another sponsor, and another budget", reads: { project: { id: "test-new-invoices", sponsor: "test-partner" }, budget: { id: "2026-second" } },
        leaves: [
          { write: 0, is: { id: "rewards-for-test-new-invoices" } },
          { write: 1, is: {
            id: "choosing-rewards-for-test-new-invoices", owner: "test-partner",
            steps: [{ id: "put-forward", do: "Name a person and what they did", by: "anyone" }, { id: "check", do: "See that the person books every client on the new page", by: "test-operations", control_point: true }, { id: "say-yes", do: "Say yes or no, and tell the person why", by: "test-partner", control_point: true }],
          } },
          { write: 2, is: { id: "wants-budget--budget--rewards-for-a-change-test-new-invoices", basis: ["project/test-new-invoices", "budget/2026-second"] } },
        ],
      },
    ],
    left: [{ contents: [1, 2, 3, 4, 5], why: "They wait for a record of a reward program, a type that does not exist yet. The decision names the way chosen. No type has a place for who can earn a reward, what earns it, what it is worth and when it is given." }],
  },
  "13.4.2.8": {
    leaves: "For each new or changed role, the role is asked for with the reason for it, and so are its seat, its rights and its skills wherever they are not settled yet.",
    writes: [
      asks({
        from: "13.4.2.8", wants: TeamPlan, subject: "roles-in-the-new-way", of: { field: "process.id", id: "test-booking-clients-next" }, closes: [1], drawn: ["process.steps", "process.purpose", "team-plan.roles"], basis: ["process/test-booking-clients-next", "team-plan/team-plan"],
        saying: "the name of each role the new way of working needs and no role covers, why it exists, and any role whose reason has gone",
        about: "Test value: a role named booking lead, because somebody must keep the times on the page right. It can be part of the operations role.",
      }),
      asks({
        from: "13.4.2.8", wants: OrgUnit, subject: "seats-in-the-new-way", of: { field: "process.id", id: "test-booking-clients-next" }, closes: [2, 6], drawn: ["process.steps", "process.owner", "project.starts", "project.sponsor", "org-unit.name", "org-unit.status", "org-unit.posts"], basis: ["process/test-booking-clients-next", "project/test-new-booking", "org-unit/test-front-desk"],
        only_when: "a step is done by a role that has no seat in the team", due: { in_order: true, by: "rule" },
        saying: "where each role sits, who it reports to, who is proposed to hold it and from which day, or that nobody holds it yet",
        about: "Test value: the booking lead sits at the front desk and reports to operations. The test assistant is proposed from February 1.",
      }),
      asks({
        from: "13.4.2.8", wants: DecisionRights, subject: "rights-in-the-new-way", of: { field: "process.id", id: "test-booking-clients-next" }, closes: [4], drawn: ["process.steps", "process.owner"], basis: ["process/test-booking-clients-next"],
        only_when: "a step is done by a role that does not own the process", due: { in_order: true, by: "rule" },
        saying: "what the holder may settle alone and what goes to somebody else first",
        about: "Test value: the booking lead may move any booking alone. Closing a whole day goes to the operations role first.",
      }),
      asks({
        from: "13.4.2.8", wants: Skill, subject: "skills-in-the-new-way", of: { field: "process.id", id: "test-booking-clients-next" }, closes: [5], drawn: ["process.steps", "team-plan.roles"], basis: ["process/test-booking-clients-next", "team-plan/team-plan"],
        only_when: "a person names a skill the role needs that nobody has written down for it", due: { in_order: true, by: "person" },
        asked: "What must the holder of this role be able to do that nobody has written down for it yet, how well, and for which step?",
        saying: "each skill the role needs, the level, and the step that calls for it",
        about: "Test value: the booking lead must be able to change times on the page alone, because clients see them at once.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the work as it will be done: each step and who does it", needed: true,
        missing: { wait: "Roles come from the work. It opens once the new way of working is written, even as a draft." },
        good: { id: "test-booking-clients-next", name: "Test booking clients", purpose: "Test value: every client has a time", owner: "test-operations", trigger: "A client wants a time", status: "draft", steps: [{ id: "keep-times", do: "Keep the times on the page right", by: "test-booking-lead" }] },
        poor: { when: "a step does not say who does it", like: { steps: [{ id: "keep-times", do: "Keep the times on the page right" }] }, then: { ask: "Who should do this step, and what would they stop doing to make room?" } },
        changed: { propose_again: "When a step moves to somebody else, the requests for that one role are raised again. The other roles stand." },
        taken_back: { mark: "The requests are marked, so nobody is given a role for work that will not exist." },
      },
      {
        record: Project, for: "the day the new roles must be held from", needed: true,
        missing: { wait: "It opens once there is a change, because a role with no start day leaves people unsure whose job it is." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", starts: "2026-02-01" },
        poor: { when: "the change was cancelled", like: { status: "cancelled" }, then: { wait: "Everyone keeps the role they have. It opens only if the change is taken up again." } },
        changed: { propose_again: "A new start day is sent on, so that nobody has two jobs or none in between." },
        taken_back: { mark: "The requests are marked, and anyone already told of a new role is told that it is off." },
      },
      {
        record: TeamPlan, for: "the roles there are, so that a new one is asked for only when none fits", needed: false,
        missing: { go_on: "Every role is asked for as new, and the request says no team plan was read.", leaves: [
          { write: 0, is: { about: "Test value: a role named booking lead, because somebody must keep the times on the page right. It is asked for as new, because no team plan was read.", basis: ["process/test-booking-clients-next"] } },
          { write: 3, is: { basis: ["process/test-booking-clients-next"] } },
        ] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "its roles are only planned", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "planned" }] }, then: { go_on: "A role nobody holds cannot take on more. The new one is asked for, and the request says which planned role is near it.", leaves: [{ write: 0, is: { about: "Test value: a role named booking lead, because somebody must keep the times on the page right. The operations role is near it, but it is only planned and nobody holds it, so a new role is asked for." } }] } },
        changed: { mark: "A request is marked when a role it asked for has been added in the meantime." },
        taken_back: { mark: "The requests are marked, since they counted on roles that may not be there." },
      },
      {
        record: OrgUnit, for: "the seats there are and who holds each today", needed: false,
        missing: { go_on: "In a small business the role reports to the founder, and the request says so.", leaves: [{ write: 1, is: { about: "Test value: the booking lead reports to the founder, because no team is written down. Nobody is proposed for it yet. It is needed from February 1.", basis: ["process/test-booking-clients-next", "project/test-new-booking"] } }] },
        good: { id: "test-front-desk", name: "Test front desk", status: "active", posts: [{ id: "test-desk-seat", role: "test-assistant", person: "test-assistant", since: "2025-03-01" }] },
        poor: { when: "the team was closed", like: { status: "retired" }, then: { go_on: "The role is asked for without a team, and the request says that the old one closed.", leaves: [{ write: 1, is: { about: "Test value: the booking lead has no team, because the test front desk has closed. It reports to operations. Nobody is proposed for it yet. It is needed from February 1." } }] } },
        changed: { mark: "The request is marked when the person it proposes has moved to another seat." },
        taken_back: { mark: "The request is marked, because the seat it placed the role in is gone." },
      },
    ],
    tries: [
      {
        when: "another process, change and team", reads: { process: { id: "test-sending-invoices" }, project: { id: "test-new-invoices" }, "org-unit": { id: "test-back-office" } },
        leaves: [
          { write: 0, is: { id: "wants-team-plan--team-plan--roles-in-the-new-way-test-sending-invoices", basis: ["process/test-sending-invoices", "team-plan/team-plan"] } },
          { write: 1, is: { id: "wants-org-unit--org-unit--seats-in-the-new-way-test-sending-invoices", basis: ["process/test-sending-invoices", "project/test-new-invoices", "org-unit/test-back-office"] } },
          { write: 2, is: { id: "wants-decision-rights--decision-rights--rights-in-the-new-way-test-sending-invoices", basis: ["process/test-sending-invoices"] } },
          { write: 3, is: { id: "wants-skill--skill--skills-in-the-new-way-test-sending-invoices", basis: ["process/test-sending-invoices", "team-plan/team-plan"] } },
        ],
      },
      {
        when: "the role has a seat already", reads: { "org-unit": { posts: [{ id: "test-desk-seat", role: "test-booking-lead", person: "test-assistant", since: "2025-03-01" }] } },
        leaves: [{ write: 1, not_written: true }],
      },
      {
        when: "the role that does the step owns the process", reads: { process: { owner: "test-booking-lead" } },
        leaves: [
          { write: 1, is: { about: "Test value: the booking lead sits at the front desk, answers for the whole process and reports to the founder. The test assistant is proposed from February 1." } },
          { write: 2, not_written: true },
        ],
      },
    ],
    left: [{ contents: [3, 7], why: "They wait for a job description, a type that is drafted. No type holds the results a holder answers for, or how the work was held before." }],
  },
  "13.4.2.9": {
    leaves: "A person has decided to spend on the change or not. If the answer is yes, the change says what it may cost and bring back, and the money is asked for before it is spent.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the money for the change and its new roles",
        fields: {
          id: { computed: ["project.id"], by: "the words spending-on, then the change" },
          question: { set: "Do we spend this on the change and the roles it brings?" },
          options: { written: ["project.purpose", "project.deliverables", "team-plan.roles", "budget.lines", "budget.currency"], saying: "spend it all, do it with the people there are, or do nothing, each with how the work is done today and what follows if the role stays empty" },
          assigned_to: { copied: "project.sponsor" },
          answer: { asked: "Which of these do you choose?" },
          reasons: { asked: "What speaks for it, and what would you have to give up?" },
          decided_by: { asked: "Who approved the spending?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "spending-on-test-new-booking", question: "Do we spend this on the change and the roles it brings?",
          options: ["Pay for the page and for a booking lead who keeps the times right", "Pay for the page only, and nobody is named to keep the times right", "Do nothing. Clients go on calling, and the 100 USD planned for software in February is not touched"],
          assigned_to: "test-founder", answer: "Pay for the page only",
          reasons: [{ claim: "Test value: four hours a week can be found once the phone rings less", kind: "for" }, { claim: "Test value: the operations role has no spare time in the first month", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [2, 7],
      },
      {
        record: Project, act: "modify", one: "the project that is the change, once the decision is made",
        only_when: "a person says what the change may cost", due: { in_order: true, by: "person" },
        fields: {
          budget: { asked: "How much may this change cost in all?" },
          benefits: { asked: "What do you expect back for the money, such as a saving or more sales, and by when?" },
        },
        example: {
          budget: { value: 2000, currency: "USD", source: "finance/budget/2026-base" },
          benefits: [{ what: "Test value: bookings no longer lost to missed calls, in USD a month", metric: "test-bookings-won-back", target: 400, for: "business", due: "2026-06-30" }],
        },
        closes: [4, 6],
      },
      asks({
        from: "13.4.2.9", wants: Budget, subject: "a-change-and-its-roles", of: { field: "project.id", id: "test-new-booking" }, closes: [1], drawn: ["project.purpose", "project.deliverables", "project.starts", "project.ends", "budget.currency", "team-plan.roles"], basis: ["project/test-new-booking", "budget/2026-base", "team-plan/team-plan"],
        only_when: "a person says that money has to be found for it", due: { in_order: true, by: "person" },
        asked: "What is the money for, how much in each month, and which part is pay for a new role?", one: "one request for the money, which says what it is for and why",
        saying: "what the money is for, why it is needed, how much in each month, and which part is pay for a new role",
        about: "Test value: 2,000 USD for a booking page, 1,000 in February and 1,000 in March, because missed calls lose clients. No new pay.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what the change produces, when it runs, who sponsors it and what it has cost so far", needed: true,
        missing: { wait: "There is nothing to pay for. It opens once the change has a project." },
        good: { id: "test-new-booking", name: "Test new booking", kind: "process", purpose: "Test value: clients book without calling", sponsor: "test-founder", starts: "2026-02-01", ends: "2026-04-30", deliverables: ["A booking page staff and clients use"], budget: { value: 2400, currency: "USD" }, cost_to_date: { value: 0, currency: "USD" } },
        poor: { when: "it has already cost more than it may", like: { cost_to_date: { value: 2600, currency: "USD" } }, then: { ask: "More is spent than was agreed. Do you stop here, or ask for more?" } },
        changed: { propose_again: "A change that grew is priced again and put to the sponsor as a new choice. The first yes covers only what it named." },
        taken_back: { mark: "The request is marked so that money set aside is freed. What was spent stays on the project." },
      },
      {
        record: Budget, for: "what is already planned in the months the change runs", needed: false,
        missing: { go_on: "The options say that no plan of the money was read, the change names no budget the money comes from, and the request does not rest on one.", leaves: [
          { write: 0, is: { options: ["Pay for the page and for a booking lead who keeps the times right", "Pay for the page only, and nobody is named to keep the times right", "Do nothing, and clients go on calling. No plan of the money was read"] } },
          { write: 1, is: { budget: { value: 2000, currency: "USD" } } },
          { write: 2, is: { basis: ["project/test-new-booking", "team-plan/team-plan"] } },
        ] },
        good: { id: "2026-base", title: "Test budget", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 10000, as_of: "2026-01-01", source: "money/_summary" }, lines: [{ category: "software", period: "2026-02", kind: "spend", amount: 100, source: "finance/spend/test-tools" }] },
        poor: { when: "it is the hopeful case and not the plan the business works to", like: { scenario: "upside" }, then: { ask: "Would you still spend this if sales came in as planned and no better?" } },
        changed: { mark: "The decision is marked when less money is left than it counted on." },
        taken_back: { mark: "The decision is marked, and nothing new is spent on the change until a budget stands." },
      },
      {
        record: TeamPlan, for: "which roles the change needs that nobody holds", needed: false,
        missing: { go_on: "The options cover the change alone and say no new role was counted. The request does not rest on a team plan.", leaves: [
          { write: 0, is: { options: ["Pay for the page. No new role was counted", "Do nothing. Clients go on calling, and the 100 USD planned for software in February is not touched"] } },
          { write: 2, is: { basis: ["project/test-new-booking", "budget/2026-base"] } },
        ] },
        good: { venture: "test-business", roles: [{ id: "test-booking-lead", name: "Test booking lead", occupant: "person", needed_by: "discovery", status: "open", why: "Test value: keeps the times right" }] },
        poor: { when: "every role is held", like: { roles: [{ id: "test-booking-lead", name: "Test booking lead", occupant: "person", needed_by: "discovery", status: "filled" }] }, then: { go_on: "No option holds pay for a new role.", leaves: [{ write: 0, is: { options: ["Pay for the page, and the booking lead there is keeps the times right", "Do nothing. Clients go on calling, and the 100 USD planned for software in February is not touched"] } }] } },
        changed: { propose_again: "A role added after the decision is a new cost, so it is put up as its own choice." },
        taken_back: { mark: "The part of the request that pays for that role is marked." },
      },
    ],
    tries: [
      {
        when: "another change with another sponsor, and another budget", reads: { project: { id: "test-new-invoices", sponsor: "test-partner" }, budget: { id: "2026-second" } },
        leaves: [
          { write: 0, is: { id: "spending-on-test-new-invoices", assigned_to: "test-partner" } },
          { write: 1, is: { budget: { value: 2000, currency: "USD", source: "finance/budget/2026-second" } } },
          { write: 2, is: { id: "wants-budget--budget--a-change-and-its-roles-test-new-invoices", basis: ["project/test-new-invoices", "budget/2026-second", "team-plan/team-plan"] } },
        ],
      },
    ],
    left: [
      { contents: [3], why: "The pay of one role stands on its job-requisition. This activity writes none, and a budget adds all pay together." },
      { contents: [5], why: "Whose money it is waits for a field a budget does not have. It says what a figure rests on, not which fund pays it." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
