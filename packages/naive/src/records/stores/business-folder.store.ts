// A business folder at rest (docs/master/D13-hosted-platform/README.md, section 10): data a person uploads or keeps,
// whose states are claims. It takes no writes. Values from the storage need page's table (EE-486).
import { store } from "../storage-needs.ts";

export const BusinessFolder = store({
  id: "business-folder",
  provides: { volume: "many", together: false, numbering: "unique", lookup: "scan", largeContent: true, erasable: false },
  takesWrites: false,
});
