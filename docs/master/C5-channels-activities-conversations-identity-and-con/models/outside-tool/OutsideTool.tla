---- MODULE OutsideTool ----
\* One change a step makes in an outside tool, and one event that comes back, through Naive's connection port and
\* the vendor that holds the sign-in. The vendor drops a repeat of the same key for one day and forgets the key after.
\* CONNECTED = FALSE: the port calls without reading the business's connection record.
\* ASKS = FALSE: an unclear call is made again with the same key instead of being looked up.
\* WAITS = FALSE: the tool is looked up while the call may still be on its way.
\* SWEEPS = FALSE: Naive only waits to be told of an event, and never looks for what it missed.
\* FOLDS = FALSE: the same event told twice is written twice.
EXTENDS Naturals
CONSTANTS CONNECTED, ASKS, WAITS, SWEEPS, FOLDS
VARIABLES conn, send, made, flying, day, broke, event, told, kept
vars == <<conn, send, made, flying, day, broke, event, told, kept>>

\* send: ready, calling, unclear, done, failed, refused. made: how often the tool did it. flying: a lost call may still land.
\* day: "same" while the vendor remembers the key. told: how often the vendor told Naive. kept: how often it was written.
Init == conn = "connected" /\ send = "ready" /\ made = 0 /\ flying = FALSE /\ day = "same" /\ broke = FALSE
  /\ event = FALSE /\ told = 0 /\ kept = 0

Does == made' = (IF day = "same" /\ made > 0 THEN made ELSE made + 1)
SendVars == <<send, made, flying, day, broke>>
EventVars == <<event, told, kept>>

Refuse == send = "ready" /\ CONNECTED /\ conn # "connected" /\ send' = "refused"
  /\ UNCHANGED <<conn, made, flying, day, broke, EventVars>>
Call == send = "ready" /\ (conn = "connected" \/ ~CONNECTED) /\ send' = "calling" /\ broke' = (conn # "connected")
  /\ UNCHANGED <<conn, made, flying, day, EventVars>>
Answered == send = "calling" /\ Does /\ send' = "done" /\ UNCHANGED <<conn, flying, day, broke, EventVars>>
TurnedDown == send = "calling" /\ send' = "failed" /\ UNCHANGED <<conn, made, flying, day, broke, EventVars>>
\* No answer. The tool did it, or did not, or will in a moment.
NoAnswer == send = "calling" /\ send' = "unclear" /\ UNCHANGED <<conn, day, broke, EventVars>>
  /\ ((Does /\ flying' = FALSE) \/ (made' = made /\ flying' = FALSE) \/ (made' = made /\ flying' = TRUE))
Lands == flying /\ Does /\ flying' = FALSE /\ UNCHANGED <<conn, send, day, broke, EventVars>>
\* The tool is looked up, or a person looks when the tool cannot be asked. Both see what the tool did.
Look == send = "unclear" /\ ASKS /\ (~flying \/ ~WAITS) /\ send' = (IF made > 0 THEN "done" ELSE "failed")
  /\ UNCHANGED <<conn, made, flying, day, broke, EventVars>>
Blind == send = "unclear" /\ ~ASKS /\ made < 2 /\ Does /\ send' = "done" /\ UNCHANGED <<conn, flying, day, broke, EventVars>>
DayPasses == day = "same" /\ day' = "later" /\ UNCHANGED <<conn, send, made, flying, broke, EventVars>>
Revoke == conn = "connected" /\ conn' = "revoked" /\ UNCHANGED <<SendVars, EventVars>>

Happens == conn = "connected" /\ ~event /\ event' = TRUE /\ UNCHANGED <<conn, SendVars, told, kept>>
Write == kept' = (IF FOLDS /\ kept > 0 THEN kept ELSE kept + 1)
\* The vendor tells Naive, up to three times. Naive is up and writes it, or is down and the message is gone.
Told == event /\ told < 3 /\ told' = told + 1 /\ (Write \/ kept' = kept) /\ UNCHANGED <<conn, SendVars, event>>
Sweep == SWEEPS /\ event /\ kept = 0 /\ conn = "connected" /\ Write /\ UNCHANGED <<conn, SendVars, event, told>>
Rest == UNCHANGED vars

Next == Refuse \/ Call \/ Answered \/ TurnedDown \/ NoAnswer \/ Lands \/ Look \/ Blind \/ DayPasses \/ Revoke
  \/ Happens \/ Told \/ Sweep \/ Rest
Spec == Init /\ [][Next]_vars /\ WF_vars(Lands) /\ WF_vars(Look) /\ WF_vars(Blind) /\ WF_vars(Sweep)

\* The tool does one change at most once.
OnceOutside == made <= 1
\* Nothing is called for a business whose connection is not connected.
OnlyConnected == ~broke
\* What the step says happened is what happened, and stays so.
SaysWhatHappened == (send = "done" => made >= 1) /\ (send \in {"failed", "refused"} => made = 0 /\ ~flying)
\* One event is written once.
WrittenOnce == kept <= 1
\* An unclear call is settled, and an event is written unless the person ended the connection first.
Settles == (send = "unclear") ~> (send \in {"done", "failed"})
NothingLost == event ~> (kept > 0 \/ conn = "revoked")
====
