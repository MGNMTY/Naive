---- MODULE ObligationRequest ----
\* E5 and E7 of B16 5.2: activities 1.1.1.5 (regulation) and 1.1.1.10 (intellectual property).
\* The worker drafts the cell, may raise a request for the owner's record type (obligation, ip-asset),
\* and a judge answers whether the cell names an unmet obligation or a possible infringement.
\* The exit check refuses met while the judge says yes and no request from this activity exists.
EXTENDS Naturals

CONSTANTS RequestGate, MaxTries

VARIABLES cell, named, request, act, tries

vars == <<cell, named, request, act, tries>>

Init ==
  /\ cell = FALSE
  /\ named = FALSE
  /\ request = FALSE
  /\ act = "open"
  /\ tries = 0

\* The worker drafts the cell, and may or may not raise a request: it can forget.
Draft ==
  /\ act = "open" /\ ~cell /\ tries < MaxTries
  /\ cell' = TRUE
  /\ \E r \in BOOLEAN : request' = (request \/ r)
  /\ tries' = tries + 1
  /\ UNCHANGED <<named, act>>

\* The judge answers one closed question about the cell; code holds the answer.
Judge ==
  /\ act = "open" /\ cell
  /\ \E y \in BOOLEAN : named' = y
  /\ act' = "judged"
  /\ UNCHANGED <<cell, request, tries>>

Check ==
  /\ act = "judged"
  /\ act' = IF RequestGate /\ named /\ ~request THEN "unmet" ELSE "met"
  /\ UNCHANGED <<cell, named, request, tries>>

Return ==
  /\ act = "unmet" /\ tries < MaxTries
  /\ act' = "open" /\ cell' = FALSE
  /\ UNCHANGED <<named, request, tries>>

\* Tries used up: a person decides (end or retry), as T4.
PersonWait ==
  /\ act = "unmet" /\ tries = MaxTries
  /\ act' = "person"
  /\ UNCHANGED <<cell, named, request, tries>>

Stop == act \in {"met", "person"} /\ UNCHANGED vars

Next == Draft \/ Judge \/ Check \/ Return \/ PersonWait \/ Stop

Spec == Init /\ [][Next]_vars

\* Rules
\* A named obligation or infringement is never silent: met implies a request reached the owner's type.
NamedNeverSilent == (act = "met" /\ named) => request
\* A failure always has a way out: unmet goes back to its task or waits on a person.
UnmetHasWayOut == act = "unmet" => (ENABLED Return \/ ENABLED PersonWait)
====
