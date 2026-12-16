# Report: issue #1, 🏝️ Trip postcard: send greetings from your island hop

Issue: https://github.com/buistvo/island-hopper/issues/1
Branch: `issue-1`

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** with an empty trip; it appears in My Trip with at least one stop | Met | test, runtime | `tests/component/Postcard.test.tsx` › "shows Write my postcard only when the trip has stops"; `tests/e2e/postcard.spec.ts` › "writes the postcard and copies it to the clipboard" (checks the button is absent first). Screenshots `1-empty-trip-no-button-*.png`, `1-button-appears-*.png` |
| 2 | Nicosia, Troodos, Paphos gives exactly the example, line by line; one stop gives **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` › "writes the example postcard for Nicosia, Troodos and Paphos, line by line", "uses the singular sign-off for a one-stop trip"; `tests/component/Postcard.test.tsx` › "writes the example postcard line by line and moves focus to its heading", "uses the singular sign-off for a one-stop trip". Screenshot `2-example-postcard-*.png` |
| 3 | An open postcard updates straight away on add, remove and reorder; it closes when the trip becomes empty | Met | test, runtime | `tests/component/Postcard.test.tsx` › "updates straight away when stops are added, removed or reordered", "closes when the last stop is removed, and stays closed when a stop is added again", "closes when the trip is reset". Screenshots `3-postcard-updates-*.png`, `3-empty-trip-closes-postcard-*.png` |
| 4 | **Copy postcard** puts the text on the clipboard and the status says **Postcard copied.**; on failure it says **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `tests/component/Postcard.test.tsx` › "copies the postcard text and announces it", "explains what to do when copying fails", "explains what to do when there is no clipboard API", "announces the message again when Copy postcard is pressed twice"; `tests/e2e/postcard.spec.ts` › "writes the postcard and copies it to the clipboard" (reads the real clipboard back). Screenshot `4-postcard-copied-*.png` |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | `tests/e2e/postcard.spec.ts` › "the postcard is closed after a reload and the trip is still there"; `tests/component/Postcard.test.tsx` › "does not save the postcard, only the trip". Screenshot `5-after-reload-*.png` |
| 6 | Keyboard only or 320 px: can open and copy; clear accessible names; the postcard has a heading | Met | test, runtime | `tests/e2e/postcard.spec.ts` › "the postcard can be opened and copied with the keyboard only", "at 320 CSS pixels wide › a six-stop postcard fits without horizontal scrolling and can be copied". All tests find the buttons and the `h3` heading by role and accessible name. Screenshots at desktop and 320 px (`*-small-screen.png`); videos `video/write-and-copy-a-trip-postcard-{desktop,small-screen}.webm` |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | static | `verify.log`: lint and typecheck clean, `Test Files  5 passed (5)`, `Tests  55 passed (55)`, `✓ built`, e2e `8 passed (7.7s)`; exit code 0 |

Edge cases:
- **All six stops at 320 px:** covered by the 320 px e2e test (`scrollWidth <= 320`) and screenshot `6-six-stops-small-screen.png`, where the route wraps over three lines.
- **Copy pressed twice announces again:** covered by the component test above. The live region is emptied (`flushSync`) before each copy.
- **Emoji line for screen readers:** hidden as decoration (`aria-hidden`), as the user decided. The copied text keeps the emojis. Covered by the component test "hides the emoji line from screen readers as decoration".

## Files changed

- `src/lib/postcard.ts` (new): `postcardLines()` and `formatPostcard()`.
- `src/components/Postcard.tsx` (new): the postcard section, its `h3` heading and **Copy postcard**.
- `src/components/TripPanel.tsx`: **Write my postcard** button, shows the postcard, focuses its heading on open.
- `src/App.tsx`: unsaved `postcardOpen` state, the copy handler and status messages, closes the postcard when the trip becomes empty.
- `src/index.css`: postcard styles (`overflow-wrap: anywhere` so long routes wrap).
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new).
- `tests/evidence/issue-1.spec.ts` (new): runtime walkthrough.
- `.verification/issue-1/`: `plan.md`, `tasks.md`, `verify.log`, `evidence.log`, `screenshots/`, `video/`, this report.

No new dependencies. No network requests (the clipboard is a local browser API).

## Commands run

- `npm run verify` before any changes, as a baseline: passed.
- `npx vitest run tests/unit/postcard.test.ts`, `npx vitest run tests/component/Postcard.test.tsx`, `npx tsc -b`, `npx eslint src --max-warnings 0`
- `npx playwright test tests/e2e/postcard.spec.ts`. On the first run, two clipboard read-backs failed because Windows stores line breaks as `\r\n`. The e2e helper now normalises them. The app itself writes `\n`, and the component test checks the exact string.
- `npm run evidence -- tests/evidence/issue-1.spec.ts > .verification/issue-1/evidence.log`: 2 passed (desktop, small-screen).
- `npm run verify > .verification/issue-1/verify.log 2>&1`: exit 0.

## Decisions and anything not verified

- While the postcard is open, **Write my postcard** is hidden and focus moves to the postcard heading. This is my decision: it follows from the user's "no close button and no toggle".
- Nothing is left unverified. Screen-reader output was not tested with a real screen reader. The `aria-hidden` emoji line and the live-region text are checked through the DOM.

## Summary

All 7 acceptance criteria are **Met**, each with test evidence from this session. Criteria 1–6 also have screenshots and videos at desktop and 320 px, and criterion 7 is backed by `verify.log` (exit 0).
