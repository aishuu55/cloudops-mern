# Verification checklist

## Local setup verification

Verified on Windows, 19 December 2026. npm audit reported zero vulnerabilities after upgrading Mongoose to 9.13.6 and the MongoDB driver to 7.9.1. All nine automated tests passed, including queue search, combined filters, sorting, counts and activity ordering. Vite built the production client successfully. All 18 HTTP checks passed against local MongoDB 8.3.16, including a separate read of the updated incident and history. Database restart recovery and a full browser workflow were not tested.

## Earlier fixture verification (19 December 2026)

- PASS: npm install and React production build.
- PASS: six automated domain tests.
- PASS: browser fixture checks for sign-in, loading/list, details drawer, severity filter, text search, create, and no page-level overflow at 375px. These checks intercepted API calls and used synthetic responses; they did not verify database persistence.
- NOT RUN: live MongoDB/API smoke checks. MongoDB startup failed in the restricted execution environment. Run the smoke script with your own development database before submission.

## Automated
- Run `npm test` for validation and change detection.
- Run `npm run build` for the production frontend build.
- Run `node server/scripts/smoke.js` with the API connected to a disposable MongoDB database.
- Record the actual terminal output and date. Do not mark checks as passed until performed.

## Manual end-to-end checks
| Workflow | Expected result | Your result |
|---|---|---|
| Register with new email | Dashboard opens; account persists | Pending |
| Sign out, then login | Dashboard shows existing incidents | Pending |
| Create a critical incident | Queue and counts update | Pending |
| Edit severity and status | Changed values and activity event appear | Pending |
| Reload | Data persists in MongoDB | Pending |
| Search/filter/sort | Matching incidents shown, clear filters restores list | Pending |
| Delete and confirm | Incident disappears and remains absent after reload | Pending |
| Create a second account | First account's incidents are not visible | Pending |
| Stop API and refresh | Helpful error, retry available | Pending |
| Mobile width 375px | Queue scrolls horizontally, no page-level overflow | Pending |

Use only synthetic data in screenshots. The final reviewer must verify the application against MongoDB, not a frontend mock.
