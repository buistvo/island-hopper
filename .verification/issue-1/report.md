# Report: #1 🏝️ Trip postcard: send greetings from your island hop

Issue: https://github.com/buistvo/island-hopper/issues/1 · Branch: `issue-1`

Every result below comes from this session. `npm run verify` exited 0 (`verify.log`). Line 21: `Test Files  5 passed (5)`; line 22: `Tests  54 passed (54)`; line 56: `8 passed` (Playwright).

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button for an empty trip; it appears in My Trip with ≥1 stop | Met | test, runtime | `tests/component/Postcard.test.tsx` › "offers Write my postcard only when the trip has stops"; `screenshots/1-empty-trip-no-button-*.png`, `screenshots/1-button-appears-*.png` |
| 2 | Nicosia, Troodos, Paphos gives the example line by line; one stop gives "1 stop, 0 regrets." | Met | test, runtime | `tests/unit/postcard.test.ts` (4 tests, including "puts each part on its own line, exactly as in the example"); `Postcard.test.tsx` › "shows the example postcard line by line", "uses the singular sign-off for one stop"; `tests/e2e/postcard.spec.ts` › "copies the postcard to the real clipboard"; `screenshots/2-example-postcard-*.png` |
| 3 | An open postcard updates on add, remove or reorder, and closes when the trip is empty | Met | test, runtime | `Postcard.test.tsx` › "updates straight away when stops are added, removed or reordered", "closes when the trip becomes empty", "closes when the trip is reset"; `screenshots/3-reordered-*.png`, `screenshots/3-empty-trip-closes-*.png` |
| 4 | **Copy postcard** copies the text and says "Postcard copied."; on failure it says "Couldn't copy. Select the text and copy it yourself." | Met | test, runtime | `Postcard.test.tsx` › "copies the postcard and announces it", "announces again when copied twice", "says how to copy by hand when copying fails"; `postcard.spec.ts` › "copies the postcard to the real clipboard" (reads the real Chromium clipboard); `screenshots/4-copied-*.png` |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | `postcard.spec.ts` › "the postcard is closed after a reload but the trip remains"; `Postcard.test.tsx` › "does not save the postcard"; `screenshots/5-after-reload-*.png` |
| 6 | It can be opened and copied with only a keyboard or at 320 px; buttons have clear names; the postcard has a heading | Met | test, runtime | `postcard.spec.ts` › "the postcard can be opened and copied with the keyboard only", "at 320 CSS pixels wide › six stops fit and the postcard can be opened and copied" (`scrollWidth <= 320`); every test queries by role and name (`button` "Write my postcard" and "Copy postcard"; `heading` level 3 "Greetings from Cyprus!"); `screenshots/*-small-screen.png`, `video/write-and-copy-a-trip-postcard-{desktop,small-screen}.webm` |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | static, test | `verify.log`: lint (`eslint . --max-warnings 0`) and `tsc -b` produced no output, 54/54 unit and component tests passed, the build passed, 8/8 e2e tests passed (the 4 existing ones plus 4 new). No existing test was changed. |

Edge cases:
- **All six stops fit at 320 px, and the route wraps.** Covered by the 320 px e2e test and shown in `screenshots/edge-six-stops-small-screen.png`.
- **Copying twice announces again.** Covered by "announces again when copied twice". I also checked that this test fails when the clearing of the live region is removed.

Clarification: as the user decided, the emoji line is `aria-hidden` and the copied text keeps the emojis. The test "hides the emoji line from screen readers as decoration" covers it.

## Files changed

- `src/lib/postcard.ts` (new): the pure `writePostcard()` and `postcardText()`.
- `src/components/Postcard.tsx` (new): the postcard view and the Copy postcard action, announced through the status region.
- `src/components/TripPanel.tsx`: the Write my postcard button, the open state (not persisted, and reset when the trip becomes empty), and the postcard under the stop list.
- `src/App.tsx`: passes `setStatus` as `onAnnounce`.
- `src/index.css`: postcard styles (`overflow-wrap: anywhere`).
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new).
- `tests/evidence/issue-1.spec.ts` (new): the walkthrough.
- `.verification/issue-1/`: the plan, tasks, this report, `verify.log`, screenshots and videos.

There are no new dependencies (`package.json` is unchanged) and no network requests.

## Commands run

- `npm run verify` (baseline before the change: passed)
- `npx vitest run`, `npx playwright test` (while developing)
- `npm run evidence -- tests/evidence/issue-1.spec.ts` (2 passed: desktop and small-screen)
- `npm run verify > .verification/issue-1/verify.log 2>&1` (exit 0)

## Notes

- On Windows the system clipboard stores line breaks as CRLF, so the e2e helper `clipboardText()` changes `\r\n` to `\n` before comparing. The app itself writes `\n`, which the component test checks with `toHaveBeenCalledExactlyOnceWith(EXAMPLE)`.
- The clipboard failure path is tested with a mocked, rejecting `writeText` in the component test. It is not forced in a real browser.

## Not verified

Nothing. Every criterion has automated test evidence from this session, and the user agreed nothing needs checking by hand.
