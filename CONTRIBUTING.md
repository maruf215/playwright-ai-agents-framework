# Contributing

Read [docs/AUTOMATION_STANDARDS.md](docs/AUTOMATION_STANDARDS.md) first. This file covers the
workflow; the standards file covers the rules.

## Branch naming

```
<type>/<short-kebab-description>
```

| Type | Use for | Example |
|---|---|---|
| `test/` | New or changed tests | `test/transfer-memo-length` |
| `fix/` | Fixing a broken or flaky test, locator or fixture | `fix/transfer-submit-locator` |
| `feat/` | Framework features (fixtures, page objects, utils, CI) | `feat/api-request-builders` |
| `docs/` | Documentation only | `docs/known-defects-update` |
| `chore/` | Dependencies, config, tooling | `chore/playwright-upgrade` |

Never push directly to `main`.

## How to add a test

1. **Plan first.** Add or update the scenario in the relevant `specs/<area>.md`, either by hand
   or with the `playwright-test-planner` agent. Get the plan approved.
2. **Generate or write the test** in `tests/<area>/<scenario-name>.spec.ts`:

   ```ts
   // spec: specs/transfers.md
   // seed: tests/seed.spec.ts
   import { test, expect } from '../../fixtures/test';
   import { users } from '../../test-data/users';
   import { messages } from '../../test-data/messages';

   const [checking, savings] = users.alice.accounts;

   test.describe('Transfers', () => {
     test('Same account rejected', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
       // 1. Select the same account for from and to, then submit.
       await transferPage.goto();
       await transferPage.transfer({ from: checking.name, to: checking.name, amount: '10' });
       await expect(transferPage.toError).toHaveText(messages.transfer.sameAccount);
     });
   });
   ```

3. **Put new locators in the page object** (`pages/`), new UI text in
   `test-data/messages.ts`, and new data in `test-data/`.
4. **Tag it.** `@regression` always; `@smoke` only for critical happy paths.
5. **If the app disagrees with the plan,** keep the expected result. Mark the test
   `test.fail(); // Known defect: ...` and add it to
   [docs/KNOWN_DEFECTS.md](docs/KNOWN_DEFECTS.md).
6. **If an AI agent generated or healed code,** attach the list of changed files to the pull
   request and confirm the changes are within the agent's scope (standards §13).

## Required checks before opening a pull request

```bash
npm run typecheck                                              # tsc --noEmit, must be clean
npx playwright test --project=chromium --project=firefox      # full suite, 0 unexpected failures
npx playwright test <your files> --repeat-each=3 --project=chromium   # new tests are stable
```

- [ ] Typecheck passes.
- [ ] Full suite has 0 unexpected failures; known-defect tests show as "expected to fail".
- [ ] The code review checklist in the standards (§14) is satisfied.
- [ ] No `.only`, `waitForTimeout`, secrets, `.env` files or real or customer data in the diff.
- [ ] `docs/KNOWN_DEFECTS.md` is updated if a known defect was added or fixed.

CI (`.github/workflows/playwright.yml`) repeats the typecheck and runs all three browsers,
including WebKit. A pull request merges only when CI is green and a code owner has approved it.
