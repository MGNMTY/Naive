---------------------------- MODULE Need ----------------------------
\* Lifecycle of a need (section 22). Two needs for the same record type
\* run at once. Each searches for an existing writer, level by level, and
\* proposes a new element only when the search is exhausted. A person
\* decides every amendment. Fresh = the proposal rechecks for a writer
\* at decision time (the fix); Stale = it does not (the bug).
\* Research holds the needs from source 5 (function research). When nothing
\* is blocked on one, it joins a ranked queue instead of being dropped, and
\* a person takes it from the queue. DropResearch = the bug that drops it.
EXTENDS Naturals, FiniteSets
CONSTANTS Needs, Levels, Fresh, Research, DropResearch

VARIABLES st, searched, writers, added
vars == <<st, searched, writers, added>>

States == {"noticed","classified","readers","dropped","owner","search",
           "resolved","proposed","accepted","rejected","queued","left"}

Init == /\ st = [n \in Needs |-> "noticed"]
        /\ searched = [n \in Needs |-> 0]
        /\ writers = 0          \* elements that write the record type
        /\ added = 0            \* new elements created by amendments

Classify(n) == st[n] = "noticed" /\ st' = [st EXCEPT ![n] = "classified"]
               /\ UNCHANGED <<searched, writers, added>>
\* nothing blocked: a need from sources 1 to 4 is dropped; a research
\* candidate is queued, ranked, unless the DropResearch bug is on
FindReaders(n) == st[n] = "classified"
               /\ \E s \in {"readers",
                     IF n \in Research /\ ~DropResearch THEN "queued" ELSE "dropped"} :
                    st' = [st EXCEPT ![n] = s]
               /\ UNCHANGED <<searched, writers, added>>
\* a person takes the top of the queue and it goes on to the owner step
TakeFromQueue(n) == st[n] = "queued" /\ st' = [st EXCEPT ![n] = "owner"]
               /\ UNCHANGED <<searched, writers, added>>
\* or it stays in the queue; the run may end with it there
LeaveQueued(n) == st[n] = "queued" /\ st' = [st EXCEPT ![n] = "left"]
               /\ UNCHANGED <<searched, writers, added>>
GuessOwner(n) == st[n] = "readers" /\ st' = [st EXCEPT ![n] = "owner"]
               /\ UNCHANGED <<searched, writers, added>>
StartSearch(n) == st[n] = "owner" /\ st' = [st EXCEPT ![n] = "search"]
               /\ UNCHANGED <<searched, writers, added>>
\* a writer already exists: the need is resolved by declaring the write
FoundWriter(n) == st[n] = "search" /\ writers > 0
               /\ st' = [st EXCEPT ![n] = "resolved"]
               /\ UNCHANGED <<searched, writers, added>>
Descend(n) == st[n] = "search" /\ writers = 0 /\ searched[n] < Levels
               /\ searched' = [searched EXCEPT ![n] = @ + 1]
               /\ UNCHANGED <<st, writers, added>>
Propose(n) == st[n] = "search" /\ writers = 0 /\ searched[n] = Levels
               /\ st' = [st EXCEPT ![n] = "proposed"]
               /\ UNCHANGED <<searched, writers, added>>
\* person decides; with Fresh, a writer that appeared meanwhile resolves it
Accept(n) == st[n] = "proposed"
               /\ IF Fresh /\ writers > 0
                    THEN /\ st' = [st EXCEPT ![n] = "resolved"]
                         /\ UNCHANGED <<searched, writers, added>>
                    ELSE /\ st' = [st EXCEPT ![n] = "accepted"]
                         /\ writers' = writers + 1 /\ added' = added + 1
                         /\ UNCHANGED searched
Reject(n) == st[n] = "proposed" /\ st' = [st EXCEPT ![n] = "rejected"]
               /\ UNCHANGED <<searched, writers, added>>

Terminal == {"dropped","resolved","accepted","rejected","left"}
Done == \A n \in Needs : st[n] \in Terminal /\ UNCHANGED vars

Next == \/ \E n \in Needs : Classify(n) \/ FindReaders(n) \/ GuessOwner(n)
          \/ StartSearch(n) \/ FoundWriter(n) \/ Descend(n) \/ Propose(n)
          \/ Accept(n) \/ Reject(n) \/ TakeFromQueue(n) \/ LeaveQueued(n)
        \/ Done

TypeOK == st \in [Needs -> States] /\ searched \in [Needs -> 0..Levels]
\* no element is proposed before every level was searched
NoEarlyProposal == \A n \in Needs : st[n] \in {"proposed","accepted","rejected"} => searched[n] = Levels
\* one record type never gets two new writing elements
NoDuplicateElement == added <= 1
\* a research candidate is never dropped
ResearchNeverDropped == \A n \in Research : st[n] # "dropped"
=============================================================================
