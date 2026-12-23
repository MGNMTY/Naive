---- MODULE PinMove ----
\* A release moves an executable model's pin from the old code to the new. The door may move it with no person when the
\* model's whole history replays the same under both and the release declares no new table version. Otherwise a person
\* moves it. Lines keep landing while the check runs, so the check names the last sequence it read.
EXTENDS Naturals, Sequences
CONSTANTS CHECK,    \* the door compares replays before it moves the pin itself
          ATHEAD,   \* the check must have read up to the model's last line when the pin moves (compare and append)
          UNVERSIONED \* the door moves it itself only when the release declares no new table version
VARIABLES tl,        \* one flag per line: does its replay differ between the old and the new code
          versioned, \* the release declares a new table version
          checked,   \* the last sequence the check read, and what it found
          same,
          movedBy,   \* "none", "door" or "person"
          movedAt
vars == <<tl, versioned, checked, same, movedBy, movedAt>>
MaxLines == 3
Init == /\ tl = <<>> /\ versioned \in BOOLEAN /\ checked = 0 /\ same = TRUE /\ movedBy = "none" /\ movedAt = 0
Line == /\ Len(tl) < MaxLines /\ movedBy = "none" /\ \E d \in BOOLEAN : tl' = tl \o <<d>>
        /\ UNCHANGED <<versioned, checked, same, movedBy, movedAt>>
Check == /\ movedBy = "none" /\ checked' = Len(tl) /\ same' = (\A i \in 1..Len(tl) : ~tl[i])
         /\ UNCHANGED <<tl, versioned, movedBy, movedAt>>
DoorMoves == /\ movedBy = "none"
             /\ (CHECK => same) /\ (ATHEAD => checked = Len(tl)) /\ (UNVERSIONED => ~versioned)
             /\ movedBy' = "door" /\ movedAt' = Len(tl) /\ UNCHANGED <<tl, versioned, checked, same>>
PersonMoves == /\ movedBy = "none" /\ movedBy' = "person" /\ movedAt' = Len(tl)
               /\ UNCHANGED <<tl, versioned, checked, same>>
Next == Line \/ Check \/ DoorMoves \/ PersonMoves
Spec == Init /\ [][Next]_vars
\* when no person moved the pin, no recorded line reads differently after the move
QuietMoveChangesNothing == movedBy = "door" => \A i \in 1..movedAt : ~tl[i]
\* a release that declares a new version waits for a person
VersionWaitsForPerson == movedBy = "door" => ~versioned
====
