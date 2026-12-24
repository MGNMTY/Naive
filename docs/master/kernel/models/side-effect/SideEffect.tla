---- MODULE SideEffect ----
\* A side effect is work a move does to the world outside the kernel (a payment, an email, a deploy).
\* The admitted event starts it after the line is written, never inside the step. Its run is a node:
\*   pending -> held (irreversible: waits for a person) -> running -> done | failed | unknown
\*   unknown -> reconciling -> running | done | failed  (the world is read back, never retried blind)
\*   failed -> pending (a person's retry: the next try of the same run) | settled (a person closes it)
\* The work is two steps: S, which nothing can undo, then W. The world counts how often each happened. The host may
\* crash and replay the timeline at any point; replay rebuilds the run from its lines and never starts a try again.
\* APPROVAL = FALSE: an irreversible effect runs without a person.
\* BLIND = TRUE: an unknown outcome is called again instead of read back.
\* KEYED = FALSE: replay starts the work again for the same event.
\* SAMEKEY = TRUE: every try has the first one's key, so the engine answers with the old failure and calls nothing.
\* AGENT = TRUE: an agent's retry is not held, and the approval of the try before still counts.
\* TWICE = TRUE: a second person's retry is taken while a try is under way.
\* RECALL = TRUE: a later try calls a step that stands again.
\* DROP = TRUE: a try that fails names only the steps it called itself, and loses those from the try before.
\* OLDCANCEL = TRUE: a cancel asked of one try is still asked of the next.
\* ANYSUCCESS = TRUE: the success of another run hides this one's failure.
\* EARLY = TRUE: the node stops showing the failure when a try starts, before it succeeds.
EXTENDS Naturals
CONSTANTS APPROVAL, BLIND, KEYED, SAMEKEY, AGENT, TWICE, RECALL, DROP, OLDCANCEL, ANYSUCCESS, EARLY
VARIABLES run, try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn, other
vars == <<run, try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn, other>>
Tries == 1..3
Open == {"pending", "running", "unknown", "reconciling"}

Init == run = "pending" /\ try = 1 /\ approved = FALSE /\ signed = 0 /\ started = {} /\ live = 0 /\ called = 0
  /\ at = "S" /\ s = 0 /\ w = 0 /\ own = FALSE /\ stands = FALSE /\ cancel = FALSE /\ cancelIn = 0 /\ other = FALSE

Hold == run = "pending" /\ APPROVAL /\ ~approved /\ run' = "held"
  /\ UNCHANGED <<try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn, other>>
Approve == run = "held" /\ run' = "pending" /\ approved' = TRUE /\ signed' = try
  /\ UNCHANGED <<try, started, live, called, at, s, w, own, stands, cancel, cancelIn, other>>
Start == run = "pending" /\ (APPROVAL => approved) /\ (KEYED => try \notin started)
  /\ started' = started \cup {try} /\ own' = FALSE
  /\ at' = (IF stands /\ ~RECALL THEN "W" ELSE "S")
  /\ (IF SAMEKEY /\ try > 1 THEN run' = "failed" /\ UNCHANGED <<live, called>>
      ELSE run' = "running" /\ live' = live + 1 /\ called' = try)
  /\ UNCHANGED <<try, approved, signed, s, w, stands, cancel, cancelIn, other>>
\* What a failed or stopped try says still stands.
Standing == IF DROP THEN own ELSE own \/ stands
Fails(did) == run' = "failed" /\ live' = live - 1 /\ stands' = (IF DROP THEN did ELSE did \/ stands)
\* The outside call: it happens or not, and the answer may be lost.
CallS == run = "running" /\ at = "S" /\ ~cancel
  /\ \/ s' = s + 1 /\ run' = "running" /\ at' = "W" /\ own' = TRUE /\ UNCHANGED <<live, stands>>
     \/ s' = s + 1 /\ run' = "unknown" /\ UNCHANGED <<live, stands, at, own>>
     \/ run' = "unknown" /\ UNCHANGED <<s, live, stands, at, own>>
     \/ Fails(FALSE) /\ UNCHANGED <<s, at, own>>
  /\ UNCHANGED <<try, approved, signed, started, called, w, cancel, cancelIn, other>>
CallW == run = "running" /\ at = "W" /\ ~cancel
  /\ \/ w' = w + 1 /\ run' = "done" /\ live' = live - 1 /\ UNCHANGED stands
     \/ w' = w + 1 /\ run' = "unknown" /\ UNCHANGED <<live, stands>>
     \/ run' = "unknown" /\ UNCHANGED <<w, live, stands>>
     \/ Fails(own) /\ UNCHANGED w
  /\ UNCHANGED <<try, approved, signed, started, called, at, s, own, cancel, cancelIn, other>>
Unknown == run = "unknown" /\ run' = (IF BLIND THEN "running" ELSE "reconciling")
  /\ UNCHANGED <<try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn, other>>
Reconcile == run = "reconciling"
  /\ \/ at = "S" /\ s > 0 /\ run' = "running" /\ at' = "W" /\ own' = TRUE /\ UNCHANGED <<live, stands>>
     \/ at = "S" /\ s = 0 /\ Fails(FALSE) /\ UNCHANGED <<at, own>>
     \/ at = "W" /\ w > 0 /\ run' = "done" /\ live' = live - 1 /\ UNCHANGED <<at, own, stands>>
     \/ at = "W" /\ w = 0 /\ Fails(own) /\ UNCHANGED <<at, own>>
  /\ UNCHANGED <<try, approved, signed, started, called, s, w, cancel, cancelIn, other>>
Cancel == run \in Open \cup {"held"} /\ ~cancel /\ cancel' = TRUE /\ cancelIn' = try
  /\ run' = (IF run \in {"pending", "held"} THEN "cancelled" ELSE run)
  /\ UNCHANGED <<try, approved, signed, started, live, called, at, s, w, own, stands, other>>
Stop == run = "running" /\ cancel /\ run' = "cancelled" /\ live' = live - 1 /\ stands' = Standing
  /\ UNCHANGED <<try, approved, signed, started, called, at, s, w, own, cancel, cancelIn, other>>
Again == try + 1 \in Tries /\ run' = "pending" /\ try' = try + 1 /\ cancel' = (cancel /\ OLDCANCEL)
  /\ UNCHANGED <<started, live, called, at, s, w, own, stands, cancelIn, other>>
Retry == run \in (IF TWICE THEN {"failed", "running"} ELSE {"failed"}) /\ Again /\ approved' = TRUE /\ signed' = try + 1
AgentRetry == AGENT /\ run = "failed" /\ Again /\ UNCHANGED <<approved, signed>>
Settle == run = "failed" /\ run' = "settled"
  /\ UNCHANGED <<try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn, other>>
OtherSucceeds == ~other /\ other' = TRUE
  /\ UNCHANGED <<run, try, approved, signed, started, live, called, at, s, w, own, stands, cancel, cancelIn>>
\* A crash and replay: the run's state is rebuilt from its lines. Without a key, the start line is not
\* recognised as this event's, so the run looks pending again.
Replay == run \in {"running", "done", "failed"} /\ ~KEYED /\ run' = "pending" /\ live' = (IF run = "running" THEN live - 1 ELSE live)
  /\ UNCHANGED <<try, approved, signed, started, called, at, s, w, own, stands, cancel, cancelIn, other>>
End == run \in {"done", "failed", "settled", "cancelled"} /\ UNCHANGED vars
Next == Hold \/ Approve \/ Start \/ CallS \/ CallW \/ Unknown \/ Reconcile \/ Cancel \/ Stop \/ Retry \/ AgentRetry
  \/ Settle \/ OtherSucceeds \/ Replay \/ End

\* What the node that started the run shows.
Shows == ~(ANYSUCCESS /\ other) /\ (run = "failed" \/ (~EARLY /\ try > 1 /\ run \in Open))

\* Rule 1: each step happens at most once for one admitted event, however many tries it takes.
AtMostOnce == s <= 1 /\ w <= 1
\* Rule 2: no try of an irreversible effect runs before a person signs for that try.
PersonFirst == run = "running" => signed = try
\* Rule 3: done means all of it happened; failed means it did not, and says what stands.
Truthful == (run = "done" => s = 1 /\ w = 1) /\ (run = "failed" => w = 0 /\ (s = 1 => stands))
\* Rule 4: a try that failed was really made.
Tried == run = "failed" => called = try
\* Rule 5: one try is under way at a time.
OneTry == live <= 1
\* Rule 6: a run stops only for a cancel of the try it is in.
OwnCancel == run = "cancelled" => cancelIn = try
\* Rule 7: a failure shows until a later try of this run succeeds or a person closes or cancels it, and not after.
Shown == ((run = "failed" \/ (try > 1 /\ run \in Open)) => Shows) /\ (run \in {"done", "settled", "cancelled"} => ~Shows)
====
