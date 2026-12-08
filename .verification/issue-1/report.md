# Delivery report: issue #1

**Issue:** [🏝️ Trip postcard: send greetings from your island hop](https://github.com/buistvo/island-hopper/issues/1)
**Branch:** `issue-1`
**Date:** 2026-12-08
**Final `npm run verify`:** passed (exit code 0). Full output in [`verify.log`](verify.log).

## Acceptance criteria

Test files: `tests/unit/postcard.test.ts` (unit), `tests/component/Postcard.test.tsx` (component), `tests/e2e/postcard.spec.ts` (browser). Screenshots are in [`screenshots/`](screenshots/), each at desktop size (`-desktop`) and 320 px wide (`-small-screen`).

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button for an empty trip; the button appears in My Trip with at least one stop | Met | test, runtime | Component: "offers Write my postcard only when the trip has a stop (criterion 1)". Browser: "write the postcard, see it follow the trip, and copy it" (`verify.log` line 53). Screenshots `1-empty-trip-no-button-*`, `2-button-appears-*`. |
| 2 | Nicosia, Troodos, Paphos gives exactly the example, line by line; a one-stop trip signs off **1 stop, 0 regrets.** | Met | test, runtime | Unit: "matches the example in the spec, line by line", "uses the singular sign-off and no arrow for one stop". Component: "shows the example postcard for Nicosia, Troodos, Paphos (criterion 2)", "signs off a one-stop trip in the singular (criterion 2)". Browser: clipboard text equals the example (`verify.log` line 53). Screenshot `3-postcard-open-*`. |
| 3 | An open postcard updates straight away on add, remove and reorder; it closes when the trip becomes empty | Met | test, runtime | Component: "updates straight away when stops are added, removed or reordered (criterion 3)", "closes when the last stop is removed, and stays closed afterwards (criterion 3)", "closes when the trip is reset (criterion 3)". Browser: `verify.log` line 53. Screenshot `4-postcard-follows-reorder-*`. |
| 4 | **Copy postcard** puts the text on the clipboard and announces **Postcard copied.**; on failure announces **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | Component: "copies the postcard text and announces it (criterion 4)", "tells the user what to do when copying fails (criterion 4)". Browser (real Chromium clipboard): `verify.log` lines 53 and 48; failure path "says what to do when copying fails" (line 49). Screenshot `5-postcard-copied-*`. |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | Browser: "after a reload the postcard is closed and the trip is still there" (`verify.log` line 50). Component: "is not saved between visits, but the trip is (criterion 5)" (also checks nothing but the trip is written to `localStorage`). Screenshot `7-after-reload-*`. |
| 6 | Keyboard only, or 320 px wide: the postcard can be opened and copied; buttons have clear accessible names; the postcard has a heading | Met | test, runtime | Browser: "the postcard can be opened and copied with the keyboard only" (`verify.log` line 48), "at 320 CSS pixels wide › a six-stop postcard fits, wraps and can be copied" (line 54; no horizontal scrolling, postcard inside the viewport). Component: "can be opened and copied with the keyboard, and has a heading (criterion 6)". All tests find the buttons by role and accessible name. Screenshots `*-small-screen.png`. |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | test, static | `verify.log`: lint (line 7) and type-check (line 11) with no errors; "Tests 54 passed (54)" (line 22; 39 before this change); "9 passed" browser tests (line 57; 4 before). No existing test was changed. |

### Edge cases

| Edge case | Result | Evidence type | Evidence |
| --- | --- | --- | --- |
| All six destinations fit at 320 px; long routes wrap | Met | test, runtime | Browser test at 320 px (`verify.log` line 54). Screenshot `6-six-stops-small-screen.png` shows the route wrapping over three lines. |
| Pressing **Copy postcard** twice announces the message again | Not verified (see below) | test | Component: "announces Postcard copied again on a second press (edge case)" proves the message is replaced by a new node inside the `role="status"` region on each press. |

## Decision made on an open question

The issue leaves open whether screen readers should read the emoji line. I treated it as **decoration** (`aria-hidden="true"`), because the route line directly above already names every stop, and the trip list hides the same emojis the same way. The emojis are still in the copied text. This is one attribute in `src/components/Postcard.tsx` if the answer should be the opposite.

## Files changed

- `src/lib/postcard.ts` (new): builds the postcard and its plain text from the trip's stops
- `src/components/Postcard.tsx` (new): the postcard and the **Copy postcard** button
- `src/components/TripPanel.tsx`: **Write my postcard** button (a toggle with `aria-expanded`), open state held in memory only, status message re-keyed per announcement
- `src/App.tsx`: `announce()` so a repeated status message is announced again; passes it to the trip panel
- `src/index.css`: postcard styles
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new)
- `tests/evidence/issue-1.spec.ts` (new): the evidence walkthrough
- `.verification/issue-1/`: this report, `ledger.md`, `verify.log`, `screenshots/`, `video/`

No dependencies were added and the app makes no network requests.

## Commands run

- `gh issue view 1 --json number,title,body,url`
- `git status`, `git switch -c issue-1`
- `npm run verify` (baseline, before any change: passed)
- `npm run verify > .verification/issue-1/verify.log 2>&1` (twice: the first run failed, the second passed; see the ledger)
- `npm run evidence -- tests/evidence/issue-1.spec.ts` (2 passed: desktop and small-screen)

## Not verified

- **Real screen-reader output.** No screen reader was run. That the second **Postcard copied.** is actually spoken, and how the postcard reads aloud, are inferred from the DOM (a new node in the live region; heading and labelled region), not observed.
- **Browsers other than Chromium.** All browser tests and evidence ran in Chromium on Windows only.
- **Visible focus on the new buttons.** They use the app's existing `.button` class and global `:focus-visible` rule, and no CSS overrides it, but no test or screenshot captures the focus ring.
- `transcript.md` (listed in `.verification/README.md`) is not included: it needs `/export`, which only the user can run.
