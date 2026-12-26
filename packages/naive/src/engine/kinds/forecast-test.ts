// Who may move a forecast: the rules its contract states (docs/master/C2-9-finance-apqc-9-0/kinds/forecast.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/forecast-test.ts

import contract from "../../../../../docs/master/C2-9-finance-apqc-9-0/kinds/forecast.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
