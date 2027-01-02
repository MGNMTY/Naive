# A builder reads the goals of a system, the four items they answer, and what to do next

Who: a builder who wants to know where a system's goals stand. Code at `bfa07ea2e7`, with changes not committed, on 2027-01-02. 1 of 1 steps did not go as they should.

## 1. I ask where Daedalus stands, and with no goals file it asks for the vision

Layers: state. Missing: the words "NEXT: Say in one sentence what this system should become.".

```
$ node packages/daedalus/scripts/essence-seven.ts --root '$<folder>'
Say in one sentence what this system should become.
(exit 0)
```
