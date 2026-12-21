---- MODULE ActionEffects ----
\* What one action sets off: three causes start a program, one check covers their union,
\* and a document's completion fires once.
EXTENDS Naturals, FiniteSets
CONSTANTS Shape, Check, Bound, Sections, OncePerCompletion
VARIABLES installed, exists, done, pending, runs, filled, assembled
vars == <<installed, exists, done, pending, runs, filled, assembled>>

Procs == {"a", "b", "c"}
Types == {"x", "v", "y", "z"}
Causes == {"record-state", "request", "stale"}

\* a's write starts b, and b reads x, which c writes. What a reads makes the shape:
\*   line   nothing
\*   feeds  x too, so c feeds a and b one record type
\*   cross  v, the other record type c writes
\*   two    x and v, both from c; b reads both as well, and listens for nothing
Listens(p) == IF p = "b" /\ Shape # "two" THEN {"y"} ELSE {}
Reads(p) == CASE p = "a" -> (CASE Shape = "line" -> {} [] Shape = "feeds" -> {"x"} [] Shape = "cross" -> {"v"} [] OTHER -> {"x", "v"})
              [] p = "b" -> (IF Shape = "two" THEN {"x", "v"} ELSE {"x"})
              [] OTHER -> {}
Writes(p) == CASE p = "a" -> {"y"} [] p = "b" -> {"z"} [] OTHER -> (IF Shape = "feeds" THEN {"x"} ELSE {"x", "v"})

\* The check, over the programs as written: an edge is <<from, cause, to, record type>>.
Edge(e) == /\ e[1] # e[3]
           /\ CASE e[2] = "record-state" -> e[4] \in Writes(e[1]) \cap Listens(e[3])
                [] e[2] = "stale" -> e[4] \in (Writes(e[1]) \cap Reads(e[3])) \ Listens(e[3])
                [] OTHER -> e[4] \in Reads(e[1]) \cap Writes(e[3])
Edges == {e \in Procs \X Causes \X Procs \X Types : Edge(e)}
Back(e, f) == e[1] = f[3] /\ e[3] = f[1] /\ ((e[2] = "request") # (f[2] = "request"))
\* the two edges of one read. With a stale edge, whatever the two record types: the writer has run, so it is not asked
SameRead(e, f) == Back(e, f) /\ e[4] = f[4]
OneRead(e, f) == Back(e, f) /\ (e[4] = f[4] \/ "stale" \in {e[2], f[2]})
\* the record a request asked for was missing, so nothing had computed from it
WasMissing(e, f) == e[2] = "request" /\ f[2] = "stale" /\ e[4] = f[4]
\* union: the design. strict: the rule before EE-490. loose: no stale edge after a request. separate: each cause alone.
Follows(e, f) == /\ e[3] = f[1] /\ ~SameRead(e, f)
                 /\ Check = "union" => ~OneRead(e, f) /\ ~WasMissing(e, f)
                 /\ Check = "loose" => ~(e[2] = "request" /\ f[2] = "stale")
                 /\ Check = "separate" => e[2] = f[2]
Double(R) == R \cup {<<e, g>> \in Edges \X Edges : \E f \in Edges : <<e, f>> \in R /\ <<f, g>> \in R}
Reaches == Double(Double(Double({<<e, f>> \in Edges \X Edges : Follows(e, f)})))
Passes == \A e \in Edges : <<e, e>> \notin Reaches

\* The run: a program runs once for one subject, and a record is a type and the subject it is about. v is one shared
\* record. Each run of a writes y about a new subject.
Subjects == 0..(Bound + 3)
Key(t, s) == IF t = "v" THEN 0 ELSE s
Next1(E) == 1 + (CHOOSE n \in Subjects : (\E r \in E : r[2] = n) /\ \A r \in E : r[2] <= n)
About(p, s) == IF p = "a" THEN Next1(exists \cup {<<"y", s>>}) ELSE s
Missing(p, s) == {t \in Reads(p) : <<t, Key(t, s)>> \notin exists}
Wrote(p, s) == {<<t, Key(t, About(p, s))>> : t \in Writes(p)}
\* a write starts what listens for the record, and again what has run and computed from it
Starts(p, W) == {<<q, n>> \in Procs \X Subjects : q # p /\ \E t \in Listens(q) : <<t, Key(t, n)>> \in W}
                \cup {r \in done : r[1] # p /\ \E t \in Reads(r[1]) : <<t, Key(t, r[2])>> \in W}
Complete(f) == Sections \subseteq f

\* the business is new, or everything has run once for subject 1
Init == /\ installed = Passes
        /\ \/ exists = {} /\ done = {} /\ filled = {}
           \/ exists = {<<t, Key(t, 1)>> : t \in UNION {Writes(p) : p \in Procs}} /\ done = Procs \X {1} /\ filled = Sections
        /\ pending = {} /\ runs = 0 /\ assembled = 0

\* an outside action starts one program
Outside(p) == /\ installed /\ runs = 0 /\ pending = {}
              /\ pending' = {<<p, 1>>} /\ UNCHANGED <<installed, exists, done, runs, filled, assembled>>

\* a program that misses a record waits, and each program that writes it is asked
Ask(p, s) == LET asked == {<<q, s>> : q \in {r \in Procs \ {p} : Writes(r) \cap Missing(p, s) # {}}}
             IN /\ <<p, s>> \in pending /\ ~(asked \subseteq pending)
                /\ pending' = pending \cup asked /\ UNCHANGED <<installed, exists, done, runs, filled, assembled>>

\* a program runs, writes its records, fills its section, and starts what its write sets off
RunP(p, s) == /\ <<p, s>> \in pending /\ Missing(p, s) = {} /\ runs < Bound + 1
              /\ runs' = runs + 1
              /\ exists' = exists \cup Wrote(p, s) /\ done' = done \cup {<<p, s>>}
              /\ pending' = (pending \ {<<p, s>>}) \cup Starts(p, Wrote(p, s))
              /\ filled' = filled \cup ({p} \cap Sections)
              /\ assembled' = IF Complete(filled') /\ (~OncePerCompletion \/ ~Complete(filled))
                              THEN assembled + 1 ELSE assembled
              /\ UNCHANGED installed

Quiet == /\ pending = {} /\ (runs > 0 \/ ~installed) /\ UNCHANGED vars

Next == Quiet \/ \E p \in Procs : Outside(p) \/ \E s \in Subjects : Ask(p, s) \/ RunP(p, s)
Spec == Init /\ [][Next]_vars
RunsBounded == runs <= Bound
OrdinaryPasses == Shape # "cross" => installed
AssembledOnce == assembled <= 1
AssembledMeansComplete == assembled > 0 => Complete(filled)
====
