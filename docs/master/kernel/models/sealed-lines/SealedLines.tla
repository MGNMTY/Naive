---- MODULE SealedLines ----
\* A timeline in a folder. A line is one file, placed at its sequence only where no file is. Once a block of B lines is
\* full, one segment file takes their place: it is written, then the line files go one by one. Any writer may stop
\* between any two of these steps, and two of them work on one folder with no lock.
\* A reader takes a segment before any line file of its block, so a line file under a segment is nothing.
\* Each constant leaves one rule out.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS B, N, M,     \* lines in a block, the longest timeline, how many lines are ever tried
          SEALFIRST,   \* TRUE: a line is placed only after every full block before it is sealed
          CHECKED,     \* TRUE: a writer looks for the segment of its line's block after it placed the line
          WRITTENFIRST,\* TRUE: a segment is there before the first of its line files goes
          SEGMENTFIRST \* TRUE: a reader takes the segment and not the line file
VARIABLES loose, seg, pc, known, going, mine, made, told
vars == <<loose, seg, pc, known, going, mine, made, told>>
Writers == {1, 2}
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
Full(lines) == Len(lines) \div B
Unsealed(lines) == {b \in 1..Full(lines) : seg[b] = <<>>}

Read(w) == /\ pc[w] = "idle" /\ Len(Whole) < N
           /\ known' = [known EXCEPT ![w] = Whole]
           /\ pc' = [pc EXCEPT ![w] = IF SEALFIRST /\ Unsealed(Whole) # {} THEN "seal" ELSE "place"]
           /\ UNCHANGED <<loose, seg, going, mine, made, told>>
\* The oldest full block with no segment. Another writer may have sealed it since this one read, and then nothing is left to do.
Seal(w) == LET open == Unsealed(known[w])  b == CHOOSE b \in open : \A c \in open : b <= c IN
  /\ pc[w] = "seal"
  /\ IF open = {} THEN pc' = [pc EXCEPT ![w] = IF SEALFIRST THEN "place" ELSE "idle"] /\ UNCHANGED <<seg, going>>
     ELSE /\ going' = [going EXCEPT ![w] = Of(b)] /\ pc' = [pc EXCEPT ![w] = "clear"]
          /\ IF WRITTENFIRST THEN seg' = [seg EXCEPT ![b] = SubSeq(known[w], Last(b - 1) + 1, Last(b))] ELSE UNCHANGED seg
  /\ UNCHANGED <<loose, known, mine, made, told>>
Clear(w) == /\ pc[w] = "clear" /\ going[w] # {}
            /\ \E s \in going[w] : loose' = [loose EXCEPT ![s] = None] /\ going' = [going EXCEPT ![w] = @ \ {s}]
            /\ UNCHANGED <<seg, pc, known, mine, made, told>>
Cleared(w) == /\ pc[w] = "clear" /\ going[w] = {}
              /\ IF WRITTENFIRST THEN UNCHANGED seg ELSE seg' = [b \in Blocks |-> IF b <= Full(known[w]) /\ seg[b] = <<>> THEN SubSeq(known[w], Last(b - 1) + 1, Last(b)) ELSE seg[b]]
              /\ pc' = [pc EXCEPT ![w] = "seal"] /\ UNCHANGED <<loose, known, going, mine, made, told>>
Place(w) == LET s == Len(known[w]) + 1 IN
  /\ pc[w] = "place" /\ made < M
  /\ IF loose[s] = None
     THEN /\ made' = made + 1 /\ loose' = [loose EXCEPT ![s] = made + 1] /\ mine' = [mine EXCEPT ![w] = made + 1] /\ pc' = [pc EXCEPT ![w] = "check"]
     ELSE /\ pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED <<loose, mine, made>>
  /\ UNCHANGED <<seg, known, going, told>>
\* Its line is on the timeline unless its block was sealed without it.
Check(w) == LET s == Len(known[w]) + 1  sealed == seg[BlockOf(s)]  out == CHECKED /\ sealed # <<>> /\ sealed[s - Last(BlockOf(s) - 1)] # mine[w]
                all == Append(known[w], mine[w]) IN
  /\ pc[w] = "check"
  /\ IF out THEN loose' = [loose EXCEPT ![s] = None] /\ pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED <<told, known>>
     ELSE /\ told' = told \cup {<<s, mine[w]>>} /\ UNCHANGED loose
          /\ IF ~SEALFIRST /\ Len(all) % B = 0 /\ seg[BlockOf(s)] = <<>> THEN known' = [known EXCEPT ![w] = all] /\ pc' = [pc EXCEPT ![w] = "seal"]
             ELSE pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED known
  /\ UNCHANGED <<seg, going, mine, made>>
Stop(w) == /\ pc[w] # "idle" /\ pc' = [pc EXCEPT ![w] = "idle"] /\ going' = [going EXCEPT ![w] = {}] /\ UNCHANGED <<loose, seg, known, mine, made, told>>
Next == \E w \in Writers : Read(w) \/ Seal(w) \/ Clear(w) \/ Cleared(w) \/ Place(w) \/ Check(w) \/ Stop(w)
Spec == Init /\ [][Next]_vars

\* Rule 1: whatever stops when, no more than one block of lines has no segment, so a start checks no more one by one.
Bounded == Cardinality({s \in Seqs : loose[s] # None /\ seg[BlockOf(s)] = <<>>}) <= B
\* Rule 2: a line somebody was told of is on the timeline, at its place, for good.
Kept == \A x \in told : Len(Whole) >= x[1] /\ Whole[x[1]] = x[2]
\* Rule 3: the timeline only grows.
Grows == [][Len(Whole') >= Len(Whole) /\ SubSeq(Whole', 1, Len(Whole)) = Whole]_vars
====
