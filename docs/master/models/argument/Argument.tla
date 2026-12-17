---- MODULE Argument ----
\* The argument graph as the rationale layer of Decisions (design, 2026-12-17).
\* Two decisions (issues) and two arguments. An argument stands on its own node and is linked by role:
\* "objects" links an argument to a decision's option, "frame" links it to the decision itself (an objection
\* to the question or its option set), "replies" links an argument to another argument.
\* One argument node may be linked from both decisions (reuse). An argument cites one source; its pin is
\* the source version it was written against. Stale is derived (pin # cv), never stored.
\* Each flag turns one design rule on. design.cfg sets every rule; each bug config turns one off.
EXTENDS Integers, FiniteSets
CONSTANTS PinCheck,     \* row 1: decide reads only arguments migrated to the current schema version
          StaleCheck,   \* row 2: decide refuses while a linked argument is stale
          AutoRepin,    \* row 2: the cites pin follows the source on its own (FALSE: only a person re-pins)
          DepthBound,   \* row 3: an argument may raise a child question only below MaxDepth
          Escalate,     \* row 5: a wait on the person escalates at Limit, then retires
          KeepShared,   \* row 11: withdrawing a decision unlinks its arguments, never withdraws a shared one
          ReplyCheck,   \* the disputation rule: decide needs a reply to every standing objection
          FrameCheck    \* frame objections count too (Torian's card, 2026-12-17 08:45Z)

D == {"d1", "d2"}
A == {"a1", "a2"}
MaxVer == 1
MaxDepth == 1
Limit == 1

VARIABLES dec, arg, links, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy
vars == <<dec, arg, links, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>

Init ==
  /\ dec = [d \in D |-> "open"]
  /\ arg = [a \in A |-> "absent"]
  /\ links = {}
  /\ cv = 0 /\ pin = [a \in A |-> 0] /\ repinBy = [a \in A |-> "person"]
  /\ sv = 0 /\ ver = [a \in A |-> 0]
  /\ depth = 0
  /\ wait = [d \in D |-> 0] /\ esc = [d \in D |-> 0]
  /\ okCited = [d \in D |-> TRUE] /\ okSchema = [d \in D |-> TRUE] /\ answered = [d \in D |-> TRUE]

Live(d) == dec[d] = "open"
Linked(d) == {l[1] : l \in {x \in links : x[2] = d /\ x[3] = "objects"}}
Framed(d) == {l[1] : l \in {x \in links : x[2] = d /\ x[3] = "frame"}}
Objections(d) == Linked(d) \cup Framed(d)
Replies(o) == {l[1] : l \in {x \in links : x[2] = o /\ x[3] = "replies"}}
Stale(a) == pin[a] # cv
\* The arguments a decision reads: its objections and every reply to them.
Reads(d) == Objections(d) \cup UNION {Replies(o) : o \in Objections(d)}
UnansweredIn(S) == {o \in S : arg[o] = "standing" /\ ~\E r \in Replies(o) : arg[r] = "standing"}
Unanswered(d) == UnansweredIn(Objections(d))
\* What the guard checks: with FrameCheck off, the frame objections are left out (the bug of frame.cfg).
Checked(d) == IF FrameCheck THEN Unanswered(d) ELSE UnansweredIn(Linked(d))

\* An author, a person or an agent writes an argument. It is pinned to the source and schema as they stand.
Propose(a) == arg[a] = "absent" /\ \E d \in D : Live(d)
  /\ arg' = [arg EXCEPT ![a] = "standing"] /\ pin' = [pin EXCEPT ![a] = cv] /\ ver' = [ver EXCEPT ![a] = sv]
  /\ UNCHANGED <<dec, links, cv, sv, depth, wait, esc, okCited, okSchema, answered, repinBy>>
Object(a, d) == arg[a] = "standing" /\ Live(d) /\ <<a, d, "objects">> \notin links
  /\ links' = links \cup {<<a, d, "objects">>}
  /\ UNCHANGED <<dec, arg, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
\* An argument objects to the frame: the question itself or its option set (a false choice, a missing option).
ObjectFrame(a, d) == arg[a] = "standing" /\ Live(d) /\ <<a, d, "frame">> \notin links
  /\ links' = links \cup {<<a, d, "frame">>}
  /\ UNCHANGED <<dec, arg, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
Reply(r, o) == r # o /\ arg[r] = "standing" /\ arg[o] = "standing" /\ <<r, o, "replies">> \notin links
  /\ <<o, r, "replies">> \notin links
  /\ links' = links \cup {<<r, o, "replies">>}
  /\ UNCHANGED <<dec, arg, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
\* The author retracts an argument: its links go with it.
Retract(a) == arg[a] = "standing"
  /\ arg' = [arg EXCEPT ![a] = "withdrawn"] /\ links' = {l \in links : l[1] # a /\ l[2] # a}
  /\ UNCHANGED <<dec, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>

\* What an argument cites moves (a standard's new edition, a record's new version, a view edited).
CitedChanges == cv < MaxVer /\ cv' = cv + 1
  /\ UNCHANGED <<dec, arg, links, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
\* A person rereads the source and reaffirms the argument: the pin moves to the version read.
Reaffirm(a) == arg[a] = "standing" /\ Stale(a)
  /\ pin' = [pin EXCEPT ![a] = cv] /\ repinBy' = [repinBy EXCEPT ![a] = "person"]
  /\ UNCHANGED <<dec, arg, links, cv, sv, ver, depth, wait, esc, okCited, okSchema, answered>>
\* The bug of a `cites` edge with link "auto": the pin follows the source and nobody reread it.
AutoFollow(a) == AutoRepin /\ arg[a] = "standing" /\ Stale(a)
  /\ pin' = [pin EXCEPT ![a] = cv] /\ repinBy' = [repinBy EXCEPT ![a] = "auto"]
  /\ UNCHANGED <<dec, arg, links, cv, sv, ver, depth, wait, esc, okCited, okSchema, answered>>

\* The argument schema changes while issues are live; a migration moves each argument to it.
SchemaChanges == sv < MaxVer /\ sv' = sv + 1
  /\ UNCHANGED <<dec, arg, links, cv, pin, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
Migrate(a) == arg[a] = "standing" /\ ver[a] # sv /\ ver' = [ver EXCEPT ![a] = sv]
  /\ UNCHANGED <<dec, arg, links, cv, pin, sv, depth, wait, esc, okCited, okSchema, answered, repinBy>>

\* An argument raises a question of its own: a child decision, one level deeper.
RaiseQuestion == depth <= MaxDepth /\ (DepthBound => depth < MaxDepth) /\ \E a \in A : arg[a] = "standing"
  /\ depth' = depth + 1
  /\ UNCHANGED <<dec, arg, links, cv, pin, sv, ver, wait, esc, okCited, okSchema, answered, repinBy>>

\* A person writes the determination. The guards are the design's rules; the ghosts record what held.
Decide(d) == Live(d)
  /\ (StaleCheck => \A a \in Reads(d) : ~Stale(a))
  /\ (PinCheck => \A a \in Reads(d) : ver[a] = sv)
  /\ (ReplyCheck => Checked(d) = {})
  /\ dec' = [dec EXCEPT ![d] = "decided"]
  /\ okCited' = [okCited EXCEPT ![d] = \A a \in Reads(d) : ~Stale(a) /\ repinBy[a] = "person"]
  /\ okSchema' = [okSchema EXCEPT ![d] = \A a \in Reads(d) : ver[a] = sv]
  /\ answered' = [answered EXCEPT ![d] = Unanswered(d) = {}]
  /\ UNCHANGED <<arg, links, cv, pin, sv, ver, depth, wait, esc, repinBy>>

\* The person does not answer. Each tick is one wait period of the person wait (B15 8.5).
Tick(d) == Live(d) /\ wait[d] <= Limit /\ (Escalate => wait[d] < Limit)
  /\ wait' = [wait EXCEPT ![d] = wait[d] + 1]
  /\ UNCHANGED <<dec, arg, links, cv, pin, sv, ver, depth, esc, okCited, okSchema, answered, repinBy>>
EscalateWait(d) == Escalate /\ Live(d) /\ wait[d] = Limit /\ esc[d] = 0
  /\ esc' = [esc EXCEPT ![d] = 1] /\ wait' = [wait EXCEPT ![d] = 0]
  /\ UNCHANGED <<dec, arg, links, cv, pin, sv, ver, depth, okCited, okSchema, answered, repinBy>>
\* After the escalation also waits out, the decision retires as abandoned (B15 8.7).
RetireUnanswered(d) == Escalate /\ Live(d) /\ wait[d] = Limit /\ esc[d] = 1
  /\ dec' = [dec EXCEPT ![d] = "withdrawn"] /\ links' = {l \in links : l[2] # d}
  /\ UNCHANGED <<arg, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>

\* A person withdraws a decision, or merges it into the other as a duplicate.
Withdraw(d) == Live(d)
  /\ dec' = [dec EXCEPT ![d] = "withdrawn"]
  /\ links' = {l \in links : l[2] # d}
  /\ arg' = (IF KeepShared THEN arg ELSE [a \in A |-> IF a \in Linked(d) THEN "withdrawn" ELSE arg[a]])
  /\ UNCHANGED <<cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>
Merge(from, into) == from # into /\ Live(from) /\ Live(into)
  /\ dec' = [dec EXCEPT ![from] = "withdrawn"]
  /\ links' = {IF l[2] = from THEN <<l[1], into, l[3]>> ELSE l : l \in links}
  /\ UNCHANGED <<arg, cv, pin, sv, ver, depth, wait, esc, okCited, okSchema, answered, repinBy>>

Done == \A d \in D : ~Live(d) /\ UNCHANGED vars

Next ==
  \/ \E a \in A : Propose(a) \/ Retract(a) \/ Reaffirm(a) \/ AutoFollow(a) \/ Migrate(a)
  \/ \E a \in A, d \in D : Object(a, d) \/ ObjectFrame(a, d)
  \/ \E r, o \in A : Reply(r, o)
  \/ CitedChanges \/ SchemaChanges \/ RaiseQuestion
  \/ \E d \in D : Decide(d) \/ Tick(d) \/ EscalateWait(d) \/ RetireUnanswered(d) \/ Withdraw(d)
  \/ \E f, i \in D : Merge(f, i)
  \/ Done
Spec == Init /\ [][Next]_vars

\* Rules
\* Row 1: a decision is decided on arguments read under the schema version in force.
DecidedUnderCurrentSchema == \A d \in D : dec[d] = "decided" => okSchema[d]
\* Row 2: a decision is decided on arguments whose cited sources a person read as they stand.
DecidedOnCurrentRationale == \A d \in D : dec[d] = "decided" => okCited[d]
\* Row 3: questions raised from arguments stop at the depth limit.
DepthBounded == depth <= MaxDepth
\* Row 5: no wait on the person outlasts its limit before it escalates or retires.
WaitBounded == \A d \in D : wait[d] <= Limit
\* Row 11: a live decision never links an argument that someone else's withdrawal took away.
NoDeadLink == \A l \in links : arg[l[1]] = "standing" /\ (l[3] = "replies" => arg[l[2]] = "standing")
\* The disputation rule: every standing objection, to an option or to the frame, had a reply when the person decided.
ObjectionsAnswered == \A d \in D : dec[d] = "decided" => answered[d]
====
