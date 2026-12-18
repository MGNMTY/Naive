---- MODULE CheckRun ----
\* One long-running check run of Daedalus's ports, as a caller sees it through any of the three
\* bindings. A caller asks for a run, is given a durable handle, polls it, and reads a verdict.
\* Meanwhile main moves on. The rules say the verdict belongs to the commit the run pinned, the
\* handle survives a restart, one key makes one run, and only a person's act writes files.
EXTENDS Naturals

CONSTANTS MaxCommit,   \* how far the repository head may move while a run is in flight
          Ttl,         \* polls a handle lives for
          PinCommit,   \* the run pins the commit it was asked at and reports its verdict against it
          Durable,     \* the handle is written down before the answer is sent
          Dedup,       \* one run per key: a second ask for the same work returns the first run
          PersonOnly   \* only a person's act may lower a shrink-only list

VARIABLES head,      \* the repository head commit
          run,       \* "absent" | "queued" | "running" | "passed" | "failed" | "cannot" | "cancelled"
          at,        \* the commit the run reads; 0 while there is no run
          verdictAt, \* the commit the verdict is reported against; 0 while there is no verdict
          handle,    \* "none" | "held" | "lost"
          age,       \* polls since the handle was given
          runs,      \* how many runs exist for the one key
          writer     \* "nobody" | "person" | "agent": who lowered a list

vars == <<head, run, at, verdictAt, handle, age, runs, writer>>

Terminal == {"passed", "failed", "cannot", "cancelled"}
Verdicts == {"passed", "failed", "cannot"}

Init == /\ head = 0 /\ run = "absent" /\ at = 0 /\ verdictAt = 0
        /\ handle = "none" /\ age = 0 /\ runs = 0 /\ writer = "nobody"

\* A caller asks for a check run. With Dedup on, an ask while one is in flight returns that run and
\* makes nothing. With it off, a second ask starts a second run on the same work.
Ask == /\ run \in {"absent", "queued", "running"}
       /\ (Dedup => run = "absent")
       /\ run' = IF run = "absent" THEN "queued" ELSE run
       /\ at' = IF run = "absent" THEN head ELSE at
       /\ runs' = IF run = "absent" THEN 1 ELSE runs + 1
       /\ handle' = "held" /\ age' = 0
       /\ UNCHANGED <<head, verdictAt, writer>>

\* The kit picks the run up.
Start == /\ run = "queued" /\ run' = "running"
         /\ UNCHANGED <<head, at, verdictAt, handle, age, runs, writer>>

\* The work lands. With PinCommit on the verdict is reported against the commit the run pinned;
\* with it off the binding reports it against whatever the head is when the answer is written.
Finish(v) == /\ run = "running" /\ handle = "held"
             /\ run' = v
             /\ verdictAt' = IF PinCommit THEN at ELSE head
             /\ UNCHANGED <<head, at, handle, age, runs, writer>>

\* A pull request merges while the run is in flight.
Merge == /\ head < MaxCommit /\ head' = head + 1
         /\ UNCHANGED <<run, at, verdictAt, handle, age, runs, writer>>

\* The caller polls the handle.
Poll == /\ handle = "held" /\ age < Ttl /\ age' = age + 1
        /\ UNCHANGED <<head, run, at, verdictAt, handle, runs, writer>>

\* The server restarts, or the caller reconnects on a new connection. A handle kept only in memory
\* is gone and the caller can never reach the verdict it was promised.
Restart == /\ handle = "held" /\ ~Durable
           /\ handle' = "lost"
           /\ UNCHANGED <<head, run, at, verdictAt, age, runs, writer>>

\* The caller cancels. Cancellation is cooperative and leaves no verdict.
Cancel == /\ run \in {"queued", "running"}
          /\ run' = "cancelled" /\ verdictAt' = 0
          /\ UNCHANGED <<head, at, handle, age, runs, writer>>

\* A fix lowers a shrink-only list after a verdict. It writes files in the repository.
Fix(who) == /\ run \in {"passed", "failed"} /\ writer = "nobody"
            /\ (PersonOnly => who = "person")
            /\ writer' = who
            /\ UNCHANGED <<head, run, at, verdictAt, handle, age, runs>>

\* End states: nothing is due and the model stops without a deadlock.
Done == /\ run \in Terminal /\ head = MaxCommit
        /\ UNCHANGED vars

Next == \/ Ask \/ Start \/ Merge \/ Poll \/ Restart \/ Cancel \/ Done
        \/ \E v \in Verdicts : Finish(v)
        \/ \E w \in {"person", "agent"} : Fix(w)

\* ---- rules ----
TypeOK == /\ run \in ({"absent"} \cup Terminal \cup {"queued", "running"})
          /\ handle \in {"none", "held", "lost"}
          /\ writer \in {"nobody", "person", "agent"}
          /\ at <= MaxCommit /\ verdictAt <= MaxCommit /\ runs <= 2

\* A verdict always belongs to the commit the run read, never to a head that moved under it.
VerdictPinned == run \in Verdicts => verdictAt = at

\* A handle a caller was given still reaches its run after a restart.
HandleDurable == run \notin {"absent"} => handle # "lost"

\* One run key makes one run: the same work is never done twice at once.
OneRunPerKey == runs <= 1

\* No agent's act ever lowers a shrink-only list. Only a person decides.
OnlyPersonWrites == writer # "agent"

\* A cancelled run reports no verdict.
CancelKeepsNoVerdict == run = "cancelled" => verdictAt = 0
====
