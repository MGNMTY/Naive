// The decision a person makes about a lane that went wrong. 4.1.7.1 asks it and 4.1.7.2 acts on one of its answers.

/** The decision about one lane of a plan. */
export const laneDecision = (plan: string, lane: string): string => `distribution-network-${plan}-${lane}`;
/** The answer that sends the business to find another carrier. */
export const CHANGE_CARRIER = "Change the carrier";
export const LANE_ANSWERS: readonly string[] = ["Keep it", CHANGE_CARRIER, "Stop using it"];
