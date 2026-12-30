---- MODULE RoadmapPlan ----
\* The roadmap while the plan changes under it (D12). Items are added, removed and rescoped midway; builds open, merge
\* and regress; an item may wait on a named person; one standing item (maintenance) never ends. Each item's state is
\* derived on every read (Roadmap.tla proved why), so this model checks the plan's own edits and the gates on them.
\* An item may also be finished by a person accepting an output that is not code (an audit's verdicts), named in the
\* item and answered by the person's message id; the acceptance counts as something to show, and an unanswered one is not.
\* A build in Uses has a recorded use: somebody doing, step by step, what it is for (EE-589). It is recorded before the build
\* and fails then, so the build merges while it fails, and reads "used" only once every step went as it should.
\* Bugs names the guards a sloppy design leaves out; the design config sets Bugs = {} and every rule holds.
EXTENDS Naturals, FiniteSets

CONSTANTS Items, Builds, Tested, Uses, Standing, Bugs, MaxChanges

VARIABLES plan, follows, builds, work, gate, accept, order, cited, changes
vars == <<plan, follows, builds, work, gate, accept, order, cited, changes>>

Bug(b) == b \in Bugs
Edges == {<<x, j>> \in Items \X Items : x \in follows[j] /\ j \in plan}

RECURSIVE Close(_, _)
Close(r, n) == IF n = 0 THEN r
               ELSE LET step == r \cup {<<a, c>> \in Items \X Items : \E b \in Items : <<a, b>> \in r /\ <<b, c>> \in r}
                    IN IF step = r THEN r ELSE Close(step, n - 1)
TC(r) == Close(r, Cardinality(Items))

\* Who lists a build: at most one item.
ListedBy(w) == {i \in plan : w \in builds[i]}

\* On main: merged, whether or not its recorded use goes as it should.
OnMain(w) == work[w] \in {"merged", "used"}

\* The derived state. An item with nothing to show is not done, whatever it follows (a milestone is marked as one in
\* its file, and is done when everything before it is; it is not modelled here). Done is bounded by depth so a cycle (a bug config) cannot loop.
RECURSIVE DoneD(_, _)
DoneD(i, n) == /\ n > 0
               /\ i \in plan
               /\ i # Standing
               /\ (Bug("GateIgnored") \/ gate[i] # "waiting")
               /\ (Bug("VacuousDone") \/ builds[i] # {} \/ accept[i] # "none")
               /\ (Bug("PlanCounts") \/ builds[i] = {} \/ builds[i] \cap Tested # {} \/ accept[i] # "none")
               /\ (Bug("AcceptUnanswered") \/ accept[i] # "asked")
               /\ \A w \in builds[i] : OnMain(w)
               /\ (Bug("UseIgnored") \/ \A w \in builds[i] \cap Uses : work[w] = "used")
               /\ \A f \in follows[i] : DoneD(f, n - 1)
Done(i) == DoneD(i, Cardinality(Items) + 1)

Init == /\ plan = {Standing}
        /\ follows = [i \in Items |-> {}]
        /\ builds = [i \in Items |-> {}]
        /\ work = [w \in Builds |-> "none"]
        /\ gate = [i \in Items |-> "none"]
        /\ accept = [i \in Items |-> "none"]
        /\ order = {}
        /\ cited = TRUE
        /\ changes = 0

\* A change to the plan's intent carries agreed_by (a person's message or an EE id) unless the citation check is off.
Change(c) == /\ (c \/ Bug("Uncited"))
             /\ changes < MaxChanges
             /\ changes' = changes + 1
             /\ cited' = (cited /\ c)

\* Add an item after some items already in the plan. The guard refuses an edge to the standing item and a cycle.
Add(i, F, c) == /\ i \notin plan
                /\ F \subseteq plan
                /\ (Bug("FollowStanding") \/ Standing \notin F)
                /\ Change(c)
                /\ plan' = plan \cup {i}
                /\ follows' = [follows EXCEPT ![i] = F]
                /\ builds' = [builds EXCEPT ![i] = {}]
                /\ gate' = [gate EXCEPT ![i] = "none"]
                /\ accept' = [accept EXCEPT ![i] = "none"]
                /\ order' = TC(order \cup {<<f, i>> : f \in F})
                /\ UNCHANGED work

\* Make an item come after another that is already in the plan.
AddFollow(j, x, c) == /\ j \in plan /\ x \in plan /\ j # Standing /\ x # j
                      /\ x \notin follows[j]
                      /\ (Bug("FollowStanding") \/ x # Standing)
                      /\ (Bug("CycleAllowed") \/ <<j, x>> \notin TC(Edges))
                      /\ Change(c)
                      /\ follows' = [follows EXCEPT ![j] = @ \cup {x}]
                      /\ order' = TC(order \cup {<<x, j>>})
                      /\ UNCHANGED <<plan, builds, work, gate, accept>>

\* Builds an item stops listing. A started build (open or merged, so a build record exists) is never dropped: the design
\* hands it to the standing item, which owns leftover work. The bug drops it, and the roadmap loses sight of it.
Kept(D) == IF Bug("DropBuilds") THEN {} ELSE {w \in D : work[w] # "none"}

\* Drop an item. The design rewires its followers onto what it came after, and hands its started builds to the standing item.
Remove(r, c) == /\ r \in plan /\ r # Standing
                /\ Change(c)
                /\ plan' = plan \ {r}
                /\ follows' = [j \in Items |->
                                 IF j = r THEN {}
                                 ELSE IF r \in follows[j]
                                      THEN (follows[j] \ {r}) \cup (IF Bug("NoRewire") THEN {} ELSE follows[r])
                                      ELSE follows[j]]
                /\ builds' = [builds EXCEPT ![r] = {}, ![Standing] = @ \cup Kept(builds[r])]
                /\ gate' = [gate EXCEPT ![r] = "none"]
                /\ accept' = [accept EXCEPT ![r] = "none"]
                /\ order' = {p \in order : p[1] # r /\ p[2] # r}
                /\ UNCHANGED work

\* Change which builds an item lists. A build has one item; started builds it stops listing go to the standing item.
Rescope(i, B, c) == /\ i \in plan /\ i # Standing
                    /\ B # builds[i]
                    /\ \A w \in B : ListedBy(w) \subseteq {i}
                    /\ Change(c)
                    /\ builds' = [builds EXCEPT ![i] = B, ![Standing] = @ \cup Kept(builds[i] \ B)]
                    /\ UNCHANGED <<plan, follows, work, gate, accept, order>>

\* An item waits on a named person, and the person answers.
WaitOnPerson(i, c) == /\ i \in plan /\ i # Standing /\ gate[i] # "waiting"
                      /\ Change(c)
                      /\ gate' = [gate EXCEPT ![i] = "waiting"]
                      /\ UNCHANGED <<plan, follows, builds, work, accept, order>>
PersonAnswers(i) == /\ gate[i] = "waiting"
                    /\ gate' = [gate EXCEPT ![i] = "none"]
                    /\ UNCHANGED <<plan, follows, builds, work, accept, order, cited, changes>>

\* An item names an output a person must accept (a change to its intent, so cited), and the person accepts it by a message.
AskAcceptance(i, c) == /\ i \in plan /\ i # Standing /\ accept[i] = "none"
                       /\ Change(c)
                       /\ accept' = [accept EXCEPT ![i] = "asked"]
                       /\ UNCHANGED <<plan, follows, builds, work, gate, order>>
Accepts(i) == /\ accept[i] = "asked"
              /\ accept' = [accept EXCEPT ![i] = "given"]
              /\ UNCHANGED <<plan, follows, builds, work, gate, order, cited, changes>>

\* Build records: preflight refuses a build in a pull request that no item lists.
Open(w) == /\ work[w] = "none"
           /\ (Bug("NoListCheck") \/ ListedBy(w) # {})
           /\ work' = [work EXCEPT ![w] = "open"]
           /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>
Merge(w) == /\ work[w] = "open"
            /\ work' = [work EXCEPT ![w] = "merged"]
            /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>
\* The recorded use of a merged build is played again: every step goes as it should, or one no longer does.
Plays(w) == /\ w \in Uses /\ work[w] = "merged"
            /\ work' = [work EXCEPT ![w] = "used"]
            /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>
Breaks(w) == /\ work[w] = "used"
             /\ work' = [work EXCEPT ![w] = "merged"]
             /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>
\* A regression: a merged build is reverted or its view reopens.
Regress(w) == /\ OnMain(w)
              /\ work' = [work EXCEPT ![w] = "open"]
              /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>
Abandon(w) == /\ work[w] = "open"
              /\ work' = [work EXCEPT ![w] = "none"]
              /\ UNCHANGED <<plan, follows, builds, gate, accept, order, cited, changes>>

\* The bound on plan changes is reached: the plan stops changing (a model bound, not a rule).
Settled == changes = MaxChanges /\ UNCHANGED vars

Next == \/ Settled
        \/ \E i \in Items, F \in SUBSET Items, c \in BOOLEAN : Add(i, F, c)
        \/ \E j, x \in Items, c \in BOOLEAN : AddFollow(j, x, c)
        \/ \E r \in Items, c \in BOOLEAN : Remove(r, c)
        \/ \E i \in Items, B \in SUBSET Builds, c \in BOOLEAN : Rescope(i, B, c)
        \/ \E i \in Items, c \in BOOLEAN : WaitOnPerson(i, c)
        \/ \E i \in Items : PersonAnswers(i)
        \/ \E i \in Items, c \in BOOLEAN : AskAcceptance(i, c)
        \/ \E i \in Items : Accepts(i)
        \/ \E w \in Builds : Open(w) \/ Merge(w) \/ Regress(w) \/ Abandon(w) \/ Plays(w) \/ Breaks(w)

Spec == Init /\ [][Next]_vars

\* Every item the plan names in follows is in the plan.
NoDangling == \A j \in plan : follows[j] \subseteq plan
\* The plan has no cycle.
NoCycle == \A j \in Items : <<j, j>> \notin TC(Edges)
\* Dropping an item never lets a later item skip what it waited on: every order agreed between two remaining items holds.
OrderKept == \A p \in order : (p[1] \in plan /\ p[2] \in plan) => p \in TC(Edges)
\* Done means something was shown: a merged build with acceptance tests, or an output its person accepted. An item with
\* neither is never done, and one whose acceptance is still asked is never done. A plan build (a spec with no acceptance
\* test) is merged work, but it shows no code doing what the item asks, so it never counts.
DoneMeansShown == \A i \in plan : Done(i) => /\ ((\E w \in builds[i] \cap Tested : OnMain(w)) \/ accept[i] = "given")
                                             /\ accept[i] # "asked"
\* No item is done while the recorded use of a build it lists fails (EE-589).
DoneMeansUsed == \A i \in plan : Done(i) => \A w \in builds[i] \cap Uses : work[w] = "used"
\* An item that waits on a person is never done.
PersonGateHolds == \A i \in plan : gate[i] = "waiting" => ~Done(i)
\* Every started build (a build record exists) belongs to an item in the plan: no work the roadmap cannot see.
NoOrphanBuild == \A w \in Builds : work[w] # "none" => ListedBy(w) # {}
\* Nothing waits on the standing item, so nothing is blocked forever.
NothingFollowsStanding == \A j \in plan : Standing \notin follows[j]
\* The standing item never reads done.
StandingNeverDone == ~Done(Standing)
\* Every change to the plan's intent was cited.
AllCited == cited
====
