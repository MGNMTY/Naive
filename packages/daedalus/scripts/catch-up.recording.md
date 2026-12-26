# The overlap list, read the old way and through git

Recorded on 2026-12-26 at 18:40 UTC against the live repository, with 150 or so pull requests open.
Both runs list the open work that overlaps pull request 1819, so the only thing that differs is how the pull requests are read.

## Before: main at b6e940631, one GitHub call for each pull request's files

```text
$ node packages/daedalus/scripts/catch-up.ts --pr 1819 --repo MGNMTY/Naive
Topic: B8
Open work that overlaps (20), each to read and answer under Caught up:
  #1577 by tchjhnsn, opened 2026-12-22: shares B8
  #1709 by tchjhnsn, opened 2026-12-25: shares B8
  #1738 by tchjhnsn, opened 2026-12-26: shares B8
  #1742 by tchjhnsn, opened 2026-12-26: shares B8
  #1770 by tchjhnsn, opened 2026-12-26: shares B8
  #1775 by tchjhnsn, opened 2026-12-26: shares B8
  #1796 by tchjhnsn, opened 2026-12-26: changes B15:workflow-run, which the topic uses
  #1801 by tchjhnsn, opened 2026-12-26: shares B8
  #1804 by tchjhnsn, opened 2026-12-26: shares B8; changes B15:workflow-run, which the topic uses
  #1809 by tchjhnsn, opened 2026-12-26: shares B8
  #1816 by tchjhnsn, opened 2026-12-26: changes B5:idea-slot, which the topic uses
  #1826 by tchjhnsn, opened 2026-12-26: shares B8
  #1838 by tchjhnsn, opened 2026-12-26: shares B8
  #1840 by tchjhnsn, opened 2026-12-26: shares B8
  #1842 by tchjhnsn, opened 2026-12-26: shares B8
  #1851 by tchjhnsn, opened 2026-12-26: shares B8
  #1861 by tchjhnsn, opened 2026-12-26: shares B8
  #1871 by tchjhnsn, opened 2026-12-26: shares B8
  #1881 by tchjhnsn, opened 2026-12-26: shares B8
  #1882 by tchjhnsn, opened 2026-12-26: shares B8
Open work per view: B8 18
exit 0, 111 seconds
```

## After: `open-pulls.ts`, one listing from GitHub and the rest through git

```text
$ node packages/daedalus/scripts/catch-up.ts --pr 1819 --repo MGNMTY/Naive
Topic: B8
Open work that overlaps (20), each to read and answer under Caught up:
  #1577 by tchjhnsn, opened 2026-12-22: shares B8
  #1709 by tchjhnsn, opened 2026-12-25: shares B8
  #1738 by tchjhnsn, opened 2026-12-26: shares B8
  #1742 by tchjhnsn, opened 2026-12-26: shares B8
  #1770 by tchjhnsn, opened 2026-12-26: shares B8
  #1775 by tchjhnsn, opened 2026-12-26: shares B8
  #1796 by tchjhnsn, opened 2026-12-26: changes B15:workflow-run, which the topic uses
  #1801 by tchjhnsn, opened 2026-12-26: shares B8
  #1804 by tchjhnsn, opened 2026-12-26: shares B8; changes B15:workflow-run, which the topic uses
  #1809 by tchjhnsn, opened 2026-12-26: shares B8
  #1816 by tchjhnsn, opened 2026-12-26: changes B5:idea-slot, which the topic uses
  #1826 by tchjhnsn, opened 2026-12-26: shares B8
  #1838 by tchjhnsn, opened 2026-12-26: shares B8
  #1840 by tchjhnsn, opened 2026-12-26: shares B8
  #1842 by tchjhnsn, opened 2026-12-26: shares B8
  #1851 by tchjhnsn, opened 2026-12-26: shares B8
  #1861 by tchjhnsn, opened 2026-12-26: shares B8
  #1871 by tchjhnsn, opened 2026-12-26: shares B8
  #1881 by tchjhnsn, opened 2026-12-26: shares B8
  #1882 by tchjhnsn, opened 2026-12-26: shares B8
Open work per view: B8 18
exit 0, 18 seconds
```

`diff` of the two outputs, without the line that gives the time, prints nothing.
