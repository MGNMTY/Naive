// What the activities of 8.3.1 that write no record today are to write (../../writing.ts).
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { E8_3_1_1, E8_3_1_2, E8_3_1_3, E8_3_1_4, E8_3_1_5, E8_3_1_6, E8_3_1_8, E8_3_1_9 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_1_1,
      writes: [{
        act: "ask", record: Obligation, one: "one for each duty that a law, a contract or an audit standard puts on the business's systems or data",
        fields: {
          "title": { from: [THE_RUN], says: "The duty in a few words, such as telling people within three days when their data leaks" },
          "kind": { from: [THE_RUN], says: "What sort of duty it is, such as a notice, a report or a privacy request" },
          "authority": { from: ["contract.counterparty", THE_RUN], says: "The regulator, the auditor or the customer who can hold the business to it" },
          "basis": { from: ["contract.terms[].text", "industry-anatomy.cells.regulation", "configuration-item.data_class", "connection.personal_data[].what", THE_RUN, A_PERSON], says: "The article, clause or section, looked up for the trade, the data held and the country the founder names, so a reader can find the very words" },
          "recurrence": { from: [THE_RUN], says: "Once, or how often it comes round" },
          "due_date": { from: [THE_RUN, "contract.terms[].due", THE_CLOCK], says: "The next day the rule or the clause has to be met or shown to be met" },
          "prep_days": { from: [A_PERSON], says: "How many days it takes to get the proof together" },
          "owner": { from: ["configuration-item.owner", A_PERSON], says: "Who sees to it, first of all whoever looks after the system it falls on" },
          "status": { from: [THE_RUN], says: "Upcoming, or not applicable where a person read the rule and found that it does not reach the business" },
          "evidence": { from: [THE_RUN], says: "What an auditor or a regulator would have to be shown" },
        },
      }],
      inputs: [
        {
          record: IndustryAnatomy, enough: { fields: ["cells.regulation"], says: "It is known how heavily the trade the business is in is regulated" },
          missing: { does: "go on", says: "The founder says what trade the business is in, and only rules on data and security in general are searched" },
          weak: { does: "go on", says: "The trade is searched as if it needed a license, and the request says that this was a cautious guess" },
          changed: { does: "open again", says: "A trade that turns out to be regulated more heavily has its own rules on systems, so they are searched for" },
          takenBack: { does: "open again", says: "Duties found only because of that trade are gone through one by one" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["data_class", "owner"], says: "Each system says how sensitive its data is and who looks after it" },
          missing: { does: "go on", says: "The founder says what data the business means to hold, since the law follows the data and is best known before a system is picked, and the request says that no system is listed yet" },
          weak: { does: "go on", says: "A system of unknown data is treated as if it held personal data, and the request says that this was assumed" },
          changed: { does: "open again", says: "More sensitive data in a system can bring a law into play that did not matter before" },
          takenBack: { does: "open again", says: "A duty that fell on that system alone is suggested as no longer applying" },
        },
        {
          record: Connection, enough: { fields: ["personal_data[].what"], says: "Each outside system says which facts about people are sent to it" },
          missing: { does: "go on", says: "No outside system is in use, so no duty about sharing data is looked for" },
          weak: { does: "go on", says: "The request names the outside system nobody has described and asks its owner what goes there" },
          changed: { does: "open again", says: "When new facts about people start to cross, the privacy rules are read for them" },
          takenBack: { does: "open again", says: "The duties about that recipient are gone through, since data already sent may still be covered" },
        },
        {
          record: Contract, enough: { fields: ["counterparty", "terms[].text"], says: "Each signed agreement has its promises about security and privacy written out" },
          missing: { does: "go on", says: "The duties come from the law alone, because nothing has been promised to anybody" },
          weak: { does: "go on", says: "An agreement whose clauses are not written out is named as one still to be read" },
          changed: { does: "open again", says: "The clauses that were altered are compared with the duties taken from them" },
          takenBack: { does: "open again", says: "Its promises are checked for any that outlive the agreement before their duties are let go" },
        },
      ],
      done: "Each law, contract and standard that was read has its duties asked for, or a line saying that it does not reach the business",
      waits: [
        { type: "obligation-assessment", says: "Which systems and which kinds of data each duty covers, and how far the business already meets it" },
        { type: "regulatory-record", says: "How long the proof has to be kept and when it may be thrown away" },
        { type: "rule-watch", says: "When each law is next read for a change" },
      ],
    },
    {
      activity: E8_3_1_3,
      writes: [{
        act: "ask", record: Policy, one: "one for the whole business: the most it will risk in its systems, with a figure for each kind of risk",
        fields: {
          "title": { from: [THE_RUN], says: "What it is called, such as how much risk we take with our systems" },
          "topic": { from: [THE_RUN], says: "The subject risk, where the most the business may lose is looked up" },
          "purpose": { from: [A_PERSON], says: "What the business wants to be free to try, and what it wants to be sure of keeping" },
          "scope": { from: [THE_RUN], says: "Which kinds of risk it covers, such as systems being down, data leaking, money lost or a rule broken" },
          "owner": { from: [A_PERSON], says: "The person who may change the figures" },
          "rules[].id": { from: [THE_RUN], says: "A short name for the stance, by which an exception can point at it" },
          "rules[].text": { from: ["constraints.must_not[].statement", A_PERSON], says: "One sentence for each kind of risk: whether the business leans in, is careful or won't have it at all" },
          "limits[].id": { from: [THE_RUN], says: "A short name a risk can be held against" },
          "limits[].name": { from: ["risk.category"], says: "The kind of risk the figure is for" },
          "limits[].amount.value": { from: ["money-summary.cash.amount", A_PERSON], says: "The most one risk of that kind may cost" },
          "limits[].amount.currency": { from: ["money-summary.cash.currency", A_PERSON], says: "The currency of the figure" },
          "limits[].text": { from: [A_PERSON], says: "The same limit where money is the wrong measure, such as how many days a known weakness may stay open. How long a system may be down is set in the standard on staying up" },
          "limits[].basis": { from: ["money-summary.as_of", "risk.id"], says: "What the figure was reached from, such as the cash the business had on a given day" },
          "effective_from": { from: [A_PERSON], says: "The day risks start to be held against the figures" },
          "review_date": { from: [THE_CLOCK], says: "The day the figures are set beside the money the business then has" },
        },
      }],
      inputs: [
        {
          record: MoneySummary, enough: { fields: ["cash.amount", "cash.currency", "as_of"], says: "It is known how much cash there is and on which day that was so" },
          missing: { does: "go on", says: "The founder says what loss would end the business, and the basis says that this is their word and not a count" },
          weak: { does: "go on", says: "An old or undated figure is used with its age written into the basis" },
          changed: { does: "open again", says: "What the business could bear moves with its cash, so the owner is asked whether the limits still fit" },
          takenBack: { does: "open again", says: "The figures that leaned on it lose their footing and are put to the owner for a new one" },
        },
        {
          record: Risk, enough: { fields: ["category", "impact.high"], says: "Each risk already known has a kind and a worst cost" },
          missing: { does: "go on", says: "The limits are set before any risk is listed, for the kinds every business with systems has" },
          weak: { does: "go on", says: "A risk with no cost is left out when the figures are tried against real cases, and the basis names it" },
          changed: { does: "keep", says: "A risk that grew is measured against the limit, and the limit is not stretched to fit it" },
          takenBack: { does: "keep", says: "How much the business can bear does not depend on that one risk being there" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement"], says: "The things the business must never do are written as sentences" },
          missing: { does: "go on", says: "No kind of risk is ruled out altogether, and the scope says that the founder has not been asked for such lines" },
          weak: { does: "go on", says: "A line that is only a heading is read back to the founder before a stance is taken from it" },
          changed: { does: "open again", says: "The stance on the kind of risk that line speaks of is worded again" },
          takenBack: { does: "open again", says: "A kind of risk that was ruled out only by that line gets a figure instead" },
        },
      ],
      done: "Any risk with a cost beside it can be called too big or small enough without asking anybody",
      waits: [{ type: "unit-risk-tolerance", says: "What each part of the business said it could bear, which the figures should not go beyond" }],
    },
    {
      activity: E8_3_1_4,
      writes: [{
        act: "ask", record: Risk, change: true, one: "one for each open risk to the systems whose owner no person has settled yet",
        fields: {
          "owner": { from: ["people.people[].id", "configuration-item.owner", A_PERSON], says: "The one person who answers for it, even where an agent does the work. Whoever looks after the system is put forward, and in a business of one it is the founder" },
        },
      }],
      inputs: [
        {
          record: Risk, enough: { fields: ["title", "related"], says: "The risk says what could happen and in which system" },
          missing: { does: "wait", says: "While no risk is on the list there is nothing for anybody to own" },
          weak: { does: "go on", says: "A risk tied to no system still needs somebody, so the founder is put forward for it" },
          changed: { does: "open again", says: "A risk that moved to another system may need another person" },
          takenBack: { does: "keep", says: "The name stays on the closed risk, so anybody can see who carried it" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "Everybody who works in the business is listed with what they do" },
          missing: { does: "ask", says: "Human capital is asked who works here, since a risk can't be handed to a name nobody knows" },
          weak: { does: "ask", says: "Human capital is asked for the role of anybody listed by name alone" },
          changed: { does: "open again", says: "When somebody changes role, the risks in their name are offered to whoever took over" },
          takenBack: { does: "open again", says: "Every risk held by a person who left needs a new name at once" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "owner"], says: "The system has a name and somebody who looks after it" },
          missing: { does: "go on", says: "The people are weighed by role alone, and the request says that the system is not on the list yet" },
          weak: { does: "go on", says: "A system nobody looks after is put down as a reason to name the founder" },
          changed: { does: "open again", says: "The new keeper of the system is put forward beside the present owner of its risks" },
          takenBack: { does: "keep", says: "The person keeps the risks until each is closed, though the system is gone" },
        },
      ],
      done: "No open risk to the systems is without one named person, and each name was given by somebody who may give it",
    },
    {
      activity: E8_3_1_5,
      writes: [
        {
          act: "modify", record: OrgUnit, one: "the unit that looks after systems, or the company itself in a small business, with a seat for each kind of risk that needs watching",
          fields: {
            "posts[].id": { from: [THE_RUN], says: "A short name for the seat, which stays when the person in it changes" },
            "posts[].role": { from: [THE_RUN], says: "The role the seat carries, such as looking after security" },
            "posts[].note": { from: ["risk.category"], says: "Which kind of risk the seat watches, such as leaks, suppliers or outages" },
            "posts[].person": { from: ["people.people[].id", A_PERSON], says: "The person in the seat, who may sit in several, even where an agent does the daily watching" },
            "posts[].since": { from: [THE_CLOCK], says: "Since when they have held it" },
          },
        },
        {
          act: "modify", record: DecisionRights, one: "the one register of who may decide what, with a line for each kind of trouble with systems, other than security, that has to go up once it is large or late",
          fields: {
            "classes[].id": { from: [THE_RUN], says: "A short name for the line" },
            "classes[].description": { from: ["risk.category"], says: "What is passed up, such as a supplier about to fail or an outage nobody can end. Living with a security risk and loosening a safeguard are given out with the way security is governed" },
            "classes[].condition": { from: [A_PERSON], says: "How large or how late a risk has to be for the line to apply" },
            "classes[].level": { from: [A_PERSON], says: "Whether the holder of the seat decides alone, tells somebody or has to send it up" },
            "classes[].owner": { from: [A_PERSON], says: "The role it goes to" },
          },
        },
      ],
      inputs: [
        {
          record: OrgUnit, enough: { fields: ["name"], says: "There is at least one unit to put the seats in, if only the company as a whole" },
          missing: { does: "ask", says: "Human capital is asked to write down the company as its first unit" },
          weak: { does: "ask", says: "Human capital is asked which unit the unnamed entry is, so the seats don't land in the wrong place" },
          changed: { does: "open again", says: "A unit that took on other work may need its risk seats moved" },
          takenBack: { does: "open again", says: "The seats of a unit that was dissolved are offered to the one that took over its systems" },
        },
        {
          record: DecisionRights, enough: { fields: ["classes[].id", "classes[].owner"], says: "The register names the choices already given out and who holds each" },
          missing: { does: "wait", says: "Every business starts with this register, so one without it is not set up yet" },
          weak: { does: "wait", says: "A choice that belongs to nobody is settled first, or a risk could be sent up to an empty chair" },
          changed: { does: "open again", says: "The route a risk takes upward is walked through again with the new holder" },
          takenBack: { does: "open again", says: "A risk that would have gone to the removed holder is given another way up" },
        },
        {
          record: People, enough: { fields: ["people[].id", "people[].role"], says: "It is known who is there to fill a seat" },
          missing: { does: "ask", says: "Human capital is asked for the names, as a seat with nobody in it watches nothing" },
          weak: { does: "ask", says: "Human capital is asked what the person does, so that nobody ends up checking their own work unseen" },
          changed: { does: "open again", says: "The seats of anybody whose work changed are gone over with them" },
          takenBack: { does: "open again", says: "The seat of a person who left shows as empty until it is given to somebody" },
        },
        {
          record: Risk, enough: { fields: ["category", "impact.high"], says: "The known risks say of what kind they are and how bad they could get" },
          missing: { does: "go on", says: "Seats are made for security, privacy and suppliers, the three that any business with systems needs" },
          weak: { does: "go on", says: "A risk of no stated kind goes to whoever holds the security seat, whose note says so" },
          changed: { does: "open again", says: "A first risk of a new kind may call for a seat nobody has yet" },
          takenBack: { does: "keep", says: "The seat stays, since it watches for the next risk of that kind too" },
        },
      ],
      done: "For any risk to the systems, a reader can say who watches it, when it has to go up and to whom",
      waits: [{ type: "decision-rights", says: "Which choices one person may not hold together, such as doing the work and checking it, which the register has no field for" }],
    },
    {
      activity: E8_3_1_6,
      writes: [{
        act: "create", record: Goal, one: "one for each group of duties that are met in the same way, such as everything about who can get into the systems",
        fields: {
          "statement": { from: ["obligation.title"], says: "What will be true of the systems, worded so it can be shown to be so or not" },
          "kind": { from: [THE_RUN], says: "Function, because it is something the work on systems aims for and not the business as a whole" },
          "status": { from: [THE_RUN], says: "Proposed, until a person takes it on" },
          "why": { from: ["obligation.basis", "constraints.must_not[].why"], says: "The law, contract or promise that makes it necessary" },
          "due": { from: ["obligation.due_date"], says: "The earliest day one of the duties has to be shown to be met" },
          "owner": { from: ["obligation.owner"], says: "Who answers for reaching it" },
          "measures[].id": { from: [THE_RUN], says: "A short name for the measure" },
          "measures[].statement": { from: ["obligation.evidence", THE_RUN], says: "What is counted to see whether the safeguards work, such as accounts of people who left that are still open" },
          "measures[].target": { from: ["policy.limits[].text", A_PERSON], says: "The level that counts as met" },
          "measures[].unit": { from: [THE_RUN], says: "What the level is counted in" },
        },
      }],
      inputs: [
        {
          record: Obligation, enough: { fields: ["title", "basis", "due_date", "owner"], says: "Each duty says what is asked, by which rule, by when and of whom" },
          missing: { does: "wait", says: "The duties on systems and data are looked up and asked for first, since an aim with no rule behind it is only a wish" },
          weak: { does: "ask", says: "Risk and compliance is asked for the rule itself where a duty names none" },
          changed: { does: "open again", says: "The level and the day are checked against what the rule now asks" },
          takenBack: { does: "open again", says: "If no other duty needs the aim, its owner is asked whether to drop it" },
        },
        {
          record: Policy, enough: { fields: ["limits[].name", "limits[].text"], says: "The business has said how much risk in its systems is too much, as a figure" },
          missing: { does: "go on", says: "A person sets each level, and the reason says that the business has fixed no limits of its own" },
          weak: { does: "go on", says: "Where a limit has only a heading, the level is taken from the rule itself" },
          changed: { does: "open again", says: "A level looser than the new limit is put to the owner to tighten" },
          takenBack: { does: "open again", says: "The levels taken from it need a person to stand behind them" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement", "must_not[].why"], says: "The business's own promises say what is never done and for what reason" },
          missing: { does: "go on", says: "The aims cover what others demand, and none is added for the business's own promises" },
          weak: { does: "go on", says: "A promise with no reason is quoted as it stands" },
          changed: { does: "open again", says: "The aim that keeps that promise is reworded to match it" },
          takenBack: { does: "open again", says: "An aim that was there for the promise alone, and for no law, is suggested for dropping" },
        },
      ],
      done: "Every duty on the systems belongs to an aim with a level and a day, and each aim can be answered with yes or no",
    },
    {
      activity: E8_3_1_8,
      writes: [{
        act: "ask", record: Risk, one: "one for each thing that could go wrong with a system the business relies on",
        fields: {
          "title": { from: [THE_RUN], says: "The event in one sentence, such as the sign-in service being down for a day" },
          "cause": { from: ["incident.cause", "configuration-item.support_ends", "configuration-item.capacity_limit"], says: "What would set it off: what set off the last incident, fixes that stop on a known day, or a limit the system is about to reach" },
          "consequence": { from: ["configuration-item.services", "configuration-item.data_class"], says: "Which services stop and how sensitive the data is" },
          "category": { from: [THE_RUN], says: "Operational, security or privacy" },
          "owner": { from: ["configuration-item.owner"], says: "Whoever answers for the system" },
          "likelihood.low": { from: [A_PERSON], says: "The low end of the chance over the next twelve months" },
          "likelihood.high": { from: [A_PERSON], says: "The high end of it" },
          "impact.low": { from: [A_PERSON], says: "The low end of what it would cost" },
          "impact.high": { from: [A_PERSON], says: "The high end of it" },
          "impact.currency": { from: [A_PERSON], says: "The currency of the range" },
          "impact.estimate.basis": { from: ["configuration-item.criticality", A_PERSON], says: "How the range was reached" },
          "impact.estimate.by": { from: [A_PERSON], says: "Who estimated it" },
          "status": { from: [THE_RUN], says: "Open, since nothing has been done about it yet" },
          "treatment": { from: [A_PERSON], says: "Avoid, reduce, transfer or accept" },
          "review_date": { from: [THE_CLOCK], says: "The next look, sooner for a system of high criticality" },
          "related": { from: ["configuration-item.id", "incident.id"], says: "The system, and the incident that showed it" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["owner", "criticality", "services"], says: "Each system names who answers for it, how much is lost while it is down and what it holds up" },
          missing: { does: "wait", says: "With no list of systems there is nothing to look at" },
          weak: { does: "wait", says: "A system whose criticality is unknown can't be weighed, so its owner fills it in first" },
          changed: { does: "open again", says: "The risks of that system are looked at again" },
          takenBack: { does: "open again", says: "The risks that rest only on that system are put up for closing" },
        },
        {
          record: Incident, enough: { fields: ["cause"], says: "The incident says what caused it" },
          missing: { does: "go on", says: "Nothing has gone wrong yet, so the causes rest on the systems alone" },
          weak: { does: "go on", says: "An incident with no cause yet is named as evidence and not as a cause" },
          changed: { does: "open again", says: "A cause found later can change what the risk says" },
          takenBack: { does: "open again", says: "The cause is taken out, and the risk stands only if a system still supports it" },
        },
      ],
      done: "Each system of high criticality has a risk entry asked for or a stated reason that none is needed",
    },
    {
      activity: E8_3_1_9,
      writes: [
        {
          act: "ask", record: Audit, one: "one for each review of how well the systems would stand up to the risks on the list",
          fields: {
            "title": { from: [THE_CLOCK], says: "The review and when it was held" },
            "kind": { from: [THE_RUN], says: "Internal, as the business looks at itself" },
            "objective": { from: ["risk.title"], says: "Which risks the systems were meant to be able to take" },
            "scope": { from: ["service.name", "configuration-item.name"], says: "The services and systems looked at, and those left for another time" },
            "criteria": { from: ["continuity-plan.id", THE_RUN], says: "The good practices the systems were held against, each cited, and the business's own recovery plans" },
            "auditor": { from: [THE_RUN], says: "Who looked, and it is said openly when that is also who runs the systems" },
            "reported_on": { from: [THE_CLOCK], says: "The day the result was given" },
            "conclusion": { from: [A_PERSON], says: "Whether the business could take these risks today, in one sentence" },
          },
        },
        {
          act: "ask", record: AuditFinding, one: "one for each practice that is missing or half done",
          onlyIf: "the review found a practice that is missing or half done; where all of them held, its conclusion says so",
          fields: {
            "title": { from: [THE_RUN], says: "The gap in a few words, such as all backups sitting in the same account" },
            "criterion": { from: ["continuity-plan.rto_hours", THE_RUN], says: "The practice, or the time to come back, that was not met" },
            "condition": { from: ["configuration-item.depends_on", "continuity-plan.dependencies[].single_point"], says: "What was really there, such as one login that everything hangs on" },
            "effect": { from: ["risk.consequence", "service.name"], says: "What could happen to which service while the gap is open" },
            "grade": { from: [THE_RUN], says: "How far it falls short" },
            "risk": { from: ["risk.id"], says: "The risk that the gap makes worse" },
            "owner": { from: ["risk.owner"], says: "Whoever answers for that risk has to answer for the gap" },
            "due": { from: [A_PERSON], says: "The day that owner has to say what is done about it" },
          },
        },
      ],
      inputs: [
        {
          record: Risk, enough: { fields: ["title", "consequence", "owner"], says: "Each risk says what could happen, what would follow and who answers for it" },
          missing: { does: "wait", says: "The review asks whether the systems could take a given blow, so the blows have to be named first" },
          weak: { does: "go on", says: "The systems are tried against the worst that such a risk could do, and the scope says that its result was assumed" },
          changed: { does: "open again", says: "The systems are held against the risk as it now stands, in a fresh review" },
          takenBack: { does: "keep", says: "The gap was found in the system and is there with or without that risk" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "depends_on"], says: "Each system names the others it can't work without" },
          missing: { does: "wait", says: "Nobody can find the one part everything hangs on while the parts are not listed" },
          weak: { does: "go on", says: "A system that names nothing it needs is reported as a gap in itself" },
          changed: { does: "open again", says: "A system that now leans on something else is looked at again on its own" },
          takenBack: { does: "keep", says: "The review says what was in use on its day, and the gap can be closed as gone with the system" },
        },
        {
          record: Service, enough: { fields: ["name", "configuration_items"], says: "Each service says which systems it is made of" },
          missing: { does: "go on", says: "The gaps are told system by system, and the scope says that nobody has yet said which service each one carries" },
          weak: { does: "go on", says: "The systems behind that service are taken from what the systems say about themselves" },
          changed: { does: "open again", says: "A service that was rebuilt on other systems has not been reviewed, so its turn comes again" },
          takenBack: { does: "keep", says: "The result for a service that was given up stays as part of that day's review" },
        },
        {
          record: ContinuityPlan, enough: { fields: ["rto_hours", "dependencies[].single_point"], says: "The plan says how fast the work must be back and which things have no second way in" },
          missing: { does: "go on", says: "Having no plan for getting back on its feet is the first gap the review reports" },
          weak: { does: "go on", says: "The review names the thing nobody has checked for a second way in" },
          changed: { does: "open again", says: "Stricter hours can turn a system that held into one that doesn't" },
          takenBack: { does: "keep", says: "The review goes on citing the plan that was in force on its day" },
        },
      ],
      done: "Every service on the list was looked at or named as left out, and each gap has somebody who has to answer it",
      waits: [{ type: "decision-record", says: "What each possible improvement would cost, which an option in a decision has no field for" }],
    },
  ],
  left: [
    { activity: E8_3_1_2, because: "no record type yet", type: "unit-risk-tolerance", says: "What each part of the business could lose and still go on, who said so and when they are asked again has no home. A policy holds the limit people are bound to afterward, and not what each part said it could bear" },
  ],
};
