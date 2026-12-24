---- MODULE SealedLines ----
\* A timeline in a folder. A line is one file, placed at its sequence only where no file is. Once a block of B lines is
\* full, one segment file takes their place: it is written, then the line files go one by one. Any writer may stop
\* between any two of these steps, and two of them work on one folder with no lock. They are two processes, or two acts
\* at once in one process, which then share the count of what is sealed. Before a line is placed, whatever line files
\* are left up to that count are swept away.
\* A reader takes a segment before any line file of its block, so a line file under a segment is nothing.
\* Each constant leaves one rule out.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS B, N, M,     \* lines in a block, the longest timeline, how many lines are ever tried
          SEALFIRST,   \* TRUE: a line is placed only after every full block before it is sealed
          CHECKED,     \* TRUE: a writer looks for the segment of its line's block after it placed the line
          WRITTENFIRST,\* TRUE: a segment is there before the first of its line files goes
          SEGMENTFIRST,\* TRUE: a reader takes the segment and not the line file
          NAMED        \* TRUE: the count is set to the block that was sealed, and never one is added to it
VARIABLES loose, seg, pc, known, going, mine, made, told,
          one,         \* both writers are acts of one process
          count, at    \* how many blocks a process counts as sealed, and the block a writer is at
vars == <<loose, seg, pc, known, going, mine, made, told, one, count, at>>
Writers == {1, 2}
Home(w) == IF one THEN 1 ELSE w
Max(a, b) == IF a > b THEN a ELSE b
None == 0
Seqs == 1..N
BlockOf(s) == (s + B - 1) \div B
Blocks == 1..BlockOf(N)
Last(b) == b * B
Of(b) == {s \in Seqs : BlockOf(s) = b}

\* What a reader makes of the folder: one line after another until there is none.
At(s) == LET sealed == seg[BlockOf(s)] IN
  IF SEGMENTFIRST /\ sealed # <<>> THEN sealed[s - Last(BlockOf(s) - 1)]
  ELSE IF loose[s] # None THEN loose[s]
  ELSE IF sealed # <<>> THEN sealed[s - Last(BlockOf(s) - 1)] ELSE None
Whole == LET n == CHOOSE n \in 0..N : (\A s \in 1..n : At(s) # None) /\ (n = N \/ At(n + 1) = None) IN [s \in 1..n |-> At(s)]

Init == /\ loose = [s \in Seqs |-> None] /\ seg = [b \in Blocks |-> <<>>] /\ made = 0 /\ told = {}
        /\ pc = [w \in Writers |-> "idle"] /\ known = [w \in Writers |-> <<>>] /\ going = [w \in Writers |-> {}] /\ mine = [w \in Writers |-> None]
        /\ one \in BOOLEAN /\ count = [w \in Writers |-> 0] /\ at = [w \in Writers |-> 0]
Full(lines) == Len(lines) \div B
Unsealed(lines) == {b \in 1..Full(lines) : seg[b] = <<>>}
Counted(w, b) == count' = [count EXCEPT ![Home(w)] = IF NAMED THEN Max(@, b) ELSE @ + 1]

Read(w) == /\ pc[w] = "idle" /\ Len(Whole) < N
           /\ known' = [known EXCEPT ![w] = Whole] /\ at' = [at EXCEPT ![w] = count[Home(w)] + 1]
           /\ pc' = [pc EXCEPT ![w] = IF SEALFIRST THEN "seal" ELSE "place"]
           /\ UNCHANGED <<loose, seg, going, mine, made, told, one, count>>
\* The next full block. Another writer may have sealed it since this one read, and then it is only counted. After the last, the sweep, oldest first, which may be cut off.
Seal(w) == LET b == at[w] IN
  /\ pc[w] = "seal"
  /\ IF b > Full(known[w])
     THEN /\ pc' = [pc EXCEPT ![w] = IF SEALFIRST THEN "place" ELSE "idle"] /\ UNCHANGED <<seg, going, count, at>>
          /\ \E swept \in 0..Last(count[Home(w)]) : loose' = [s \in Seqs |-> IF s <= swept THEN None ELSE loose[s]]
     ELSE /\ UNCHANGED loose
          /\ IF seg[b] # <<>> THEN Counted(w, b) /\ at' = [at EXCEPT ![w] = b + 1] /\ UNCHANGED <<seg, going, pc>>
             ELSE /\ going' = [going EXCEPT ![w] = Of(b)] /\ pc' = [pc EXCEPT ![w] = "clear"] /\ UNCHANGED <<count, at>>
                  /\ IF WRITTENFIRST THEN seg' = [seg EXCEPT ![b] = SubSeq(known[w], Last(b - 1) + 1, Last(b))] ELSE UNCHANGED seg
  /\ UNCHANGED <<known, mine, made, told, one>>
Clear(w) == /\ pc[w] = "clear" /\ going[w] # {}
            /\ \E s \in going[w] : loose' = [loose EXCEPT ![s] = None] /\ going' = [going EXCEPT ![w] = @ \ {s}]
            /\ UNCHANGED <<seg, pc, known, mine, made, told, one, count, at>>
Cleared(w) == LET b == at[w] IN
  /\ pc[w] = "clear" /\ going[w] = {}
  /\ IF WRITTENFIRST \/ seg[b] # <<>> THEN UNCHANGED seg ELSE seg' = [seg EXCEPT ![b] = SubSeq(known[w], Last(b - 1) + 1, Last(b))]
  /\ Counted(w, b) /\ at' = [at EXCEPT ![w] = b + 1]
  /\ pc' = [pc EXCEPT ![w] = "seal"] /\ UNCHANGED <<loose, known, going, mine, made, told, one>>
Place(w) == LET s == Len(known[w]) + 1 IN
  /\ pc[w] = "place" /\ made < M
  /\ IF loose[s] = None
     THEN /\ made' = made + 1 /\ loose' = [loose EXCEPT ![s] = made + 1] /\ mine' = [mine EXCEPT ![w] = made + 1] /\ pc' = [pc EXCEPT ![w] = "check"]
     ELSE /\ pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED <<loose, mine, made>>
  /\ UNCHANGED <<seg, known, going, told, one, count, at>>
\* Its line is on the timeline unless its block was sealed without it.
Check(w) == LET s == Len(known[w]) + 1  sealed == seg[BlockOf(s)]  out == CHECKED /\ sealed # <<>> /\ sealed[s - Last(BlockOf(s) - 1)] # mine[w]
                all == Append(known[w], mine[w]) IN
  /\ pc[w] = "check"
  /\ IF out THEN loose' = [loose EXCEPT ![s] = None] /\ pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED <<told, known>>
     ELSE /\ told' = told \cup {<<s, mine[w]>>} /\ UNCHANGED loose
          /\ IF ~SEALFIRST /\ Len(all) % B = 0 /\ seg[BlockOf(s)] = <<>> THEN known' = [known EXCEPT ![w] = all] /\ pc' = [pc EXCEPT ![w] = "seal"]
             ELSE pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED known
  /\ at' = [at EXCEPT ![w] = count[Home(w)] + 1] /\ UNCHANGED <<seg, going, mine, made, one, count>>
\* An act is cut off and its process goes on, or the process stops and forgets what it counted.
Stop(w) == /\ \/ pc[w] # "idle" /\ pc' = [pc EXCEPT ![w] = "idle"] /\ going' = [going EXCEPT ![w] = {}] /\ UNCHANGED count
              \/ /\ pc' = [v \in Writers |-> IF Home(v) = Home(w) THEN "idle" ELSE pc[v]] /\ going' = [v \in Writers |-> IF Home(v) = Home(w) THEN {} ELSE going[v]]
                 /\ count' = [count EXCEPT ![Home(w)] = 0]
           /\ UNCHANGED <<loose, seg, known, mine, made, told, one, at>>
Next == \E w \in Writers : Read(w) \/ Seal(w) \/ Clear(w) \/ Cleared(w) \/ Place(w) \/ Check(w) \/ Stop(w)
\* An idle writer uses nothing it held again, so states that differ only in that are one state.
Same == <<loose, seg, pc, going, made, told, one, count, [w \in Writers |-> IF pc[w] = "idle" THEN <<<<>>, 0, 0>> ELSE <<known[w], mine[w], at[w]>>]>>
Spec == Init /\ [][Next]_vars

\* Rule 1: whatever stops when, no more than one block of lines has no segment, so a start checks no more one by one.
Bounded == Cardinality({s \in Seqs : loose[s] # None /\ seg[BlockOf(s)] = <<>>}) <= B
\* Rule 2: a line somebody was told of is on the timeline, at its place, for good.
Kept == \A x \in told : Len(Whole) >= x[1] /\ Whole[x[1]] = x[2]
\* Rule 3: the timeline only grows.
Grows == [][Len(Whole') >= Len(Whole) /\ SubSeq(Whole', 1, Len(Whole)) = Whole]_vars
====
