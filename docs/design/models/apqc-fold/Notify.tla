----------------------------- MODULE Notify -----------------------------
\* One notification through the founder's one delivery channel (PR #557 section 9, folded: a notification
\* node on the timeline, the channel is a connection node).
\* LogFirst = TRUE: the notifier appends `sending` (with the notification's key) before it calls the channel,
\*   and after a crash with `sending` and no `sent` it marks the notification `unknown` and never resends.
\* LogFirst = FALSE: send, then log `sent`. A crash between them resends. That is the bug path.
EXTENDS Naturals
CONSTANTS LogFirst
VARIABLES st, delivered, inflight, channel
vars == <<st, delivered, inflight, channel>>

Init == st = "owed" /\ delivered = 0 /\ inflight = FALSE /\ channel = "connected"

Begin == /\ st = "owed" /\ ~inflight /\ inflight' = TRUE
         /\ st' = (IF LogFirst THEN "sending" ELSE st) /\ UNCHANGED <<delivered, channel>>
Deliver == /\ inflight /\ channel = "connected"
           /\ delivered' = delivered + 1 /\ st' = "sent" /\ inflight' = FALSE /\ UNCHANGED channel
\* The channel refuses: the connection goes failing and the app shows the channel as broken.
Fail == /\ inflight /\ channel = "connected" /\ channel' = "failing" /\ st' = "failed" /\ inflight' = FALSE
        /\ UNCHANGED delivered
\* The adapter delivered, then the process died before `sent` was logged.
DeliverCrash == /\ inflight /\ channel = "connected"
                /\ delivered' = delivered + 1 /\ inflight' = FALSE
                /\ st' = (IF LogFirst THEN "sending" ELSE "owed") /\ UNCHANGED channel
\* After a restart: a `sending` with no `sent` is unknown, never resent.
Recover == /\ LogFirst /\ st = "sending" /\ ~inflight /\ st' = "unknown" /\ UNCHANGED <<delivered, inflight, channel>>
Done == st \in {"sent", "failed", "unknown"} /\ ~inflight /\ UNCHANGED vars

Next == Begin \/ Deliver \/ Fail \/ DeliverCrash \/ Recover \/ Done

\* The same prompt never reaches the person twice.
AtMostOnce == delivered <= 1
Bound == delivered <= 2
\* A failed send is never silent: the channel shows as failing.
NotSilent == st = "failed" => channel = "failing"
=============================================================================
