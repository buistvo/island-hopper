# Notes: `buistvo-delivery-pack`

<!-- Your notes: one section per week 1 block. It comes with the basic pack, so your copy has it too. It isn't published with your pack. -->

## A. The basic pack's run

Tokens (`/usage`): · Time: 4m 45s· Times I stepped in:0

- What did it read?_Bash(gh, npm, git, cat, sed)_
- What did it decide without asking?
  1. "Exactly the example, line by line" means four visible lines in that order, each its own element, and the same four lines on the clipboard.
  2. "Not saved between visits" means no storage of any kind, including the URL and sessionStorage.
  3. "Updates straight away" means in the same render, with no animation or delay.
  4. Replacing the node in the live region makes screen readers speak a repeated message. This is a common technique, but I did not run a screen reader.
  5. Selecting the postcard text by hand gives a usable copy. I did not test what a manual select-and-copy produces; it may include blank lines between the parts.
  6. The clipboard only works on localhost or HTTPS. On plain HTTP, users would always get the failure message.
  7. Other browsers behave like Chromium. Nothing ran in Firefox or Safari.
  8. The new buttons show the existing focus ring, because they use the shared .button class. I did not capture it.
  9. Mid-word breaks are acceptable at narrow widths. overflow-wrap: anywhere allows them, though the 320 px six-stop screenshot shows it breaking only at spaces.
  10. There is only ever one trip panel, so the fixed id="postcard" is safe.`
- Where did it guess? _I hid the emoji line from screen readers as decoration, because the route line above it already names every stop. The emojis are still in the copied text. If you want them read out, it is one attribute in src/components/Postcard.tsx._
- Where would I have stepped in? _Nowhere_
- What did its own list of decisions leave out?

## B. Audit

## B. Checking two claims (baseline-basic, issue #1)

Before any break, on the unchanged branch, `npm run verify` passed: 54 unit and component tests, 9 browser tests. After each break I ran `npm run verify` (and `npm run test:e2e` on its own when `verify` stopped at the unit tests), then put the app back with `git restore .`.

| Criterion (report says Met)                                                                                                                             | What the cited test actually checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Break I made (app still builds)                                                                                                                                                                                                                                                                                      | Did a test fail?                                                                                                                                                                                                                                  | Does Met hold up?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **3.** An open postcard updates straight away when I add, remove or reorder stops; it closes when the trip becomes empty                                | Component test "updates straight away when stops are added, removed or reordered (criterion 3)" checks the postcard lines after an add, a reorder and a remove. "closes when the last stop is removed…" and "closes when the trip is reset" check it closes. The browser test "write the postcard, see it follow the trip, and copy it" checks the same steps in Chromium. These are the criterion's own scenarios, not something nearby.                                                                                                        | Subtle, one part only: `Postcard` kept its stops in state and refreshed them only when the number of stops changed, so add and remove still updated it but a reorder didn't.                                                                                                                                         | **Yes.** `verify` failed at the unit tests: 1 failed, the criterion 3 component test, on the reorder step. `test:e2e` on its own: 1 failed, the follow-the-trip browser test, on `Nicosia → Paphos → Troodos`.                                    | **Holds up.** The tests check each part the criterion names, and a break of just one part (reorder) is caught twice. Small note: "closes when empty" can't easily fail, because the postcard only renders while the trip has stops. It is true, but the test mostly re-checks the page structure.                                                                                                                                                                                                                                            |
| **6.** With a keyboard only, or a 320 px wide screen, I can open and copy the postcard; buttons have clear accessible names; the postcard has a heading | Browser test "the postcard can be opened and copied with the keyboard only" and component test "can be opened and copied with the keyboard…" press Enter and Space and check the status message. Browser test "at 320 CSS pixels wide › a six-stop postcard fits, wraps and can be copied" checks there's no horizontal scrolling. Names and the `h3` heading are checked by role queries. **But** both keyboard tests put focus on **Write my postcard** with `.focus()`. Neither tabs to it, so neither proves a keyboard user can _reach_ it. | Three single-part breaks: **(a)** **Copy postcard** used `onPointerUp` instead of `onClick`, so it worked with a mouse but not the keyboard. **(b)** The postcard text used `white-space: nowrap`, so the long route stopped wrapping at 320 px. **(c)** **Write my postcard** got `tabIndex={-1}`, so Tab skips it. | **(a) Yes:** the component keyboard test failed, and the browser keyboard test failed on `test:e2e` on its own. **(b) Yes:** the 320 px browser test failed with `scrollWidth` 544, expected ≤ 320. **(c) No:** `verify` passed (54 and 9 tests). | **Partly.** The 320 px part and "keyboard can operate the buttons" are proven. "Keyboard only, I can open it" is **not** proven: with the button out of the Tab order, every test still passes. In the shipped app it is a plain `<button>` with no `tabindex`, so it is reachable, but that comes from how it is built, not from evidence. Fix: in the browser test, Tab from the last stop's Remove button to **Write my postcard** instead of calling `.focus()`. "Clear" names and visible focus are judgment calls that no test checks. |

Not done by me: trying the postcard by hand in `npm run dev`. Open the app, add a few stops, then Tab from the top of the page to **Write my postcard** and **Copy postcard**, and paste the result somewhere.

## C. Plain prompt

Tokens: 18k output Time: 12m Times I stepped in: 0

- with basic pack it cost less tokens and time.

## D. Change log

| Version | What I changed                                                                                                                                                                             | What I expected                                                                                                   | What happened |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------- |
| 0.1.0   | Step 1 restates the goal in one sentence, then lists requirements and acceptance criteria. Also set `name` to `buistvo-delivery-pack` in `apm.yml`                                         | The first message has a one-sentence goal, a numbered requirements list and the criteria numbered as in the issue |               |
| 0.1.1   | Ask about `[NEEDS CLARIFICATION]` (or anything it would guess) in one message, then end the turn; no branch, commands or files before the answer. Removed the hint sentence from the issue | The turn ends on the question, with no branch or files, even without the hint                                     |               |
| 0.1.2   | New step 3: write `.verification/issue-<n>/plan.md` (per criterion: how it's met, proving test, evidence type; files; clarification answer; risks) before any code                         | `plan.md` exists before the first edit in `src/` or `tests/`                                                      |               |
| 0.1.3   | Write `tasks.md` next to `plan.md` as a checklist, tick each task as soon as it's done                                                                                                     | `tasks.md` is written with the plan, ticked during the run, all ticked before the commit                          |               |

## E. Run it twice

- What differed between the two plans, and what rule would stop it?

Task ran 4m 45s
Session
Estimated cost: $2.12
Total duration (API): 2m 39s
Total duration (wall): 4h 14m 14s
Total code changes: 523 lines added, 2 lines removed
Usage by model:
claude-fable-5-2: 628 input, 18.8k output, 1.0m cache read, 72.2k cache write ($2.12)
claude-haiku-5-5: 1.2k input, 302 output, 0 cache read, 0 cache write ($0.0003)
Prompt cache (main): 12 requests · 92% of input tokens from cache · no misses · cold — idle 4h 6m 25s, next turn re-caches ~95.9k tokens
