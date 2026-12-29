---- MODULE Sync ----
\* `naive workers sandbox sync` (packages/naive/src/engine/agents/openshell-bridge.ts) for one worker, step by step, with
\* two syncs started at once and a sync that can be killed between any two steps. models/hosted-worker/Worker.tla takes a
\* create and its log line as one step; this model is why it may.
\*
\* Fixes names the three repairs:
\*   "lock"    one sync runs at a time, and a dead sync's lock is taken over
\*   "early"   the bridge chooses the sandbox's name and logs it before it asks the host to make it
\*   "settle"  a sync that finds a create cut short waits until what it asked for has arrived
\* `openshell sandbox create` is a process of its own, so what a killed sync asked for can still be made after it is dead.
\* The code waits three seconds for that; the model takes it that nothing arrives later.
EXTENDS Naturals, FiniteSets

CONSTANTS Syncs, MaxIds, Fixes

Ids == 1..MaxIds
None == 0

VARIABLES
  status,   \* the worker: active or ended
  lock,     \* the sync that holds the lock, or "free"
  pc,       \* where each sync is: idle, reads, named, asked, dead
  id,       \* the sandbox each sync just named
  todo,     \* what each sync read as pending: create, delete or none
  shell,    \* at the host: id -> none, asked, running or deleted
  logged,   \* ids the log names and has not said are deleted
  seen,     \* the names each sync read in the log when it began, less what it deleted
  done,     \* the pending actions the log says were applied
  deaths,   \* how many syncs were killed
  nextId

vars == <<status, lock, pc, id, todo, shell, logged, seen, done, deaths, nextId>>

Init == /\ status = "active" /\ lock = "free" /\ pc = [p \in Syncs |-> "idle"] /\ id = [p \in Syncs |-> None]
        /\ todo = [p \in Syncs |-> "none"] /\ shell = [i \in Ids |-> "none"] /\ logged = {} /\ seen = [p \in Syncs |-> {}] /\ done = {}
        /\ deaths = 0 /\ nextId = 1

End == /\ status = "active" /\ status' = "ended"
       /\ UNCHANGED <<lock, pc, id, todo, shell, logged, seen, done, deaths, nextId>>

Pending == IF status = "ended" THEN (IF "delete" \in done THEN "none" ELSE "delete")
           ELSE (IF "create" \in done THEN "none" ELSE "create")

\* A sync starts by reading the log.
Read(p) == /\ pc[p] = "idle" /\ Pending # "none"
           /\ (IF "lock" \notin Fixes \/ lock = "free" THEN TRUE ELSE pc[lock] = "dead")
           /\ lock' = (IF "lock" \in Fixes THEN p ELSE lock)
           /\ todo' = [todo EXCEPT ![p] = Pending] /\ pc' = [pc EXCEPT ![p] = "reads"]
           /\ seen' = [seen EXCEPT ![p] = logged]
           /\ UNCHANGED <<status, id, shell, logged, done, deaths, nextId>>

\* Whatever the log names is deleted first, one at a time, each logged. The delete and its line are one step here, because a
\* delete asked for again is answered as done. Deleting what the host has not made yet changes nothing.
Clear(p) == /\ pc[p] = "reads" /\ seen[p] # {}
            /\ (IF "settle" \in Fixes THEN \A i \in seen[p] : shell[i] # "asked" ELSE TRUE)
            /\ \E i \in seen[p] : /\ shell' = [shell EXCEPT ![i] = (IF @ = "running" THEN "deleted" ELSE @)]
                               /\ logged' = logged \ {i} /\ seen' = [seen EXCEPT ![p] = @ \ {i}]
            /\ UNCHANGED <<status, lock, pc, id, todo, done, deaths, nextId>>

Leave(p) == /\ pc' = [pc EXCEPT ![p] = "idle"] /\ lock' = (IF lock = p THEN "free" ELSE lock)

Deleted(p) == /\ pc[p] = "reads" /\ todo[p] = "delete" /\ seen[p] = {} /\ done' = done \cup {"delete"} /\ Leave(p)
              /\ UNCHANGED <<status, id, todo, shell, logged, seen, deaths, nextId>>

Name(p) == /\ pc[p] = "reads" /\ todo[p] = "create" /\ seen[p] = {} /\ nextId <= MaxIds
           /\ id' = [id EXCEPT ![p] = nextId] /\ nextId' = nextId + 1
           /\ logged' = (IF "early" \in Fixes THEN logged \cup {nextId} ELSE logged)
           /\ pc' = [pc EXCEPT ![p] = "named"]
           /\ UNCHANGED <<status, lock, todo, shell, seen, done, deaths>>

Ask(p) == /\ pc[p] = "named" /\ shell' = [shell EXCEPT ![id[p]] = "asked"] /\ pc' = [pc EXCEPT ![p] = "asked"]
          /\ UNCHANGED <<status, lock, id, todo, logged, seen, done, deaths, nextId>>

\* The host makes it, whether or not the sync that asked is still alive.
Arrive(i) == /\ shell[i] = "asked" /\ shell' = [shell EXCEPT ![i] = "running"]
             /\ UNCHANGED <<status, lock, pc, id, todo, logged, seen, done, deaths, nextId>>

Applied(p) == /\ pc[p] = "asked" /\ shell[id[p]] = "running"
              /\ logged' = logged \cup {id[p]} /\ done' = done \cup {"create"} /\ Leave(p)
              /\ UNCHANGED <<status, id, todo, shell, seen, deaths, nextId>>

\* SIGKILL, at any point.
Die(p) == /\ deaths < 2 /\ pc[p] \in {"reads", "named", "asked"} /\ pc' = [pc EXCEPT ![p] = "dead"] /\ deaths' = deaths + 1
          /\ UNCHANGED <<status, lock, id, todo, shell, logged, seen, done, nextId>>
\* A person runs the command again.
Again(p) == /\ pc[p] = "dead" /\ lock # p /\ pc' = [pc EXCEPT ![p] = "idle"]
            /\ UNCHANGED <<status, lock, id, todo, shell, logged, seen, done, deaths, nextId>>

Next == End \/ (\E i \in Ids : Arrive(i)) \/ \E p \in Syncs : Read(p) \/ Clear(p) \/ Deleted(p) \/ Name(p) \/ Ask(p) \/ Applied(p) \/ Die(p) \/ Again(p)

Spec == Init /\ [][Next]_vars

\* Rules
Quiet == \A p \in Syncs : pc[p] \in {"idle", "dead"}
\* Once no sync is working, every sandbox at the host is one the log names.
EveryLiveSandboxIsLogged == Quiet => \A i \in Ids : shell[i] = "running" => i \in logged
AtMostOneRunning == Cardinality({i \in Ids : shell[i] = "running"}) <= 1
EndedLeavesNoSandbox == (Quiet /\ "delete" \in done) => \A i \in Ids : shell[i] # "running"
====
