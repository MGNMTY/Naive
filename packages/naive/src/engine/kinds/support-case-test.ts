// Who may move a support case: the rules its contract states (docs/master/C2-6-customer-service-apqc-6-0/kinds/support-case.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/support-case-test.ts

import contract from "../../../../../docs/master/C2-6-customer-service-apqc-6-0/kinds/support-case.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
provesRule("SystemOnly", contract);
