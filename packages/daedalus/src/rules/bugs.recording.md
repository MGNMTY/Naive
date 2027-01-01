# Real runs of the command that says where a bug stands

Recorded on 2027-01-01 (EE-804). Since then one answer was worded anew: where the output says "confirmed the head it is fixed on", the command now says "confirmed the change that repairs it".

## A planted fault, moved and then repaired

The fault was put into a throwaway copy of another repository that has Daedalus installed. `daedalus check all` ran for real on three commits: one that holds the fault, one where its line moved, and one without it. Git, the scan, Microsoft's tool and GitHub's claims were the real ones. The commits were never pushed, so GitHub knows of no pull request for them.

The log with the fault, beside the one where its line moved:

```text
daedalus:scan-code@a326176e9c3d:lib/canary.ts:2
  Bug: Detected   a path built from what someone outside sent reaches a file; a path with .. in it leaves the folder. Keep only its base name, or look the file up in a list (path-from-outside)
  Bug::Located: "The Bug has been investigated and its impact assessed." nobody has judged what it harms
```

Beside the log of the repaired commit, with every item:

```text
daedalus:scan-code@a326176e9c3d:lib/canary.ts:2
  Bug: Detected   a path built from what someone outside sent reaches a file; a path with .. in it leaves the folder. Keep only its base name, or look the file up in a list (path-from-outside)
Bug::Detected
  yes: Bug has been reported and given a unique identifier.
      a finding reports it under its own id
  yes: Details about the Bug, and the situation within which it occurred, have been reported.
      a path built from what someone outside sent reaches a file; a path with .. in it leaves the folder. Keep only its base name, or look the file up in a list (path-from-outside) (found on a326176e9c3d548fac897e491fdb0db3e0976ea3)
  yes: The severity of the Bug has been assessed.
      its level is error
Bug::Located
  no: The Bug has been investigated and its impact assessed.
      nobody has judged what it harms
  yes: The Software System Elements causing the Bug have been identified.
      lib/canary.ts
  no: The cost of fixing and testing the Bug has been estimated.
      nobody has said how many tokens its repair takes
  yes: The Bug is ready to be fixed.
      its cause is known and nobody else repairs it
Bug::Fixed
  yes: The work required to correct the offending Software System Elements has been completed.
      fad962bcbd9c797e00ff4037146c4cd8779dbabb changes a file that causes it
  yes: A new Bug-free version of the Software System is available.
      fad962bcbd9c797e00ff4037146c4cd8779dbabb holds that commit, and the same rule does not find it there
  yes: The absence of the Bug has been verified.
      the same rule ran on fad962bcbd9c797e00ff4037146c4cd8779dbabb and did not find it
Bug::Closed
  no: Tests, reviews or other appropriate activities have been undertaken to ensure that the Bug has been corrected or shown not to actually be an error, fault or flaw.
      nobody confirmed the head it is fixed on
  yes: The Bug management has been finalized.
      it is closed in the log of findings
```

## A confirmation read from GitHub

Here the two logs were written by hand, with a made-up finding in a file that pull request 2123 really changed. The commits, the claims, the pull request and the verifier's verdict were read from GitHub itself.

```text
daedalus:scan-code@c7b4768e4ffd:packages/daedalus/src/scan/README.md:1
  Bug: Detected   TEST: a made-up finding
Bug::Detected
  yes: Bug has been reported and given a unique identifier.
      a finding reports it under its own id
  yes: Details about the Bug, and the situation within which it occurred, have been reported.
      TEST: a made-up finding (found on c7b4768e4ffdf70a25a87d4e1607105c6954a0f0)
  yes: The severity of the Bug has been assessed.
      its level is error
Bug::Located
  no: The Bug has been investigated and its impact assessed.
      nobody has judged what it harms
  yes: The Software System Elements causing the Bug have been identified.
      packages/daedalus/src/scan/README.md
  no: The cost of fixing and testing the Bug has been estimated.
      nobody has said how many tokens its repair takes
  yes: The Bug is ready to be fixed.
      its cause is known and nobody else repairs it
Bug::Fixed
  yes: The work required to correct the offending Software System Elements has been completed.
      9f77556ed6382a1175819a0db4c25c5af809dbfa changes a file that causes it
  yes: A new Bug-free version of the Software System is available.
      9f77556ed6382a1175819a0db4c25c5af809dbfa holds that commit, and the same rule does not find it there
  yes: The absence of the Bug has been verified.
      the same rule ran on 9f77556ed6382a1175819a0db4c25c5af809dbfa and did not find it
Bug::Closed
  yes: Tests, reviews or other appropriate activities have been undertaken to ensure that the Bug has been corrected or shown not to actually be an error, fault or flaw.
      the independent verifier of pull request 2123 confirmed the head it is fixed on
  yes: The Bug management has been finalized.
      it is closed in the log of findings
```
