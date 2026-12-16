# Plan: #1 Trip postcard

## Criteria

| # | Criterion | How it's met | Proved by | Evidence type |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button for an empty trip; it appears in My Trip with ≥1 stop | `TripPanel` renders the button only when `trip.length > 0` | `tests/component/Postcard.test.tsx` › "offers Write my postcard only when the trip has stops" | test |
| 2 | Nicosia, Troodos, Paphos gives the example postcard line by line; one stop gives "1 stop, 0 regrets." | Pure `writePostcard()` / `postcardText()` in `src/lib/postcard.ts`, rendered by `Postcard.tsx` | `tests/unit/postcard.test.ts` (all tests); `Postcard.test.tsx` › "shows the example postcard line by line", "uses the singular sign-off for one stop" | test |
| 3 | An open postcard updates on add, remove or reorder, and closes when the trip is empty | The postcard is derived from `trip` on every render; `TripPanel` resets the open state when the trip becomes empty | `Postcard.test.tsx` › "updates straight away when stops are added, removed or reordered", "closes when the trip becomes empty" | test |
| 4 | **Copy postcard** copies the text and says "Postcard copied."; on failure it says "Couldn't copy. Select the text and copy it yourself." | `navigator.clipboard.writeText` in `Postcard.tsx`; the message goes to the existing `role="status"` region via `onAnnounce`; the region is cleared first (`flushSync`) so a repeat announces again | `Postcard.test.tsx` › "copies the postcard and announces it", "announces again when copied twice", "says how to copy by hand when copying fails"; `tests/e2e/postcard.spec.ts` › "copies the postcard to the real clipboard" | test |
| 5 | After a reload the postcard is closed and the trip is still there | The open state is React state only and is never written to `localStorage` | `tests/e2e/postcard.spec.ts` › "the postcard is closed after a reload but the trip remains" | test |
| 6 | It can be opened and copied with only a keyboard or at 320 px; buttons have clear names; the postcard has a heading | Native `<button>`s with text names; an `h3` heading that gets focus when the postcard opens; the route wraps (`overflow-wrap`) | `tests/e2e/postcard.spec.ts` › "the postcard can be opened and copied with the keyboard only", "at 320 CSS pixels wide › six stops fit and the postcard can be opened and copied"; runtime: `.verification/issue-1/screenshots/`, `video/` from `tests/evidence/issue-1.spec.ts` | test, runtime |
| 7 | Existing tests pass, new tests cover the postcard, `npm run verify` passes | Run `npm run verify` | `.verification/issue-1/verify.log` | static, test |

## Files that will change

- `src/lib/postcard.ts` (new): the pure postcard text builder.
- `src/components/Postcard.tsx` (new): the postcard view and the copy action.
- `src/components/TripPanel.tsx`: adds the **Write my postcard** button and the open state, renders the postcard under the stop list, and passes the copy message up.
- `src/App.tsx`: passes `setStatus` to `TripPanel` as `onAnnounce`.
- `src/index.css`: postcard styles, with wrapping at 320 px.
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new): the tests.
- `tests/evidence/issue-1.spec.ts` (new): the runtime walkthrough.

## Clarifications (all answered by the user, 2026-12-16)

| Question | Answer |
| --- | --- |
| Should screen readers read the emoji line? (`[NEEDS CLARIFICATION]`) | No. Skip it as decoration (`aria-hidden`); the copied text keeps the emojis. |
| Inline or dialog? | Inline under the stop list. No close button and no toggle: it stays open until the trip is empty or the page reloads. |
| Heading level `h3`? | Yes. |
| Testing plan, including runtime evidence for AC6? | Approved. Nothing is verified by hand. |

## Risks and edge cases

- **All six stops at 320 px; long routes wrap.** The route uses `overflow-wrap: anywhere`. An e2e test at 320 px adds all six stops, opens the postcard and checks `scrollWidth <= 320`.
- **Copying twice announces again.** The status is cleared synchronously before each copy. A component test records the live region's changes with a `MutationObserver`.
- **The clipboard API is unavailable or rejects.** Both make the copy fail, and the failure message is shown. A component test covers a rejecting `writeText`.
- **Pressing Write my postcard when it's already open.** Focus moves to the postcard heading again; nothing toggles.
- **No new dependencies or network requests.** The change uses only React, React DOM and the browser's clipboard API.
