---- MODULE FieldLookup ----
\* One lookup by a declared field in one hosted business. Its rows are built from the records as they stood at one
\* shipped line, then kept by folding each later line, in the same database as the lines. A row holds a keyed hash
\* of the value and never the value. The database can be put back once to any earlier point, and every earlier point
\* stays restorable. A person's key and the lookup's key are in a key store that is not put back.
EXTENDS Naturals, Sequences, TLC
CONSTANTS Node, Value, MaxLen, MaxKey,
          ONETX,     \* the rows and the number of the last line folded are written in one transaction
          SAMEDB,    \* the rows are in the database that holds the lines, so both are put back together
          WAITS,     \* a read answers only when the rows are built, and folded as far as the read's limit
          SHIPPED,   \* the read's limit is the last line stored outside the host
          ENDS,      \* a row whose record changed value is ended and kept until the change is shipped, not deleted
          FOLDTOMB,  \* folding a tombstone ends the person's rows, and an ended row is deleted once its line is shipped
          NEWKEY     \* an erasure is reported done only when no live lookup key was ever used for the person
Same == Permutations(Node) \cup Permutations(Value)   \* two records, or two values, are alike
GONE == 0        \* the value a tombstone line carries
NONE == [k |-> 0, todo |-> {}, through |-> 0, rows |-> {}]
VARIABLES line, out, awake, cur, nxt, made, live, erased, told, saved, putback
vars == <<line, out, awake, cur, nxt, made, live, erased, told, saved, putback>>
\* `live` holds each usable lookup key with the people already erased when it was made.
Live == {x[1] : x \in live}
Tomb(n) == \E i \in 1..Len(line) : line[i] = <<n, GONE>>
Init == /\ line = <<>> /\ out = <<>> /\ awake = TRUE /\ cur = NONE /\ nxt = NONE /\ made = 0 /\ live = {}
        /\ erased = {} /\ told = {} /\ saved = <<<<>>, NONE, NONE>> /\ putback = FALSE
Write(n, v) == /\ awake /\ Len(line) < MaxLen /\ ~Tomb(n) /\ line' = Append(line, <<n, v>>)
               /\ UNCHANGED <<out, awake, cur, nxt, made, live, erased, told, saved, putback>>
\* The tombstone is appended first, and the person's key is destroyed only once that line is stored outside the host.
Erase(n) == /\ awake /\ Len(line) < MaxLen /\ ~Tomb(n) /\ line # <<>>
            /\ line' = Append(line, <<n, GONE>>)
            /\ UNCHANGED <<out, awake, cur, nxt, made, live, erased, told, saved, putback>>
Unkey(n) == /\ awake /\ n \notin erased /\ (\E i \in 1..Len(out) : out[i] = <<n, GONE>>) /\ erased' = erased \cup {n}
            /\ UNCHANGED <<line, out, awake, cur, nxt, made, live, told, saved, putback>>
Ship == /\ awake /\ Len(out) < Len(line) /\ out' = Append(out, line[Len(out) + 1])
        /\ UNCHANGED <<line, awake, cur, nxt, made, live, erased, told, saved, putback>>
\* The rows after one more line. A value whose key is gone cannot be opened, so it makes no row.
Folded(rows, i) == LET n == line[i][1] v == line[i][2] now == {r \in rows : r.n = n /\ r.until = 0} IN
  IF v = GONE THEN (IF FOLDTOMB THEN (rows \ now) \cup (IF ENDS THEN {[r EXCEPT !.until = i] : r \in now} ELSE {}) ELSE rows)
  ELSE IF n \in erased \/ \E r \in now : r.v = v THEN rows
  ELSE (rows \ now) \cup (IF ENDS THEN {[r EXCEPT !.until = i] : r \in now} ELSE {})
       \cup {[n |-> n, v |-> v, from |-> i, until |-> 0]}
Next1(g) == [g EXCEPT !.through = @ + 1, !.rows = Folded(@, g.through + 1)]
Half(g) == [g EXCEPT !.through = @ + 1]
CanFold(g) == g # NONE /\ g.k \in Live /\ g.todo = {} /\ g.through < Len(line)
At(n, v, i) == \E j \in 1..i : line[j] = <<n, v>> /\ \A l \in (j + 1)..i : line[l][1] # n
\* One record read as it stood at the line the build started from. An erased one makes no row.
Built(g, n) == [g EXCEPT !.todo = @ \ {n},
                !.rows = @ \cup {[n |-> n, v |-> v, from |-> g.through, until |-> 0] :
                                  v \in {w \in Value : n \notin erased /\ At(n, w, g.through)}}]
Build == /\ awake /\ \/ \E n \in cur.todo : cur.k \in Live /\ cur' = Built(cur, n) /\ UNCHANGED nxt
                     \/ \E n \in nxt.todo : nxt.k \in Live /\ nxt' = Built(nxt, n) /\ UNCHANGED cur
         /\ UNCHANGED <<line, out, awake, made, live, erased, told, saved, putback>>
CatchUp == /\ awake /\ \/ CanFold(cur) /\ cur' \in {Next1(cur)} \cup (IF ONETX THEN {} ELSE {Half(cur)}) /\ UNCHANGED nxt
                       \/ CanFold(nxt) /\ nxt' = Next1(nxt) /\ UNCHANGED cur
           /\ UNCHANGED <<line, out, awake, made, live, erased, told, saved, putback>>
Prune == /\ awake /\ \E r \in cur.rows : r.until # 0 /\ r.until <= Len(out)
         /\ cur' = [cur EXCEPT !.rows = {r \in @ : r.until = 0 \/ r.until > Len(out)}]
         /\ UNCHANGED <<line, out, awake, nxt, made, live, erased, told, saved, putback>>
New == [k |-> made + 1, todo |-> Node, through |-> Len(out), rows |-> {}]
Fresh == /\ made < MaxKey /\ made' = made + 1 /\ live' = live \cup {<<made + 1, erased>>}
\* A type declares the field, or a woken host finds that the rows it was put back to are under a deleted key.
Declare == /\ awake /\ cur = NONE /\ nxt = NONE /\ Fresh /\ cur' = New
           /\ UNCHANGED <<line, out, awake, nxt, erased, told, saved, putback>>
\* Some person was erased since the key in use was made, so a second set of rows is folded under a new key.
Replace == /\ awake /\ NEWKEY /\ cur # NONE /\ nxt = NONE
           /\ \E x \in live : x[1] = cur.k /\ \E n \in erased : n \notin x[2] /\ Tomb(n)
           /\ Fresh /\ nxt' = New
           /\ UNCHANGED <<line, out, awake, cur, erased, told, saved, putback>>
Swap == /\ awake /\ nxt # NONE /\ nxt.todo = {} /\ nxt.through >= Len(out) /\ cur' = nxt /\ nxt' = NONE
        /\ live' = {x \in live : x[1] = nxt.k}
        /\ UNCHANGED <<line, out, awake, made, erased, told, saved, putback>>
\* The person who asked is told the erasure is done.
Tell(n) == /\ awake /\ n \notin told /\ n \in erased /\ \E i \in 1..Len(out) : out[i] = <<n, GONE>> /\ cur.todo = {} /\ cur.through >= i
           /\ ~\E r \in cur.rows : r.until # 0 /\ r.until <= Len(out)
           /\ (NEWKEY => \A x \in live : n \in x[2])
           /\ told' = told \cup {n}
           /\ UNCHANGED <<line, out, awake, cur, nxt, made, live, erased, saved, putback>>
Save == /\ awake /\ ~putback /\ saved' = <<line, cur, nxt>> /\ saved' # saved
        /\ UNCHANGED <<line, out, awake, cur, nxt, made, live, erased, told, putback>>
PutBack == /\ awake /\ ~putback /\ putback' = TRUE /\ awake' = FALSE /\ line' = saved[1]
           /\ IF SAMEDB THEN cur' = saved[2] /\ nxt' = saved[3] ELSE UNCHANGED <<cur, nxt>>
           /\ UNCHANGED <<out, made, live, erased, told, saved>>
\* The host takes back every shipped line it lacks, and drops rows whose key is gone.
Wake == /\ ~awake /\ awake' = TRUE /\ line' = IF Len(out) > Len(line) THEN out ELSE line
        /\ cur' = (IF cur.k \in Live THEN cur ELSE NONE) /\ nxt' = (IF nxt.k \in Live THEN nxt ELSE NONE)
        /\ UNCHANGED <<out, made, live, erased, told, saved, putback>>
Rest == UNCHANGED vars
Next == \/ \E n \in Node : Erase(n) \/ Unkey(n) \/ Tell(n) \/ \E v \in Value : Write(n, v)
        \/ Ship \/ Build \/ CatchUp \/ Prune \/ Declare \/ Replace \/ Swap \/ Save \/ PutBack \/ Wake \/ Rest
Spec == Init /\ [][Next]_vars
Limit == IF SHIPPED THEN Len(out) ELSE Len(line)
Answers == awake /\ cur # NONE /\ (WAITS => cur.todo = {} /\ cur.through >= Limit)
\* A hit is read again through Records before it is given, so a record erased by then is left out.
Gone == erased \cup {n \in Node : \E i \in 1..Limit : line[i] = <<n, GONE>>}
Answer(v) == {r.n : r \in {q \in cur.rows : q.v = v /\ q.from <= Limit /\ (q.until = 0 \/ q.until > Limit)}} \ Gone
Holds(n, v) == \E i \in 1..Len(out) : out[i] = <<n, v>> /\ \A j \in (i + 1)..Len(out) : out[j][1] # n
\* Whoever asks is given exactly the records that hold the value on the lines stored outside the host.
AnswerIsTrue == Answers => \A v \in Value : Answer(v) = {n \in Node \ Gone : Holds(n, v)}
\* Once told, no copy of the database holds a row about the person that a key still in use can test.
ErasedIsGone == \A n \in told : \A g \in {cur, nxt, saved[2], saved[3]} : g.k \in Live => \A r \in g.rows : r.n # n
====
