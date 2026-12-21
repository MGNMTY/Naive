// The hosted box: one Durable Object with its own SQLite (docs/master/D13-hosted-platform/README.md, section 1), one
// act at a time, large content in the object store. Its volume is a stream inside the object's 10 GB, a hard edge
// because splitting a box across objects is not designed.
//
// These values are proposals: the storage need page reads them from the hosted platform view, and they hold until
// this module is written against the vendored source (EE-486).
import { store } from "../storage-needs.ts";

export const HostedBox = store({
  id: "hosted-box",
  provides: { volume: "stream", together: true, numbering: "gapless", lookup: "indexed", largeContent: true, erasable: true },
  takesWrites: true,
});
