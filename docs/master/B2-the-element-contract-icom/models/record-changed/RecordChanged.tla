------------------------------ MODULE RecordChanged ------------------------------
(***************************************************************************)
(* A record an element read gets a new version.                             *)
(*                                                                          *)
(* A master record is kept as dated versions (B7 4.8), so the store can say *)
(* "this element read version 1 and the record is now at version 2". Each   *)
(* input says beside itself what its element does then (proposed):          *)
(*                                                                          *)
(*   gate      raise it at the next phase gate, for a person to look at.    *)
(*   again     run the element again at once.                               *)
(*   leave     do nothing: the read was a snapshot by design.               *)
(*   unstated  the input says nothing, and the default answers for it.      *)
(*                                                                          *)
(* Whatever the answer is, it is recorded for every element that read the   *)
(* record, in the step that writes the new version. A change that raised    *)
(* nothing anywhere could not be told from one nobody thought about.        *)
(*                                                                          *)
(* Five mistakes are worth modelling, each a constant that turns one on:    *)
(* an unstated input answers nothing, one change runs an element twice, a   *)
(* run started again replaces a record a person approved, an element's own  *)
(* write to its own input starts it again, and the business leaves a phase  *)
(* with a raised item nobody answered.                                      *)
(***************************************************************************)
EXTENDS Naturals

CONSTANTS Elements,    \* the elements that may read the record
          MaxV,        \* how many versions the record may reach, to keep the check finite
          Phases,      \* 1..N, the lifecycle in order
          NoDefault,   \* sabotage: an input that states nothing gets no answer
          Twice,       \* sabotage: a run-again fires on every delivery of the ask, not once per change
          Overwrite,   \* sabotage: a run started again replaces a record a person approved
          SelfStart,   \* sabotage: an element's own write to its own input counts as a change to it
          LostAtGate   \* sabotage: the phase is left with a raised item unanswered

VARIABLES v,           \* the record's current version
          wrote,       \* who wrote each version: an element, "person", or "nobody" for a version not written yet
          says,        \* what each element's input states: "gate", "again", "leave" or "unstated"
          read,        \* the version each element's last run read, 0 when it has never run
          ans,         \* the version each element's latest recorded answer is about, 0 for none
          asked,       \* the versions each element has been asked to run again for
          ran,         \* how many runs were started again, per element and version asked for
          out,         \* the record each element wrote: "none", "draft" or "approved"
          beside,      \* a new result is waiting beside an approved record for a person
          replaced,    \* a run replaced an approved record with no person (the mistake Overwrite makes)
          raised,      \* the phase in which an item was raised for each element, 0 for none open
          phase        \* where the business stands

vars == <<v, wrote, says, read, ans, asked, ran, out, beside, replaced, raised, phase>>

Versions == 1..MaxV
Stated == {"gate", "again", "leave", "unstated"}

TypeOk ==
  /\ v \in Versions
  /\ wrote \in [Versions -> Elements \cup {"person", "nobody"}]
  /\ says \in [Elements -> Stated]
  /\ read \in [Elements -> 0..MaxV]
  /\ ans \in [Elements -> 0..MaxV]
  /\ asked \in [Elements -> SUBSET Versions]
  /\ ran \in [Elements -> [Versions -> 0..2]]
  /\ out \in [Elements -> {"none", "draft", "approved"}]
  /\ beside \in [Elements -> BOOLEAN]
  /\ replaced \in BOOLEAN
  /\ raised \in [Elements -> Phases \cup {0}]
  /\ phase \in Phases

\* Every way the inputs may be written is a start state, so one check covers them all.
Init ==
  /\ v = 1
  /\ wrote = [n \in Versions |-> IF n = 1 THEN "person" ELSE "nobody"]
  /\ says \in [Elements -> Stated]
  /\ read = [e \in Elements |-> 0]
  /\ ans = [e \in Elements |-> 0]
  /\ asked = [e \in Elements |-> {}]
  /\ ran = [e \in Elements |-> [n \in Versions |-> 0]]
  /\ out = [e \in Elements |-> "none"]
  /\ beside = [e \in Elements |-> FALSE]
  /\ replaced = FALSE
  /\ raised = [e \in Elements |-> 0]
  /\ phase = 1

\* What an element's input answers when writer w writes a new version.
\* An element that never read the record is owed nothing: it reads the new version when it first runs.
\* An element's own write is not a change to it. An unstated input takes the default, which is the gate.
Answer(e, w) ==
  IF read[e] = 0 THEN "none"
  ELSE IF e = w /\ ~SelfStart THEN "own"
  ELSE IF says[e] = "unstated" THEN (IF NoDefault THEN "silence" ELSE "gate")
  ELSE says[e]

\* An element runs for the first time and reads the version current now.
FirstRun(e) ==
  /\ read[e] = 0
  /\ read' = [read EXCEPT ![e] = v]
  /\ out' = [out EXCEPT ![e] = "draft"]
  /\ UNCHANGED <<v, wrote, says, ans, asked, ran, beside, replaced, raised, phase>>

\* A person approves what the element wrote.
Approve(e) ==
  /\ out[e] = "draft"
  /\ out' = [out EXCEPT ![e] = "approved"]
  /\ UNCHANGED <<v, wrote, says, read, ans, asked, ran, beside, replaced, raised, phase>>

\* The record gets a new version, written by a person or by an element that has run.
\* The same step records the answer of every element that read it.
NewVersion(w) ==
  /\ v < MaxV
  /\ w \in Elements => read[w] # 0
  /\ v' = v + 1
  /\ wrote' = [wrote EXCEPT ![v + 1] = w]
  /\ ans' = [e \in Elements |-> IF Answer(e, w) \in {"none", "silence"} THEN ans[e] ELSE v + 1]
  /\ asked' = [e \in Elements |-> IF Answer(e, w) = "again" THEN asked[e] \cup {v + 1} ELSE asked[e]]
  /\ raised' = [e \in Elements |-> IF Answer(e, w) = "gate" /\ raised[e] = 0 THEN phase ELSE raised[e]]
  /\ read' = [e \in Elements |-> IF Answer(e, w) = "own" THEN v + 1 ELSE read[e]]
  /\ UNCHANGED <<says, ran, out, beside, replaced, phase>>

\* The run mechanism starts the element again for a version it was asked about. The ask may be delivered more than
\* once; the run starts only while the element has not yet read that version, so one change is one run. It reads the
\* version current now. A record a person approved is not replaced: the new result waits beside it.
RunAgain(e, n) ==
  /\ n \in asked[e]
  /\ ran[e][n] < 2
  /\ Twice \/ read[e] < n
  /\ ran' = [ran EXCEPT ![e][n] = @ + 1]
  /\ read' = [read EXCEPT ![e] = v]
  /\ IF out[e] = "approved"
       THEN IF Overwrite
              THEN replaced' = TRUE /\ UNCHANGED <<out, beside>>
              ELSE beside' = [beside EXCEPT ![e] = TRUE] /\ UNCHANGED <<out, replaced>>
       ELSE out' = [out EXCEPT ![e] = "draft"] /\ UNCHANGED <<beside, replaced>>
  /\ UNCHANGED <<v, wrote, says, ans, asked, raised, phase>>

\* A person takes the new result or keeps the approved one. Either way a person settled it.
PersonSettles(e) ==
  /\ beside[e]
  /\ beside' = [beside EXCEPT ![e] = FALSE]
  /\ UNCHANGED <<v, wrote, says, read, ans, asked, ran, out, replaced, raised, phase>>

\* At the gate a person answers a raised item by asking for the element to run again. The gate offers that only
\* while the element has not read the version current now: an element that is up to date, because it ran again or
\* wrote the version itself, has nothing to run again for.
GateRunsAgain(e) ==
  /\ raised[e] # 0
  /\ read[e] < v
  /\ raised' = [raised EXCEPT ![e] = 0]
  /\ asked' = [asked EXCEPT ![e] = @ \cup {v}]
  /\ UNCHANGED <<v, wrote, says, read, ans, ran, out, beside, replaced, phase>>

\* At the gate a person answers a raised item by keeping what is there, or by skipping it. Both are recorded.
GateKeeps(e) ==
  /\ raised[e] # 0
  /\ raised' = [raised EXCEPT ![e] = 0]
  /\ UNCHANGED <<v, wrote, says, read, ans, asked, ran, out, beside, replaced, phase>>

\* The business moves to the next phase. Every raised item has an answer.
NextPhase ==
  /\ phase + 1 \in Phases
  /\ LostAtGate \/ \A e \in Elements : raised[e] = 0
  /\ phase' = phase + 1
  /\ UNCHANGED <<v, wrote, says, read, ans, asked, ran, out, beside, replaced, raised>>

Next ==
  \/ \E e \in Elements : FirstRun(e)
  \/ \E e \in Elements : Approve(e)
  \/ \E w \in Elements \cup {"person"} : NewVersion(w)
  \/ \E e \in Elements, n \in Versions : RunAgain(e, n)
  \/ \E e \in Elements : PersonSettles(e)
  \/ \E e \in Elements : GateRunsAgain(e)
  \/ \E e \in Elements : GateKeeps(e)
  \/ NextPhase
  \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

(***************************************************************************)
(* What must hold.                                                         *)
(***************************************************************************)

\* An element that read an older version has a recorded answer about the version current now:
\* raised, asked to run again, or left alone by its own word. A change never passes in silence.
NoSilence ==
  \A e \in Elements : (read[e] # 0 /\ read[e] < v) => ans[e] = v

\* One change starts an element again at most once, however often the ask is delivered.
OncePerChange ==
  \A e \in Elements, n \in Versions : ran[e][n] <= 1

\* A run started again never replaces a record a person approved. The new result waits for a person.
ApprovedIsNeverReplacedByARun == ~replaced

\* An element is never asked to run again for a version it wrote itself.
NeverStartedByItsOwnWrite ==
  \A e \in Elements : \A n \in asked[e] : wrote[n] # e

\* An item raised in a phase is answered before the business leaves that phase.
RaisedIsAnsweredAtItsGate ==
  \A e \in Elements : raised[e] # 0 => raised[e] = phase

Invariants ==
  /\ TypeOk
  /\ NoSilence
  /\ OncePerChange
  /\ ApprovedIsNeverReplacedByARun
  /\ NeverStartedByItsOwnWrite
  /\ RaisedIsAnsweredAtItsGate

=============================================================================
