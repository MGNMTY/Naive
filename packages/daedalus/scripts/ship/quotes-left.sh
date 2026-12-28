#!/usr/bin/env bash
# What of a verdict waits for the check on quotes (EE-661): OUT=<the verifier's answer> bash quotes-left.sh <base> <head> <word>
#
# `word` is PASS or QUOTES. The first line it prints is the word to use, and each line after it goes into the comment.
# The check compares only the decision records a change adds or edits. So a build record, which names the message it was
# agreed in and quotes nothing, never waits for it, and words quoted anywhere else fail, because nothing compares them. A changed
# decision record that quotes a person waits whether the verifier listed it or not. verifier-agent.yml runs main's copy. It
# only reads. When git cannot say what changed it exits with an error, and the workflow keeps what the verifier said.
set -euo pipefail

main() {
  local base head=$2 word=$3 changed path id text listed= other=
  base=$(git merge-base "$1" "$head")
  changed=$(git diff --name-only --no-renames --diff-filter=d "$base" "$head" -- docs/decisions/ | { grep -E '^docs/decisions/EE-[0-9]+\.json$' || true; })
  local ids=" " notes=()
  while IFS= read -r path; do
    [ -n "$path" ] || continue
    id=$(basename "$path" .json)
    ids+="$id "
    # In a record's JSON a quote stands as \", so a record that holds one and cites a message quotes somebody.
    text=$(git show "$head:$path")
    if [[ $text == *cmsg_* && $text == *'\"'* ]]; then
      listed=1
      [ "$word" = QUOTES ] || notes+=("- Left to the quotes check: $id quotes a message, which the verifier did not list")
    fi
  done <<<"$changed"
  while IFS= read -r path; do
    if [[ $path =~ ^(docs/decisions/)?(EE-[0-9]+)(\.json)?($|[^0-9A-Za-z]) && $ids == *" ${BASH_REMATCH[2]} "* ]]; then
      listed=1
    elif ! [[ $path =~ ^docs/master/(daedalus/)?builds/[a-z0-9-]+\.json($|[[:space:]]) ]]; then
      other=1
    fi
  done < <(printf '%s' "$OUT" | jq -r '.quoted // [] | .[] | .record | gsub("[[:cntrl:]]"; " ")')
  if [ -n "$other" ]; then echo FAIL; elif [ -n "$listed" ]; then echo QUOTES; else echo PASS; fi
  [ "${#notes[@]}" -eq 0 ] || printf '%s\n' "${notes[@]}"
}

# bash reads the whole function before it runs, so no command inside it can take the script from bash's own input.
main "$@"
