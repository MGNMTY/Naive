// What 8.3.4's own activity adds to what a person agreed it writes (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activity from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { filled } from "../../accept-writing.ts";
import type { How } from "../../as-specified.ts";
import { E8_3_4_1 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { live, words } from "../8.3.1-develop-it-compliance-risk-and-security-strategy/which-records.ts";
import { writing } from "./what-it-writes.ts";

/** The systems a service runs on, and those that stop along with them because they need one that stopped. */
const stopping = (service: Rec, systems: readonly Rec[]): readonly Rec[] => {
  const down = new Set(systems.filter((s) => words(s, "services[]").includes(service.id) || words(service, "configuration_items[]").includes(s.id)));
  for (let before = -1; before !== down.size;) {
    before = down.size;
    for (const s of systems) if ([...down].some((d) => words(s, "depends_on[]").includes(d.id))) down.add(s);
  }
  return [...down];
};

export const losses: readonly [Writing, How] = [specOf(writing, E8_3_4_1), {
  title: "Evaluate IT continuity",
  parts: {
    [Service.id]: {
      prompt: "Only the people who use this service can say what they lose while it is down. Do not say it for them.",
      items: (read) => read(Service).filter((s) => live(s) && s.value["status"] !== "proposed").map((s) => ({
        about: s.id,
        from: [[Service, [s]], [ConfigurationItem, stopping(s, read(ConfigurationItem).filter(live))], [Incident, read(Incident).filter((i) => live(i) && filled(i.value, "impact") && words(i, "services[]").includes(s.id))]],
      })),
      question: "If this service stopped working, what would you lose after an hour, after a day and after a week, and who would lose it? Count the other services that would stop with it.",
    },
  },
}];
