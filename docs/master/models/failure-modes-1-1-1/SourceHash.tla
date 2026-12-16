---- MODULE SourceHash ----
\* E8 of B16 5.2: a claim cites a public page. Code fetches the page when it reads a citation and
\* keeps its hash; a later read that differs, or fails, marks the citation changed. The exit check
\* refuses a claim whose citation is unhashed or changed, so the draft task writes it again.
\* The page changes outside the box at any time, a bounded number of times.
EXTENDS Naturals

CONSTANTS Compare, MaxChanges

None == 99

VARIABLES page, hash, changed, seen, act, edits

vars == <<page, hash, changed, seen, act, edits>>

Init ==
  /\ page = 0
  /\ hash = None
  /\ changed = FALSE
  /\ seen = None
  /\ act = "drafted"
  /\ edits = 0

\* The outside page changes (or disappears).
PageChanges ==
  /\ edits < MaxChanges
  /\ page' = page + 1 /\ edits' = edits + 1
  /\ UNCHANGED <<hash, changed, seen, act>>

\* The sources task reads every citation: a new one is hashed, a hashed one is compared.
Read ==
  /\ act \in {"drafted", "met"}
  /\ seen' = page
  /\ IF hash = None THEN hash' = page /\ UNCHANGED changed
     ELSE IF Compare /\ hash # page THEN changed' = TRUE /\ UNCHANGED hash
     ELSE UNCHANGED <<hash, changed>>
  /\ act' = "read"
  /\ UNCHANGED <<page, edits>>

Check ==
  /\ act = "read"
  /\ act' = IF hash # None /\ ~changed THEN "met" ELSE "unmet"
  /\ UNCHANGED <<page, hash, changed, seen, edits>>

\* Unmet goes back to the draft task: the claim is written again with a fresh citation.
Redraft ==
  /\ act = "unmet"
  /\ act' = "drafted" /\ hash' = None /\ changed' = FALSE
  /\ UNCHANGED <<page, seen, edits>>

Next == PageChanges \/ Read \/ Check \/ Redraft

Spec == Init /\ [][Next]_vars

\* Rules
\* A met claim rests on what the last read saw: its citation's hash is the page as last read.
MetRestsOnLastRead == act = "met" => hash = seen
====
