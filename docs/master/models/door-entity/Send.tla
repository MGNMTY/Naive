---- MODULE Send ----
\* One timed Send on the Business entity. The handler delivers outside, then marks the message processed.
\* A crash between the two redelivers the Send (at-least-once, cluster MessageStorage).
\* Mode "plain": the handler just delivers again on redelivery.
\* Mode "keyed": before calling out it appends a send-attempt fact keyed by send id, and passes the send id
\*               to a provider that dedupes on an idempotency key, so the provider delivers once.
\* Mode "hold":  the provider has no idempotency key. A redelivered Send whose attempt fact has no result is
\*               held for a person, who checks the outside system and decides (here: marks it sent).
EXTENDS Naturals
CONSTANTS Mode, MaxCrash
VARIABLES attempt, outside, processed, held, crashes
vars == <<attempt, outside, processed, held, crashes>>

Init == attempt = "none" /\ outside = 0 /\ processed = FALSE /\ held = FALSE /\ crashes = 0

\* The provider: with a key it delivers only the first time it sees the send id.
Deliver == outside' = (IF Mode = "keyed" THEN 1 ELSE outside + 1)

CanCall == ~processed /\ ~held /\ (Mode # "hold" \/ attempt = "none")

\* The handler calls out and finishes.
Handle == CanCall /\ Deliver /\ attempt' = "done" /\ processed' = TRUE /\ UNCHANGED <<held, crashes>>

\* The handler calls out and the runner crashes before the result and "processed" are stored.
CallThenCrash == CanCall /\ crashes < MaxCrash /\ Deliver
  /\ attempt' = (IF Mode = "plain" THEN "none" ELSE "started")
  /\ crashes' = crashes + 1 /\ UNCHANGED <<processed, held>>

\* Redelivered with an attempt fact and no result, and no key at the provider: hold for a person.
Hold == Mode = "hold" /\ ~processed /\ ~held /\ attempt = "started" /\ held' = TRUE
  /\ UNCHANGED <<attempt, outside, processed, crashes>>

\* The person checks the outside system and records the send.
PersonSettles == held /\ held' = FALSE /\ processed' = TRUE /\ attempt' = "done"
  /\ UNCHANGED <<outside, crashes>>

Next == Handle \/ CallThenCrash \/ Hold \/ PersonSettles
Spec == Init /\ [][Next]_vars

\* An outside message is never sent twice.
OnceOutside == outside <= 1
====
