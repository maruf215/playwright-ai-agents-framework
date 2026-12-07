# Healer Demo: a UI change breaks the transfer tests

Date: 2026-12-07. Agent: `playwright-test-healer`.

## 1. The UI change (simulating a developer change)

`demo-app/public/transfer.html`: the submit button was renamed, both its label and its test id:

```diff
-        <button type="submit" data-testid="transfer-submit">Transfer</button>
+        <button type="submit" data-testid="send-money-submit">Send money</button>
```

This change is kept, so the app now has the new UI.

## 2. What broke

The tests reach this button only through the page object `pages/TransferPage.ts`:

```ts
this.submitButton = page.getByRole('button', { name: 'Transfer' });
```

`npx playwright test tests/transfers --project=chromium` had **18 failed, 1 passed**. Every failure
timed out after 30 s with the same error:

```
Error: locator.click: Test timeout of 30000ms exceeded.
  - waiting for getByRole('button', { name: 'Transfer' })
  at pages/TransferPage.ts:63   await this.submitButton.click();
```

- `dropdown-masked.spec.ts` was the only test still passing. It never submits the form.
- The 3 known-defect tests in `amount-odd-formats.spec.ts` also failed, but for the wrong
  reason. They timed out on the button instead of failing at their amount-error assertion. So the
  UI change also made the known-defect checks useless until it was healed.

## 3. Rules given to the healer

1. Fix locators only. Change no `expect()` line, expected value, test data, message, step, tag or
   `test.fail()`.
2. Do not edit `demo-app/` (the new UI is correct), `test-data/`, `fixtures/` or `specs/`.
3. Do not touch the known-defect test files (`tests/transfers/amount-odd-formats.spec.ts`,
   `tests/account/missing-id.spec.ts`, `tests/logout/direct-loggedout-param.spec.ts`).
4. Fix the locator at its source (the page object). Prefer role and accessible name.
5. No `skip`/`fixme`, and no added waits or timeouts.

## 4. What the healer changed

One line in one file:

```diff
 // pages/TransferPage.ts:32
-    this.submitButton = page.getByRole('button', { name: 'Transfer' });
+    this.submitButton = page.getByRole('button', { name: 'Send money' });
```

**Independent check:** I took checksums of every file under `pages/`, `tests/`, `fixtures/` and
`test-data/` before the healer ran. Afterwards, `pages/TransferPage.ts` was the only file modified
since the UI change. No file under `tests/`, `fixtures/`, `test-data/`, `specs/` or `demo-app/`
changed. The three known-defect files have the same checksums as before healing.

## 5. Why the fix is correct

- **The new name is the button's real name.** "Send money" is the accessible name of the new
  `<button type="submit">`.
- **It can't hit the wrong element.** The page has no other button with that name. The nav "Transfer" is a link, and
  the only other button is "Log out".
- **It keeps the page object's style.** It is still a user-facing role and name locator, like the
  others. It did not switch to the new `data-testid`. If the label changes again, the test should
  break, because users see the label.
- **One fix covers every test.** The fix is in the page object, so all transfer tests are healed
  at once.
- **Nothing was weakened.** No assertion or expected value changed. The tests check the same
  behaviour as before.

## 6. Results after healing

| Run | Result |
|---|---|
| `tests/transfers` (chromium) | 19 passed; the 3 known-defect tests failed as expected |
| Full suite (chromium and firefox) | **140 passed**; 10 of them are known-defect tests that failed as expected (see `docs/KNOWN_DEFECTS.md`) |

The known-defect tests fail at their real assertion again. For example:
`Expected: "Enter a valid amount." / Received: "Amount can have at most 2 decimal places."`

## Note

The healer did not take a browser snapshot. It confirmed the new button from
`demo-app/public/transfer.html` and then re-ran the tests. The passing runs on both browsers show
that the locator works on the live page.
