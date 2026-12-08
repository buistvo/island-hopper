# Ledger: issue #1, Trip postcard

All on 2026-12-08, in order.

1. Read issue #1 with `gh issue view`. Seven acceptance criteria, all testable. One open question (should screen readers read the emoji line?), not blocking.
2. `git status`: clean, on `main`. Read the evidence adapter in `AGENTS.md`.
3. Baseline `npm run verify` on `main`: passed (39 unit and component tests, 4 browser tests).
4. `git switch -c issue-1`.
5. Added `src/lib/postcard.ts` and `src/components/Postcard.tsx`; wired the **Write my postcard** toggle into `TripPanel.tsx`; added `announce()` in `App.tsx` so a repeated status message is a new node in the live region; added postcard styles.
6. Decided the open question: emoji line is decorative (`aria-hidden`), still included in the copied text.
7. Added unit, component and browser tests, and the evidence walkthrough.
8. `npm run verify`, attempt 1: **failed**. Lint, type-check, 54 unit and component tests and the build passed; 2 of 9 browser tests failed. The clipboard text read back in Chromium on Windows had `\r\n` line breaks where the tests expected `\n`. The app writes `\n`; the operating system's clipboard converts it.
9. Fixed the tests' clipboard helper to normalise `\r\n` to `\n` before comparing. No app change.
10. `npm run verify`, attempt 2: **passed** (54 unit and component tests, 9 browser tests). Output saved as `verify.log`.
11. `npm run evidence -- tests/evidence/issue-1.spec.ts`: 2 passed. 14 screenshots and 2 videos saved. Looked at `3-postcard-open-desktop.png` and `6-six-stops-small-screen.png`: postcard matches the example; six-stop route wraps inside the panel at 320 px.
12. Wrote `report.md` and committed.
