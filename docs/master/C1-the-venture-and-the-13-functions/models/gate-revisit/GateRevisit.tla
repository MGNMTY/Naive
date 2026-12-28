------------------------------- MODULE GateRevisit -------------------------------
(***************************************************************************)
(* Revisiting a master record at a phase gate.                              *)
(*                                                                          *)
(* A business locks a record in during a phase and looks at it again at the *)
(* next one. Discovery is where the content moves most; later phases are    *)
(* where more rests on it. At a gate the record is presented and the founder *)
(* does one of three things, each of which is recorded:                     *)
(*                                                                          *)
(*   confirm    looked at it, still true. No new version.                   *)
(*   supersede  a new version, from today (B7, the dated master record).     *)
(*   skip       chose not to look at it now.                                *)
(*                                                                          *)
(* The point of recording a skip is that silence cannot be told from        *)
(* neglect. A business that never touches its business plan has a clean     *)
(* record of deciding so five times, not five blanks.                       *)
(*                                                                          *)
(* The race worth modelling is the one a person meets: the gate presents the *)
(* version that was current when the page was opened, and a run writes the  *)
(* record while they read. A confirm must then mean "this version", not     *)
(* "whatever is current", or the business has a record that says a founder  *)
(* confirmed words they never saw.                                          *)
(***************************************************************************)
EXTENDS Naturals

CONSTANTS Phases,      \* 1..N, the lifecycle in order
          MaxV,        \* how many versions the record may reach, to keep the check finite
          Silence,     \* sabotage: a phase may be left with nothing recorded
          StaleConfirm, \* sabotage: a confirm records whatever is current, not what was seen
          Blocking     \* sabotage: a skip refuses the phase change

VARIABLES phase,       \* where the business stands
          v,           \* the record's version
          open,        \* the version the founder is looking at, or 0 for not looking
          said,        \* what was recorded per phase: "confirmed", "superseded", "skipped" or "nothing"
          on           \* the version each recorded answer was about, per phase

vars == <<phase, v, open, said, on>>

Answers == {"confirmed", "superseded", "skipped", "nothing"}

TypeOk ==
  /\ phase \in Phases
  /\ v \in Nat
  /\ open \in Nat
  /\ said \in [Phases -> Answers]
  /\ on \in [Phases -> Nat]

Init ==
  /\ phase = 1
  /\ v = 1
  /\ open = 0
  /\ said = [p \in Phases |-> "nothing"]
  /\ on = [p \in Phases |-> 0]

\* The gate presents the record. What the founder sees is the version current now.
Present ==
  /\ open = 0
  /\ said[phase] = "nothing"
  /\ open' = v
  /\ UNCHANGED <<phase, v, said, on>>

\* A run writes the record while the founder reads it. This is the race.
WrittenMeanwhile ==
  /\ v < MaxV
  /\ v' = v + 1
  /\ UNCHANGED <<phase, open, said, on>>

\* Looked at it, still true. A confirm is about the version the founder saw.
Confirm ==
  /\ open # 0
  /\ said' = [said EXCEPT ![phase] = "confirmed"]
  /\ on' = [on EXCEPT ![phase] = IF StaleConfirm THEN v ELSE open]
  /\ open' = 0
  /\ UNCHANGED <<phase, v>>

\* A new version, which is the supersede of B7's dated master record.
Supersede ==
  /\ open # 0
  /\ v < MaxV
  /\ v' = v + 1
  /\ said' = [said EXCEPT ![phase] = "superseded"]
  /\ on' = [on EXCEPT ![phase] = v + 1]
  /\ open' = 0
  /\ UNCHANGED phase

\* Chose not to look now. Recorded, so it is not silence.
Skip ==
  /\ said[phase] = "nothing"
  /\ said' = [said EXCEPT ![phase] = "skipped"]
  /\ on' = [on EXCEPT ![phase] = v]
  /\ open' = 0
  /\ UNCHANGED <<phase, v>>

\* The business moves to the next phase. Every record it presented has an answer.
NextPhase ==
  /\ phase + 1 \in Phases
  /\ open = 0
  /\ IF Silence THEN TRUE ELSE said[phase] # "nothing"
  /\ IF Blocking THEN said[phase] # "skipped" ELSE TRUE
  /\ phase' = phase + 1
  /\ UNCHANGED <<v, said, on, open>>

Next ==
  \/ Present
  \/ WrittenMeanwhile
  \/ Confirm
  \/ Supersede
  \/ Skip
  \/ NextPhase
  \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

(***************************************************************************)
(* What must hold.                                                         *)
(***************************************************************************)

\* A phase the business has left has an answer on the record. Silence is impossible,
\* so a record nobody looked at cannot be told apart from one nobody decided about.
EveryPhaseLeftIsAnswered ==
  \A p \in Phases : p < phase => said[p] # "nothing"

\* Skipping is allowed at every gate: a business with no business plan is not stuck,
\* and declining five times in a row is a clean record.
NotStuckOnASkip ==
  (said[phase] = "skipped" /\ phase + 1 \in Phases /\ open = 0) => ENABLED NextPhase

Invariants == TypeOk /\ EveryPhaseLeftIsAnswered /\ NotStuckOnASkip

\* A confirm records the version the founder had open, never a later one a run wrote
\* while they were reading. This is the whole reason the gate carries a version with it:
\* without it the business holds a record saying a founder confirmed words they never saw.
ConfirmRecordsWhatWasOpen ==
  [][(said' # said /\ said'[phase] = "confirmed") => on'[phase] = open]_vars

=============================================================================
