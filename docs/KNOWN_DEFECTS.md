# Known Defects: Demo Bank

These tests keep the expected result from the approved plans in `specs/` and are marked
`test.fail()` with a `// Known defect: ...` comment. Playwright reports them as "expected to fail".
When a defect is fixed, its test starts passing unexpectedly and the run turns red. Then
remove the `test.fail()` line.

Last run: 2026-12-07, `--project=chromium --project=firefox`. Each test failed on both
browsers at the defect assertion, as expected.

| # | Defect | Expected (plan) | Actual (app) | Test(s) |
|---|--------|-----------------|--------------|---------|
| 1 | Misleading amount validation message | Amounts `1e2`, `.5`, `10.` show **"Enter a valid amount."** | Shows "Amount can have at most 2 decimal places." | `tests/transfers/amount-odd-formats.spec.ts` (3 tests) |
| 2 | Account page without an id | `/account` with no `id` shows **"Account not found."** | Blank details card, balance `$NaN`, title `undefined · Demo Bank`, `account-error` empty | `tests/account/missing-id.spec.ts` |
| 3 | Signed-out message without a logout | `/login?loggedOut=1` opened directly (no prior logout) shows **no** signed-out message | Shows "You have been signed out." (also for `?loggedOut=0`) | `tests/logout/direct-loggedout-param.spec.ts` |

Source plans: `specs/transfers.md` 1.9, `specs/account-details.md` 1.10, `specs/logout.md` 1.7.

## Other observations (not marked as defects; tests pass)

- **Back after logout:** the old URL (e.g. `/transfer`) is shown for about 150 ms, with an empty
  page, before the redirect to `/login`. No account data was seen. The pages send no
  `Cache-Control` headers. Covered by `tests/logout/back-after-logout.spec.ts`.
- **Balances reset on every login:** the app keeps state in memory per session. Covered by
  `tests/dashboard/balance-after-transfer.spec.ts` and `tests/logout/relogin.spec.ts`.
- **Amount whitespace:** `" 5 "` is trimmed and accepted
  (`tests/transfers/amount-whitespace.spec.ts`).
