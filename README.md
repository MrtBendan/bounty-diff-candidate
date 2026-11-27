# bounty-diff-candidate

[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/MrtBendan/bounty-diff-candidate/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/MrtBendan/bounty-diff-candidate/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)

A dependency-free JavaScript line-diff implementation for the `makefun-diff/1` patch format. It compares the `old` and `new` text fields and returns a patch string.

## Implementation

The solver splits text into lines while retaining newline characters, removes a shared prefix and suffix from the search region, then uses a Myers shortest-edit-script algorithm on the remaining lines. It groups adjacent edits into hunks, includes surrounding context, and renders unchanged, deleted, and inserted lines with `=`, `-`, and `+` markers. When an edit choice is tied, it prefers advancing through the old text (a deletion).

The implementation is in `solve.js`. Its `run(input)` function reads `input.old` and `input.new` and returns the patch text; `makePatch(oldText, newText)` is also exported.

## Runner interface

`main.ts` is the competition runner entry point. It reads `cases.json` from `MAKEFUN_INPUT_DIR` (default `/input`), applies `run` to each case's `input` value, then writes the answers array to `MAKEFUN_OUTPUT_DIR/answers.json` (default `/output`). The input and output directories can be overridden with those environment variables.

To run the competition's local grader, use the command described in the kit's `RULES.txt` from the unpacked kit directory:

```sh
node cli/makefun.mjs grade-local --kit . --bot /path/to/bounty-diff-candidate --driver docker
```

See the [make.fun bounty page](https://make.fun/bounty/diff-speed-01-run-20261126) for the competition details.
