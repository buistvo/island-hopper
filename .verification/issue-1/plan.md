# Plan: issue #1, Trip postcard

## Acceptance criteria

| # | Criterion | How it's met | Proved by | Evidence type |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** with an empty trip; it appears with at least one stop | `TripPanel` renders the button only when `trip.length > 0` and the postcard isn't open | `tests/component/Postcard.test.tsx`: "shows Write my postcard only when the trip has stops" | test |
| 2 | Nicosia, Troodos, Paphos gives exactly the example; one stop gives **1 stop, 0 regrets.** | `postcardLines()` in `src/lib/postcard.ts`; `Postcard` renders one element per line | `tests/unit/postcard.test.ts` (the example, one stop); `tests/component/Postcard.test.tsx`: "writes the example postcard line by line" | test |
| 3 | An open postcard updates when stops are added, removed or reordered; it closes when the trip is empty | The postcard is derived from `trip` on every render; `App` sets `postcardOpen` to false when the trip becomes empty (remove or reset) | `tests/component/Postcard.test.tsx`: "updates straight away…", "closes when the trip becomes empty" | test |
| 4 | **Copy postcard** puts the text on the clipboard and announces **Postcard copied.**; a failure announces **Couldn't copy. Select the text and copy it yourself.** | `navigator.clipboard.writeText(formatPostcard(...))`; the live region is cleared first with `flushSync` so a repeated copy is announced again | Component tests with mocked clipboard (success, rejection, no API, repeat); `tests/e2e/postcard.spec.ts`: real clipboard read-back | test |
| 5 | After a reload the postcard is closed and the trip is still there | `postcardOpen` is plain React state, never written to `localStorage` | `tests/e2e/postcard.spec.ts`: "the postcard is closed after a reload…" | test |
| 6 | Keyboard only or 320 px: can open and copy; clear accessible names; the postcard has a heading | Native buttons; `h3` "Greetings from Cyprus!" gets focus on open; route wraps (`overflow-wrap`) | `tests/e2e/postcard.spec.ts`: keyboard-only test; 320 px test with all six stops (no horizontal scroll); `npm run evidence -- tests/evidence/issue-1.spec.ts` screenshots and video | test, runtime |
| 7 | Existing tests pass, new tests cover the postcard, `npm run verify` passes | Run verify | `.verification/issue-1/verify.log` | static |

## Files that change

- `src/lib/postcard.ts` (new): pure functions that build the postcard lines and text from a trip.
- `src/components/Postcard.tsx` (new): the postcard markup and the **Copy postcard** button.
- `src/components/TripPanel.tsx`: the **Write my postcard** button, shows `Postcard`, moves focus to its heading on open.
- `src/App.tsx`: `postcardOpen` state, the copy handler and status messages, closes the postcard when the trip becomes empty.
- `src/index.css`: postcard styles, wrapping at 320 px.
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new): tests.
- `tests/evidence/issue-1.spec.ts` (new): runtime walkthrough.

## Clarifications

| Question | Answer | Given by |
| --- | --- | --- |
| Can each criterion be tested automatically? | Yes, with the proposed plan; nothing manual | User |
| [NEEDS CLARIFICATION] Should screen readers read the emoji line? | No: hide it as decoration (`aria-hidden`); the copied text keeps the emojis | User |
| Close button or toggle? | Neither; the postcard stays open until the trip is empty or the page reloads | User |
| Postcard heading level | **Greetings from Cyprus!** as an `h3`, one level below My Trip | User |
| Repeating the copy announcement | Clear the live region, then set the message again | User |
| What happens to **Write my postcard** while the postcard is open? | It's hidden (it would do nothing), and focus moves to the postcard heading so keyboard users land on it | Agent (follows from "no toggle") |

## Risks and edge cases

- **All six stops at 320 px:** the route line wraps (`overflow-wrap: anywhere`); the e2e test checks `scrollWidth <= 320` with six stops, and the evidence shows it.
- **Pressing Copy twice announces again:** a component test checks that the status is cleared before each copy and set again afterwards.
- **No clipboard API, or a rejected write:** both show the failure message (component tests).
- **Not saved between visits:** a component test checks that `localStorage` only holds the trip; the e2e test reloads the page.
