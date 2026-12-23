---- MODULE Delivery ----
\* The lifecycle of the `delivery` node kind, written from its registered table
\* (packages/naive/src/engine/kinds/blocks.ts, generated from packages/naive/src/records/delivery.schema.json), with the
\* two things the table cannot say: which words were approved, and how often the channel was called.
\* Its table extends no shared lifecycle, so it has its own module. The rules on who acts are the ones the shared
\* lifecycle models in record-types/ check (Acts.tla there), written out here.
\* Narrowed FALSE is the code today: `by: anyone` lets an agent draft a delivery itself.
\* Recheck FALSE sends without comparing the words with what was approved.
\* LogFirst FALSE calls the channel before the intent to send is logged.
EXTENDS Naturals
CONSTANT Narrowed, Recheck, LogFirst
VARIABLES status, by, held, words, okd, sent, calls, sure
vars == <<status, by, held, words, okd, sent, calls, sure>>
Actors == {"person", "agent", "system"}
Drafters == IF Narrowed THEN {"system", "person"} ELSE Actors
Init == status = "absent" /\ by = "none" /\ held = 0 /\ words = 1 /\ okd = 0 /\ sent = 0 /\ calls = 0 /\ sure = TRUE
To(s, a) == status' = s /\ by' = a
Draft == \E a \in Drafters : status = "absent" /\ To("drafted", a) /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
\* A person reads the exact words and approves them.
Approve == status \in {"drafted", "stale"} /\ To("approved", "person") /\ okd' = words /\ UNCHANGED <<held, words, sent, calls, sure>>
\* An agent tries to approve: held, and nothing moves.
Hold == status \in {"drafted", "stale"} /\ held < 2 /\ held' = held + 1 /\ UNCHANGED <<status, by, words, okd, sent, calls, sure>>
\* The words, the recipient or the channel change before it is sent.
Edit == status \in {"drafted", "approved", "stale"} /\ words < 3 /\ words' = words + 1 /\ UNCHANGED <<status, by, held, okd, sent, calls, sure>>
\* Code notices that an approved delivery is no longer what was approved.
Change == status = "approved" /\ words # okd /\ To("stale", "system") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
\* The runner logs that it is about to send.
Send == status = "approved" /\ (Recheck => words = okd) /\ (LogFirst \/ calls > 0) /\ To("sending", "system") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
\* The runner calls the channel. A run that restarted is not sure whether it already did, so by design it does not call again.
Call == /\ IF LogFirst THEN status = "sending" /\ calls = 0 /\ sure ELSE status = "approved" /\ sure /\ calls < 2 /\ (Recheck => words = okd)
        /\ calls' = calls + 1 /\ sent' = words /\ sure' = FALSE /\ UNCHANGED <<status, by, held, words, okd>>
\* The run stops and starts again. With the intent logged it knows it may have called; without, it starts afresh.
Restart == /\ IF LogFirst THEN status = "sending" /\ sure ELSE status = "approved" /\ ~sure
           /\ sure' = (~LogFirst) /\ UNCHANGED <<status, by, held, words, okd, sent, calls>>
Take == status = "sending" /\ calls > 0 /\ To("sent", "system") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
Arrive == status = "sent" /\ To("delivered", "system") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
Fail == status \in {"sending", "sent"} /\ To("failed", "system") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
Withdraw == status \in {"drafted", "approved", "stale"} /\ To("withdrawn", "person") /\ UNCHANGED <<held, words, okd, sent, calls, sure>>
Absorbing == {"delivered", "failed", "withdrawn"}
Done == status \in Absorbing /\ UNCHANGED vars
Next == Draft \/ Approve \/ Hold \/ Edit \/ Change \/ Send \/ Call \/ Restart \/ Take \/ Arrive \/ Fail \/ Withdraw \/ Done
Spec == Init /\ [][Next]_vars
States == {"absent", "drafted", "approved", "stale", "sending", "sent"} \cup Absorbing
TypeOK == status \in States /\ by \in Actors \cup {"none"} /\ held \in 0..2 /\ words \in 1..3 /\ okd \in 0..3 /\ sent \in 0..3 /\ calls \in 0..2 /\ sure \in BOOLEAN
\* A state only a person's event reaches was reached by a person.
PersonOnly == status \in {"approved", "withdrawn"} => by = "person"
\* A state only code reaches was reached by code.
SystemOnly == status \in {"stale", "sending", "sent", "delivered", "failed"} => by = "system"
\* A model never moves a record: what a model drafts reaches the record through code or a person.
AgentNeverMoves == by # "agent"
\* What the channel was given is what a person approved.
SentAsApproved == sent # 0 => sent = okd
\* One delivery reaches the channel once.
SentOnce == calls <= 1
\* Nothing leaves an end state.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_vars
====
