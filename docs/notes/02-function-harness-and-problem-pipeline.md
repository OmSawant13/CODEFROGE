# Step 2: LeetCode-style function problems and the problem pipeline

**Goal:** let users write just a function, like on LeetCode, and add many problems without
ever shipping a wrong test.

## 1. Function harness

Before, users read stdin and printed the answer themselves. Now they write:

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        ...
```

Each problem stores a **signature**:

```js
{ functionName: 'twoSum',
  params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
  returnType: 'int[]',
  compareMode: 'unordered' }      // optional
```

### What happens on Run / Submit

```
user's code ──► harness.buildSource(language, code, signature)
                   prelude (imports, ListNode, TreeNode)
                 + user's code
                 + generated driver: read one JSON line per param → convert to native types
                                     → call Solution().twoSum(...) → print "__RL_RESULT__ <json>"
             ──► sandbox runs it (unchanged from Step 1)
             ──► parseResult(stdout): text before the LAST marker = user's own prints,
                                     JSON after it = the returned value
             ──► checker compares JSON values with the problem's compareMode
```

Test input is LeetCode's own format, one JSON value per parameter:
```
[2,7,11,15]
9
```
Trees are level-order arrays with nulls (`[3,9,20,null,null,15,7]`), linked lists are arrays,
and an empty list or tree is `[]`.

### Files
| File | What it does |
|---|---|
| `backend/src/judge/harness/types.js` | The type table (int, int[], int[][], char[][], list<list<string>>, ListNode, TreeNode, void...) and how each is spelled per language. |
| `harness/python.js`, `javascript.js`, `java.js`, `cpp.js` | Per-language driver generator + starter-code generator. Java and C++ include a tiny JSON parser because the sandbox has no libraries. |
| `harness/index.js` | `buildSource`, `starterCodes`, `parseResult`, `remapLines`. |
| `judge/checker.js` | Text comparison (classic problems) and JSON comparison with modes. |

### Details worth explaining in an interview
- **User prints still work.** The driver prints its result after a marker, last. The judge takes the *last* marker, so a user who prints a fake marker only fools themselves.
- **Error line numbers point at the user's code.** The prelude adds lines above their code, so a compiler would say "line 20". `remapLines` subtracts the prelude size, and lines inside our own driver are labelled `(judge harness)`.
- **C++ keeps its fast compile.** Line 1 is still exactly `#include <bits/stdc++.h>`, so the precompiled header from Step 1 is used.
- **In-place problems** (`returnType: 'void'`, `outputParam: 'nums'`): the driver judges the parameter after the call, like LeetCode's Sort Colors.
- **Compare modes:** `exact`, `unordered` (Two Sum, any order), `unordered-nested` (3Sum, Group Anagrams), `float` (Median of Two Sorted Arrays, tolerance 1e-5).
- **Exiting early** (`sys.exit()` before returning) is a Runtime Error with a clear message, not a confusing Wrong Answer.

## 2. Problem pipeline

```
problems/set/<slug>.js     written by hand: statement (own words), signature, examples,
                           edge cases, a seeded generator, a reference solution, hints
        │ npm run problems:build    (needs Docker)
        ▼
run the reference over every test in the sandbox → expected outputs
check each example's stated output matches the reference
        ▼
problems/build/<slug>.json  (git-ignored)
        │ npm run seed      (no Docker)
        ▼
MongoDB: problem + hidden tests (upsert by slug)
```

- **Seeded generators** (`problems/_lib.js`, mulberry32 with the slug as seed): the same tests are produced on every machine, including max-size inputs (10^5 elements) that catch O(n²) solutions.
- **Expected outputs are never typed by hand.** They come from running the reference solution, so a typo in test data is impossible. Examples written in the statement are cross-checked against the reference.
- **Statements are written in our own words**, with a link to the original on LeetCode. Copying LeetCode's statements or tests would be a copyright problem.

## 3. Two bugs found while building it

1. **Empty list/tree printed `null` instead of `[]`** in Python, JS and Java (C++ was right). Found by the integration test that runs every tricky type in all 4 languages.
2. **The orphan cleanup killed other processes' sandboxes.** On startup the API removed *every* sandbox container. A dev server restarting (nodemon reacting to the build writing JSON files) deleted the build script's containers mid-run. With several workers on one Docker host, one restarting would kill everyone's jobs. Fix: containers carry a creation timestamp label and only ones older than 10 minutes are reaped. Also added `nodemon.json` so the dev server only watches `src/`.

Also added: a retry when `docker exec` itself fails (no measurement at all). Re-running the same code on the same input is harmless, and Docker Desktop occasionally drops an exec under load.

## 4. Tests
| Command | What |
|---|---|
| `npm test` | Unit tests for checker modes, result parsing, line remapping, starter code, signature validation (plus the API tests). |
| `npm run test:sandbox` | Real Docker: 6 tricky problems (linked list, tree, in-place void, any-order groups, decimals, char grid) × 4 languages, plus prints, wrong answers, compile-error lines, Python runtime-error lines, early exit. |
| `npm run problems:build` | Every reference solution passes every test, and every example matches. |

## 5. Interview questions
- *How does a function-style judge work if programs only talk through stdin/stdout?* Generated driver per language plus a JSON wire format.
- *How do you support `print` debugging without breaking the output?* Marker line, last one wins.
- *How do you know your expected outputs are right?* They're computed by a reference solution in the same sandbox, and statement examples are cross-checked.
- *How do you catch O(n²) solutions?* Seeded generators produce max-constraint inputs; the time limit does the rest.
- *What broke when you ran multiple processes against one Docker daemon?* The startup cleanup (see section 3).
