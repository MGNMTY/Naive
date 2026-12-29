// What the activities of 8.3.4 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { E8_3_4_1, E8_3_4_2, E8_3_4_3 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_3_4_1,
      writes: [{
        act: "modify", record: Service, while: ["active"], one: "each service the business has in use",
        fields: {
          "outage_impact[].after_hours": { from: [A_PERSON, "incident.impact"], says: "How many hours into the outage a new loss begins, asked at an hour, a day and a week" },
          "outage_impact[].loss": { from: [A_PERSON, "service.users", "configuration-item.depends_on[]", "incident.impact"], says: "What is lost from then on and who loses it, counting the other services that stop along with this one" },
        },
      }],
      inputs: [
        {
          record: Service, enough: { fields: ["description", "users"], says: "The service says what it does and who depends on it" },
          calls: { "status": "active" },
          missing: { does: "wait", says: "With no service written down there is nothing whose loss could be judged" },
          weak: { does: "wait", says: "Whoever owns the service says who depends on it first, because the loss is theirs" },
          changed: { does: "open again", says: "New users can lose something else, or lose it sooner, so they are asked" },
          takenBack: { does: "keep", says: "What its loss would have meant stays readable with the service that was switched off" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["services", "depends_on"], says: "Each system says which services it holds up and what it needs itself" },
          missing: { does: "go on", says: "No systems are listed, so each service is judged as if it failed alone, and its loss says that others may fall with it" },
          weak: { does: "go on", says: "A system tied to no service is left out, and its owner is asked what it is for" },
          changed: { does: "open again", says: "When a system comes to hold up more services, the loss of each of those is judged again" },
          takenBack: { does: "open again", says: "Losses that came only through that system are taken out" },
        },
        {
          record: Incident, enough: { fields: ["services", "impact"], says: "A past outage says which service was down and who felt it" },
          missing: { does: "go on", says: "Nothing has gone down yet, so the losses are what the users expect and not what they lived through" },
          weak: { does: "go on", says: "An outage that does not say who felt it is left out, and the users are asked instead" },
          changed: { does: "open again", says: "If the outage turns out to have cost more than first written, the loss is raised to match" },
          takenBack: { does: "open again", says: "The loss goes back to what the users themselves expect" },
        },
      ],
      done: "For every service in use, anybody can read what is lost after an hour, a day and a week without it, and who loses it",
    },
  ],
  left: [
    {
      activity: E8_3_4_2, because: "worked out from other records",
      says: "A gap is the space between two things already written down: a service with no recovery plan, a trial that took longer than the plan allows, a plan nobody ever tried, or a supplier who promises to be back later than the business can wait. Once each plan names the services it covers, the list can be drawn up fresh every time it is read. What the business then does about a gap is written down as a risk",
    },
    {
      activity: E8_3_4_3, because: "no record type yet", type: "crisis-arrangement",
      says: "This settles how the business is led when its systems fail: who leads and who steps in, what sets the plan going, how one team hands over to the next, and who is told when mail and chat are the things that are down. A recovery plan holds only the steps that bring back one activity",
    },
  ],
};
