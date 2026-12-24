---- MODULE OutsideWork ----
\* One run of a program, through everything that may go wrong at once. models/side-effect holds one call and
\* models/cancel holds one cancel; this model holds a program of three steps to both while the host may stop in the
\* middle of a call, the workflow engine may lose its memory, and a person may cancel at any time.
\* Step 1 can be undone. Steps 2 and 3 cannot.
\* TICKET = FALSE: a call that a stopped host may have made is made again.
\* DOUBT = FALSE: an engine that forgot the run starts its steps again instead of asking the world.
\* ASKALL = FALSE: an engine that forgot the run stops asking at a cancel or at the first step that did not happen.
EXTENDS Naturals, FiniteSets
CONSTANTS TICKET, DOUBT, ASKALL
Steps == 1..3
Reversible == {1}
VARIABLES run, pc, phase, calls, stands, known, missing, cancel, doubt, stays, forgot
vars == <<run, pc, phase, calls, stands, known, missing, cancel, doubt, stays, forgot>>
\* phase: idle (at a step's boundary), calling, asking, undoing, ended. `run` is what the timeline says.
Init == run = "running" /\ pc = 1 /\ phase = "idle" /\ calls = [s \in Steps |-> 0] /\ stands = {} /\ known = {}
  /\ missing = {} /\ cancel = FALSE /\ doubt = FALSE /\ stays = {} /\ forgot = 0

Went == IF cancel THEN "cancelling" ELSE "running"
\* A program ends its body: with every step known it is done, or else it undoes and then says how it ended.
Boundary == phase = "idle" /\ (pc > 3 \/ (cancel /\ (~doubt \/ ~ASKALL)))
Finish == Boundary /\ pc > 3 /\ missing = {} /\ run' = "done" /\ phase' = "ended"
  /\ UNCHANGED <<pc, calls, stands, known, missing, cancel, doubt, stays, forgot>>
GiveUp == Boundary /\ ~(pc > 3 /\ missing = {}) /\ phase' = "undoing"
  /\ UNCHANGED <<run, pc, calls, stands, known, missing, cancel, doubt, stays, forgot>>

Call == phase = "idle" /\ pc <= 3 /\ ~Boundary /\ ~doubt /\ phase' = "calling"
  /\ UNCHANGED <<run, pc, calls, stands, known, missing, cancel, doubt, stays, forgot>>
Happens == calls' = [calls EXCEPT ![pc] = @ + 1] /\ stands' = stands \cup {pc}
Not == UNCHANGED <<calls, stands>>
Answered == phase = "calling" /\ Happens /\ known' = known \cup {pc} /\ pc' = pc + 1 /\ phase' = "idle"
  /\ UNCHANGED <<run, missing, cancel, doubt, stays, forgot>>
Declined == phase = "calling" /\ Not /\ phase' = "undoing" /\ missing' = missing \cup {pc}
  /\ UNCHANGED <<run, pc, known, cancel, doubt, stays, forgot>>
\* The answer is lost, or the host stops during the call. The call happened or not, and nobody here knows.
Lost == phase = "calling" /\ (Happens \/ Not) /\ phase' = "asking" /\ run' = "reconciling"
  /\ UNCHANGED <<pc, known, missing, cancel, doubt, stays, forgot>>
Blind == ~TICKET /\ phase = "calling" /\ calls[pc] < 2 /\ Happens
  /\ UNCHANGED <<run, pc, phase, known, missing, cancel, doubt, stays, forgot>>

AskFirst == phase = "idle" /\ doubt /\ ~Boundary /\ phase' = "asking"
  /\ UNCHANGED <<run, pc, calls, stands, known, missing, cancel, doubt, stays, forgot>>
Yes == phase = "asking" /\ pc \in stands /\ known' = known \cup {pc} /\ pc' = pc + 1 /\ phase' = "idle" /\ run' = Went
  /\ UNCHANGED <<calls, stands, missing, cancel, doubt, stays, forgot>>
No == phase = "asking" /\ pc \notin stands /\ missing' = missing \cup {pc}
  /\ (IF doubt /\ ASKALL THEN pc' = pc + 1 /\ phase' = "idle" ELSE pc' = pc /\ phase' = "undoing")
  /\ UNCHANGED <<run, calls, stands, known, cancel, doubt, stays, forgot>>

Undo == phase = "undoing" /\ \E s \in known \cap Reversible \cap stands : stands' = stands \ {s}
  /\ UNCHANGED <<run, pc, phase, calls, known, missing, cancel, doubt, stays, forgot>>
End == phase = "undoing" /\ known \cap Reversible \cap stands = {}
  /\ run' \in (IF cancel THEN {"cancelled", "failed"} ELSE {"failed"}) /\ stays' = known \ Reversible /\ phase' = "ended"
  /\ UNCHANGED <<pc, calls, stands, known, missing, cancel, doubt, forgot>>

Cancel == phase # "ended" /\ ~cancel /\ cancel' = TRUE /\ run' = (IF run = "running" THEN "cancelling" ELSE run)
  /\ UNCHANGED <<pc, phase, calls, stands, known, missing, doubt, stays, forgot>>
\* The engine's own store is gone. The timeline still says the run began, and nothing else is remembered.
Forget == phase # "ended" /\ forgot < 2 /\ forgot' = forgot + 1 /\ (IF phase = "calling" THEN Happens \/ Not ELSE Not)
  /\ pc' = 1 /\ phase' = "idle" /\ known' = {} /\ missing' = {} /\ doubt' = DOUBT /\ run' = "reconciling"
  /\ UNCHANGED <<cancel, stays>>
Rest == phase = "ended" /\ UNCHANGED vars
Next == Finish \/ GiveUp \/ Call \/ Answered \/ Declined \/ Lost \/ Blind \/ AskFirst \/ Yes \/ No \/ Undo \/ End \/ Cancel \/ Forget \/ Rest

\* Rule 1: the world is called at most once for each step.
AtMostOnce == \A s \in Steps : calls[s] <= 1
\* Rule 2: done means every step happened and stands.
DoneIsTrue == run = "done" => stands = Steps
\* Rule 3: a run that failed or was cancelled names everything that still stands, and nothing else.
NamesWhatStands == run \in {"failed", "cancelled"} => stays = stands
\* Rule 4: what still stands at such an end is only what nothing can undo.
Undone == run \in {"failed", "cancelled"} => stands \cap Reversible = {}
====
