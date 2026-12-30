#!/usr/bin/env bash
# What the nightly run does with the answer of check-document-sources.ts (EE-783): one GitHub issue holds what fails and what was not opened.
#   nightly-document-sources.sh <file with what the check printed> <owner/repo> <address of the run>
# With nothing left to name it closes the issue. It fails when the check printed no finding and no result at all.
set -euo pipefail
said=$1 repo=$2 run=$3
label=document-sources
if ! grep -qE '^(pass|FAIL|NOT OPENED HERE)  ' "$said"; then
  echo "the sources check printed no result, so nothing is reported" >&2
  exit 1
fi
failed=$(grep -E '^FAIL  ' "$said" || true)
closed=$(grep -E '^NOT OPENED HERE  ' "$said" | sed -E 's/\. It does not count as checked\..*$//' || true)
count() { if [ -z "$1" ]; then echo 0; else wc -l <<<"$1" | tr -d ' '; fi; }
open=$(gh issue list --repo "$repo" --label "$label" --state open --limit 1 --json number --jq '.[0].number // empty')
if [ -z "$failed$closed" ]; then
  if [ -n "$open" ]; then gh issue close "$open" --repo "$repo" --comment "Nothing fails, and every source that is not left to a person was opened: $run"; fi
  echo "nothing to report"
  exit 0
fi
body=$(mktemp)
trap 'rm -f "$body"' EXIT
{
  echo "The nightly run opened the documents that the registers cite: $run"
  echo
  echo "## Fails: $(count "$failed")"
  echo "The source is gone, damaged, or lacks a heading noted from it, or an entry is wrong. Correct the source or the contents."
  if [ -n "$failed" ]; then printf '\n```\n%s\n```\n' "$(cut -c1-300 <<<"$failed" | head -n 80)"; fi
  echo
  echo "## Not opened: $(count "$closed")"
  echo "The site gave this machine no answer or refused it. A source that stands here night after night needs another one in its place."
  if [ -n "$closed" ]; then printf '\n```\n%s\n```\n' "$(cut -c1-300 <<<"$closed" | head -n 80)"; fi
  echo
  echo "At most 80 lines of each are shown. The run holds them all."
} >"$body"
title="Document sources: $(count "$failed") fail, $(count "$closed") not opened"
if [ -n "$open" ]; then
  gh issue edit "$open" --repo "$repo" --title "$title" --body-file "$body"
else
  gh label create "$label" --repo "$repo" --force --description "What the nightly run found of the documents the registers cite"
  gh issue create --repo "$repo" --title "$title" --label "$label" --body-file "$body"
fi
