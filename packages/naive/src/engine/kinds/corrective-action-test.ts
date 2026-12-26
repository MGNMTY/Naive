// Who may move a corrective action: the rules its contract states (docs/master/C2-11-risk-and-compliance-apqc-11-0/kinds/corrective-action.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/corrective-action-test.ts

import contract from "../../../../../docs/master/C2-11-risk-and-compliance-apqc-11-0/kinds/corrective-action.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
