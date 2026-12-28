// The one order Strategy's processes keep that no record they read says (EE-220).
import type { WaitReason } from "../../engine/program/program.ts";

/** Why a process that writes a strategy record waits for a pre-registration. */
export const REGISTERED_FIRST: WaitReason = { decision: "EE-220", says: "what would prove an idea wrong is written down before the mission, the vision and the rest of the strategy" };
