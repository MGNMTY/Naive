import { E8_3_5_7, E8_7_6_7 } from "../handles.ts";
import type { AskedFor } from "./shape.ts";

export const securityAlert: AskedFor = {
  type: "security-alert",
  fact: "This guard raised this warning at this moment, and whoever read it judged it real or not, for this reason.",
  class: "transactional",
  why_class: "It comes once, is read and judged, and is closed.",
  writers: [E8_3_5_7, E8_7_6_7],
  lifecycle: "case",
  folder: "it/security-alerts",
  standard: "ISO/IEC 27035-1:2023, information security incident management; NIST SP 800-61r3",
  required: ["title", "source", "came_at"],
  fields: {
    "title": ["text", "What the guard saw and in which system, in one line"],
    "source": [{ one_of: ["sign-in", "network", "application", "device", "door", "other"] }, "What sort of guard raised it"],
    "control": [{ id: "control" }, "The guard itself, when the business lists it among its controls"],
    "came_at": ["moment", "When it came in"],
    "read_by": ["text", "The person id or worker id of whoever read it and judged it"],
    "real": [{ one_of: ["yes", "no", "not-known"] }, "Whether it was a real threat. Left out until somebody has judged it"],
    "real_why": ["text", "What showed that it was real or was not"],
    "incident": [{ id: "incident" }, "The incident it opened or belongs to, when it was real. Several warnings can lead to one"],
  },
  holds: [
    { activity: E8_3_5_7, at: 0, fields: ["title", "source", "control", "came_at"] },
    { activity: E8_3_5_7, at: 1, fields: ["real", "real_why", "read_by"] },
    { activity: E8_7_6_7, at: 2, fields: ["title", "came_at", "read_by", "real"] },
  ],
  computed: {
    "differs": "the warnings of one week are counted by guard and set beside the count of the weeks before",
    "configuration_item": "the title names the system, and incident.configuration_items lists the systems a real one reached",
    "place": "the title says which door it was, when it was one",
    "tried": "the title says it",
    "by_whom": "incident.cause says who or what was behind a real one",
    "read_at": "the version history says when it was read",
    "evidence": "the logs and copies kept as proof belong to the incident, because a break-in that a customer reports has no warning to hang them on",
  },
  not_instead: {
    "incident": "It begins when something is wrong, and counting every false alarm as one would spoil the count of real ones. It cannot say that a warning was read and found false, and one incident can follow from many warnings.",
    "signal": "It tells of something that happened outside the business.",
    "control-test": "It is one planned trial of a guard, and not something the guard saw by itself.",
    "evidence": "It is the result of a check or an eval that was run.",
  },
  inputs: {
    missing: "A warning from a guard that is on no list of controls is still written down with the sort of guard, and the control is asked for.",
    poor: "When a warning does not say enough to judge it, a person looks at the system itself, and the answer is `not-known` when that shows nothing either.",
    changed: "When more comes to light, the same warning is judged again, and one that turns out to be real opens an incident then.",
    taken_back: "When the maker of the guard says it raised the warning by mistake, the warning is judged not real for that reason and still counts as a false alarm of that guard.",
  },
};
