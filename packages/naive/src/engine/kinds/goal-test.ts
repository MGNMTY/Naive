// Who may move a goal: the rules its contract states (docs/master/C2-1-strategy-apqc-1-0/kinds/goal.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/goal-test.ts

import contract from "../../../../../docs/master/C2-1-strategy-apqc-1-0/kinds/goal.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
provesRule("SystemOnly", contract);
