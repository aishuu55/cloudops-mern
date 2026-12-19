# Code0 development log — complete after actual use

Install Code0 from https://marketplace.visualstudio.com/items?itemName=frigga.code0 and open the CloudOps folder. Review its suggested changes before accepting. Make a Git commit before experimenting, and another small commit after each verified change.

These are **suggested activities, not completed work**. Choose 3–5. Record what you actually did; if the extension only reviewed code, explain the review accurately.

| Activity | Suggested Code0 request | Independent verification |
|---|---|---|
| Validation | Review domain.js and find a missing edge case; propose a new test | Run npm test, compare invalid and valid inputs |
| API ownership | Review app.js for data isolation and propose improvements | Run smoke test against development DB |
| Error UI | Improve the frontend network-error state without hiding errors | Stop backend and confirm the UI reports connection failure |
| Responsive layout | Review CSS at narrow widths and fix a specific layout issue | Test in browser DevTools at mobile and desktop sizes |
| Activity history | Review change tracking and suggest test improvements | Change incident status, reload and inspect history |

For each activity record:

- Date:
- File / task:
- Exact Code0 prompt or action:
- What Code0 suggested:
- What I changed (or why I rejected the suggestion):
- Independent verification (commands, observations, screenshot or commit):
- Actual outcome:

Summarize the genuine completed entries in README.md in your own words. Do not claim that the initial project was written using Code0.
