// The seam core reads business time through. Core sits below platform/clock.ts, the one clock (EE-281), and cannot import
// it, so that module registers itself here when it loads, as the timeline registers its append (timeline-registry.ts).
// Until it has loaded there is no pinned time to read, and the system clock is the answer.

let clock: () => Date = () => new Date();

/** Registers the one clock. Called once, by platform/clock.ts. */
export const useClock = (now: () => Date): void => { clock = now; };

/** The current business time as an ISO 8601 string, for a line core writes. */
export const lineTime = (): string => clock().toISOString();
