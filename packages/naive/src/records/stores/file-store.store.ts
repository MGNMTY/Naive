// The file store the code has today: a folder written through the door on one machine, one file at a time. The tests
// and this repository's own work use it; it is not a box. Values from the storage need page's table (EE-486).
import { store } from "../storage-needs.ts";

export const FileStore = store({
  id: "file-store",
  provides: { volume: "many", together: false, numbering: "unique", lookup: "scan", largeContent: true, erasable: false },
  takesWrites: true,
});
