// The kernel's timeline host and its encryption, for the units that reach the kernel only through core
// (packages/daedalus/scripts/dependency-rules.json). They live in packages/kernel/src/ports/.
export { Cipher, KeyUnavailable } from "../../../../kernel/src/ports/cipher.ts";
export { type HostStopped, TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
export type { ChainBroken, Envelope, EnvelopeEvent, Line, StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
