// The hosted box: rows that carry its id, in Neon Postgres (EE-546, docs/master/D13-hosted-platform/README.md,
// section 1), one act at a time in one transaction, with large content in the object store. Its volume is a stream.
// How large one box may grow has not been measured on Neon.
//
// These values are proposals: the storage need page reads them from the hosted platform view, and they hold until
// this module is written against the vendored source (EE-486).
import { store } from "../storage-needs.ts";

export const HostedBox = store({
  id: "hosted-box",
  provides: { volume: "stream", together: true, numbering: "gapless", lookup: "indexed", largeContent: true, erasable: true },
  takesWrites: true,
});
