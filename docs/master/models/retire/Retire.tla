---- MODULE Retire ----
\* R3: one retire act, with states, for everything that ends (B15 8.7).
\* X is anything that ends: an element, a record type, a need, a decision, a request,
\* a working copy, a program version. A reference is a live run, a stored record, an open
\* request or a Ref that points at X.
EXTENDS Naturals
CONSTANTS Refs, GuardOn, FreezeOn
VARIABLES st, ref
vars == <<st, ref>>

\* none: not made yet; onX: points at X and is live; ended: finished on its own;
\* moved: a person's migration act pointed it at X's successor.
Init == /\ st = "live"
        /\ ref = [r \in Refs |-> "none"]

\* A new reference to X. Once a retire is asked, the door refuses new ones.
AddRef(r) == /\ ref[r] = "none"
             /\ (FreezeOn => st = "live")
             /\ ref' = [ref EXCEPT ![r] = "onX"]
             /\ UNCHANGED st

\* A reference ends on its own: the run ends, the request closes.
EndRef(r) == /\ ref[r] = "onX"
             /\ ref' = [ref EXCEPT ![r] = "ended"]
             /\ UNCHANGED st

\* A person asks to retire X (a signed act through the door).
AskRetire == /\ st = "live"
             /\ st' = "retiring"
             /\ UNCHANGED ref

\* The person takes the ask back.
Cancel == /\ st = "retiring"
          /\ st' = "live"
          /\ UNCHANGED ref

\* A person's migration act moves one live reference to the successor.
Migrate(r) == /\ st = "retiring"
              /\ ref[r] = "onX"
              /\ ref' = [ref EXCEPT ![r] = "moved"]
              /\ UNCHANGED st

\* The retire lands. The guard refuses it while a live reference remains.
Retire == /\ st = "retiring"
          /\ (GuardOn => \A r \in Refs : ref[r] # "onX")
          /\ st' = "retired"
          /\ UNCHANGED ref

Done == /\ st = "retired"
        /\ UNCHANGED vars

Next == \/ \E r \in Refs : AddRef(r) \/ EndRef(r) \/ Migrate(r)
        \/ AskRetire \/ Cancel \/ Retire \/ Done
Spec == Init /\ [][Next]_vars

\* Nothing live points at a retired thing.
NoDangling == st = "retired" => \A r \in Refs : ref[r] # "onX"
====
