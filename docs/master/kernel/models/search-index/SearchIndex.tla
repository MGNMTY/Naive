---- MODULE SearchIndex ----
\* The search index of one executable model: passages cut from its records, each with a vector, sealed under one key
\* for each generation. Record 1 is about a person who may be erased. Record 2 may be read by the owner only.
\* The index's state is worked out from its rows. Its host can be put back once to an earlier point.
EXTENDS Naturals, FiniteSets
CONSTANTS REREAD,       \* a hit's text is read again through Records when it is shown
          READERACCESS, \* a hit the reader may not read is left out
          SHREDOLD,     \* replacing a generation deletes its key
          CHECKLATE,    \* a vector that arrives late is kept only for its own generation and the record as it is now
          DROPREBUILD,  \* an erasure ends a rebuild that is under way
          OWNMODEL,     \* a query is embedded by the model of the generation that serves
          SWAPWHOLE,    \* a new generation serves only when it lacks nothing
          SWEEPKEYS,    \* a host that was put back deletes every index key its own rows do not name
          FROMLINES,    \* an unfinished erasure is worked out from the timeline, not remembered by the host
          DEADLINE      \* when the cleaned copy keeps failing, the key is deleted anyway
Recs == {1, 2}
Readers == {"owner", "helper"}
MaxKey == 5
None == [key |-> 0, model |-> 0, has |-> {}, todo |-> {}]
VARIABLES ver, erased, cur, nxt, want, keys, last, calls, written, erasing, failed, saved, backs, shown, asked
vars == <<ver, erased, cur, nxt, want, keys, last, calls, written, erasing, failed, saved, backs, shown, asked>>
Live == Recs \ erased
Gen(k, m) == [key |-> k, model |-> m, has |-> {}, todo |-> Live]
Without(has, r) == {e \in has : e.r # r}
Init == /\ ver = [r \in Recs |-> 1] /\ erased = {} /\ want = 1 /\ last = 1 /\ keys = {1}
        /\ cur = [key |-> 1, model |-> 1, has |-> {}, todo |-> Recs] /\ nxt = None
        /\ calls = {} /\ written = {} /\ erasing = FALSE /\ failed = 0
        /\ saved = None /\ backs = 0 /\ shown = {} /\ asked = {}
\* The state a person sees, worked out on read.
State == IF erasing THEN "erasing" ELSE IF nxt # None THEN "rebuilding"
         ELSE IF cur.todo = {} THEN "ready" ELSE IF cur.has = {} THEN "building" ELSE "behind"
\* A line changes a record that is already there.
Change == /\ 2 \in Live /\ ver[2] = 1 /\ ver' = [ver EXCEPT ![2] = 2]
          /\ cur' = [cur EXCEPT !.todo = @ \cup {2}]
          /\ nxt' = IF nxt = None THEN None ELSE [nxt EXCEPT !.todo = @ \cup {2}]
          /\ UNCHANGED <<erased, want, keys, last, calls, written, erasing, failed, saved, backs, shown, asked>>
\* The passage's text leaves for the model; the answer comes back later, or never.
Ask(g) == /\ g # None /\ \E r \in g.todo : LET c == [key |-> g.key, model |-> g.model, r |-> r, v |-> ver[r]] IN
                          /\ c \notin calls /\ calls' = calls \cup {c}
          /\ UNCHANGED <<ver, erased, cur, nxt, want, keys, last, written, erasing, failed, saved, backs, shown, asked>>
Keep(g, c) == [g EXCEPT !.has = Without(@, c.r) \cup {[r |-> c.r, v |-> c.v, model |-> c.model]}, !.todo = @ \ {c.r}]
Reply(c) == /\ calls' = calls \ {c}
            /\ LET now == c.r \in Live /\ ver[c.r] = c.v
                   into == IF CHECKLATE THEN (IF ~now THEN 0 ELSE IF c.key = cur.key THEN 1 ELSE IF c.key = nxt.key THEN 2 ELSE 0)
                           ELSE IF c.key = nxt.key THEN 2 ELSE 1 IN
               /\ cur' = IF into = 1 THEN Keep(cur, c) ELSE cur
               /\ nxt' = IF into = 2 THEN Keep(nxt, c) ELSE nxt
               /\ written' = IF into = 0 THEN written
                             ELSE written \cup {[key |-> IF into = 1 THEN cur.key ELSE nxt.key, r |-> c.r]}
            /\ UNCHANGED <<ver, erased, want, keys, last, erasing, failed, saved, backs, shown, asked>>
\* A person chooses another model: a second generation is built beside the one that serves.
NewModel == /\ want = 1 /\ nxt = None /\ ~erasing /\ last < MaxKey /\ want' = 2
            /\ last' = last + 1 /\ keys' = keys \cup {last + 1} /\ nxt' = Gen(last + 1, 2)
            /\ UNCHANGED <<ver, erased, cur, calls, written, erasing, failed, saved, backs, shown, asked>>
Swap == /\ nxt # None /\ ~erasing /\ (SWAPWHOLE => nxt.todo = {}) /\ nxt.has # {}
        /\ cur' = [nxt EXCEPT !.todo = {}] /\ nxt' = None
        /\ keys' = IF SHREDOLD THEN keys \ {cur.key} ELSE keys
        /\ UNCHANGED <<ver, erased, want, last, calls, written, erasing, failed, saved, backs, shown, asked>>
\* A person signs the erasure of record 1's person. Records answers Erased from this line on.
Erase == /\ 1 \in Live /\ erased' = {1} /\ erasing' = TRUE /\ failed' = 0
         /\ cur' = [cur EXCEPT !.todo = @ \ {1}]
         /\ IF DROPREBUILD /\ nxt # None THEN nxt' = None /\ keys' = keys \ {nxt.key}
            ELSE nxt' = [nxt EXCEPT !.todo = @ \ {1}] /\ UNCHANGED keys
         /\ UNCHANGED <<ver, want, last, calls, written, saved, backs, shown, asked>>
\* The passages of live records are copied, vectors and all, into a new generation; the old key goes.
Clean == /\ erasing /\ last < MaxKey /\ last' = last + 1
         /\ cur' = [key |-> last + 1, model |-> cur.model, has |-> {e \in cur.has : e.r \in Live}, todo |-> cur.todo]
         /\ keys' = (IF SHREDOLD THEN keys \ {cur.key} ELSE keys) \cup {last + 1}
         /\ written' = written \cup {[key |-> last + 1, r |-> e.r] : e \in cur'.has}
         /\ erasing' = FALSE /\ UNCHANGED <<ver, erased, nxt, want, calls, failed, saved, backs, shown, asked>>
CleanFails == /\ erasing /\ (DEADLINE => failed < 2) /\ failed' = IF failed < 2 THEN failed + 1 ELSE 1
              /\ UNCHANGED <<ver, erased, cur, nxt, want, keys, last, calls, written, erasing, saved, backs, shown, asked>>
Shred == /\ DEADLINE /\ erasing /\ failed = 2 /\ last < MaxKey /\ last' = last + 1
         /\ cur' = Gen(last + 1, want) /\ keys' = (keys \ {cur.key}) \cup {last + 1} /\ erasing' = FALSE
         /\ UNCHANGED <<ver, erased, nxt, want, calls, written, failed, saved, backs, shown, asked>>
\* The host's database is saved, and later put back once. The records come back whole from the shipped lines.
Save == /\ saved = None /\ backs = 0 /\ saved' = cur
        /\ UNCHANGED <<ver, erased, cur, nxt, want, keys, last, calls, written, erasing, failed, backs, shown, asked>>
PutBack == /\ saved # None /\ backs = 0 /\ backs' = 1 /\ nxt' = None /\ calls' = {}
           /\ IF saved.key \in keys
              THEN /\ cur' = [saved EXCEPT !.todo = {r \in Live : ~\E e \in saved.has : e.r = r /\ e.v = ver[r]}]
                   /\ erasing' = (FROMLINES /\ erased # {}) /\ UNCHANGED last
                   /\ keys' = IF SWEEPKEYS THEN {saved.key} ELSE keys
              ELSE /\ last < MaxKey /\ last' = last + 1
                   /\ keys' = {last + 1} \cup (IF SWEEPKEYS THEN {} ELSE keys) /\ cur' = Gen(last + 1, want)
                   /\ erasing' = FALSE
           /\ failed' = 0 /\ UNCHANGED <<ver, erased, want, written, saved, shown, asked>>
Search(p) == /\ LET m == IF OWNMODEL THEN cur.model ELSE want
                    hits == {e \in cur.has : (REREAD => e.r \in Live) /\ (READERACCESS => p = "owner" \/ e.r # 2)} IN
                /\ asked' = {[q |-> m, model |-> e.model] : e \in cur.has}
                /\ shown' = {[r |-> e.r, v |-> IF REREAD THEN ver[e.r] ELSE e.v, was |-> ver[e.r],
                              gone |-> e.r \in erased, by |-> p] : e \in hits}
             /\ UNCHANGED <<ver, erased, cur, nxt, want, keys, last, calls, written, erasing, failed, saved, backs>>
Idle == UNCHANGED vars
Next == \/ Change \/ NewModel \/ Swap \/ Erase \/ Clean \/ CleanFails \/ Shred \/ Save \/ PutBack \/ Idle
        \/ Ask(cur) \/ Ask(nxt) \/ (\E c \in calls : Reply(c)) \/ (\E p \in Readers : Search(p))
Spec == Init /\ [][Next]_vars /\ WF_vars(Clean \/ CleanFails \/ Shred)
\* No answer shows an erased person's text.
NoErasedText == \A s \in shown : ~s.gone
\* What is shown is the record as it is at that moment.
ShownAsItIs == \A s \in shown : s.v = s.was
\* Nobody is shown a record they may not read.
OwnAccess == \A s \in shown : s.r = 2 => s.by = "owner"
\* Once an erasure is done, no key that is left opens a passage ever written about the person, in any copy.
ErasedIsUnreadable == ~erasing => \A w \in written : w.r \in erased => w.key \notin keys
\* A query's vector is compared only with vectors of the same model.
SameModel == \A a \in asked : a.q = a.model
\* An index that says it is ready holds every live record as it is now.
ReadyIsWhole == State = "ready" => \A r \in Live : \E e \in cur.has : e.r = r /\ e.v = ver[r]
\* An erasure ends, also when its cleaned copy keeps failing.
ErasureEnds == erasing ~> ~erasing
====
