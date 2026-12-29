// The choices a person makes before anything is built.
import { E8_1_4_5, E8_5_3_6 } from "../handles.ts";
import type { Choice } from "./shape.ts";

export const CHOICES: readonly Choice[] = [
  {
    question: "Is the design of a system a record of its own, or is it read from the list of systems?",
    ways: [
      "It is a record of its own, one for each system: its parts, what each does and what passes between them. A person approves the whole design, and a new version replaces the old one.",
      "It is read from the list of systems. A planned part stands on that list as proposed, beside the parts that run, and says what it does and what it passes on. The choice of a design is the answer on its decision.",
    ],
    recommended: 1,
    why: "Each part is then described once, so the design cannot say one thing and the list another. It takes one more field on IT's own list, what a part does. The price is that nobody signs a whole design under one version number: which design was in force on a day, and what changed since, is read from the history of the list. The first way is better once people outside the business build from a design it has signed.",
    contents: [{ activity: E8_1_4_5, at: 4 }, { activity: E8_5_3_6, at: 3 }, { activity: E8_5_3_6, at: 7 }],
  },
];
