# Enterprise UI Test Automation Strategy and Standards

**Owner:** Maruf Murshed, Test Automation Architect / Lead SDET
**Applies to:** this repository (`playwright-ai-agents-framework`) and any framework built from it.

Each rule below is taken from how this repository already works. The words **MUST**, **SHOULD**
and **MAY** carry their usual meanings.

---

## 1. Purpose and principles

These standards give fast, trustworthy and maintainable UI automation that the whole team can read
and that AI agents can extend safely.

1. **Tests are specifications.** Expected results come from approved plans (`specs/`), not from
   whatever the app currently does.
2. **Readable over clever.** Each test tells the plan's story in steps a reviewer can follow.
3. **Isolated and deterministic.** Each test logs in fresh and owns its data, with no order
   dependencies and no fixed sleeps.
4. **Defects stay visible.** A failing expectation is never deleted or weakened. It becomes a
   tracked known defect (§12).
5. **Humans approve, AI assists.** Agents plan, generate and heal. Humans approve plans, review
   changes and own the results (§13).

## 2. Test strategy and pyramid

```
            ▲  UI end-to-end (this repo)  – critical user journeys, cross-browser
           ▲▲▲ API / contract              – validation rules, auth (separate API framework)
         ▲▲▲▲▲ Unit / component            – owned by the app developers
```

- **UI tests here** cover user journeys and what users see: login, dashboard, account details,
  transfers, security (masking, redirects) and logout.
- **Combinatorial validation SHOULD be pushed down** to API tests. An example is every invalid
  amount format. UI tests keep one representative case per rule.
- **Thin API calls MAY be used inside UI tests** for security checks, such as a 401 without a
  session. They must use shared request builders:

```ts
// tests/security/api-401.spec.ts
const transfer = await page.request.post('/api/transfers', {
  data: transferRequestBody(checking.id, savings.id),
});
expect(transfer.status()).toBe(401);
```

## 3. Framework architecture and layers

| Layer | Location | May depend on | Must not |
|---|---|---|---|
| Plans | `specs/*.md` | n/a | contain code |
| Tests | `tests/<area>/*.spec.ts` | fixtures, test-data, page objects | define locators for elements a page object should own |
| Fixtures | `fixtures/test.ts` | pages, test-data | contain assertions about features |
| Page objects | `pages/*.ts` | `@playwright/test` | contain `expect()` |
| Test data | `test-data/*.ts` | n/a | contain real or production data |
| Utilities | `utils/*.ts` | n/a | depend on pages or tests |
| System under test | `demo-app/` | n/a | be changed to make a test pass (except deliberate demos) |

## 4. Coding standards

- **TypeScript strict mode.** `npx tsc --noEmit` (`npm run typecheck`) MUST pass.
- **One scenario per file.** Name files in kebab-case after the scenario, under the plan's area
  folder, e.g. `tests/transfers/insufficient-funds.spec.ts`.
- **Header comments.** Every generated test starts with `// spec: <plan>` and
  `// seed: tests/seed.spec.ts`.
- **Suite and test names.** Use the plan area as the `describe` name and the scenario title as
  the test name.
- **Number the plan steps** as comments (`// 1. ...`) so a reviewer can trace the test back to
  the plan.
- **Banned in committed code:** `waitForTimeout`, `test.only`, `page.pause()`, and
  `test.skip`/`fixme` without a linked issue. `forbidOnly` is on in CI.
- **Web-first assertions only.** Use `await expect(locator).toHaveText(...)`, never
  `expect(await locator.textContent())`.

```ts
// tests/transfers/insufficient-funds.spec.ts
test.describe('Transfers', () => {
  test('Insufficient funds', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Transfer more than the checking balance.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '2500.01' });
    await expect(transferPage.amountError).toHaveText(messages.transfer.insufficientFunds);
    await expect(transferPage.successMessage).toBeHidden();
  });
});
```

## 5. Locator strategy

Use these in order of preference. `testIdAttribute` is `data-testid`.

1. **`getByRole` with an accessible name:** `page.getByRole('button', { name: 'Send money' })`
2. **`getByLabel` for form fields:** `page.getByLabel('Amount (USD)')`
3. **`getByTestId`** for elements with no stable role or name: `page.getByTestId('amount-error')`
4. **CSS or XPath** only with a comment explaining why. There are none in this repo.

Other rules:
- **Scope to a container.** Write `details.getByTestId('account-number')` rather than relying on
  global uniqueness.
- **Hidden elements.** For elements the app hides but keeps in the page, assert
  `toBeHidden()`, not `toHaveCount(0)`. (This was 20 real failures in our first run.)
- **Tests may chain from page-object locators.** For example,
  `accountDetailsPage.transactionRows.first().getByRole('cell')` is allowed. A test must not
  create a top-level locator for an element that belongs in a page object.

## 6. Page Object Model rules

- **One class per page,** extending `BasePage`. Shared header and navigation (`brandLink`,
  `userName`, `logoutButton`, nav links) live in `BasePage`.
- **Locators are `readonly` fields** set in the constructor. Actions are `async` methods named
  for what the user does.
- **No `expect()` in page objects.** Waits that make an action reliable are allowed:

```ts
// pages/TransferPage.ts
async goto(): Promise<void> {
  await this.page.goto('/transfer');
  // Options are loaded asynchronously; wait until accounts are present.
  await this.fromSelect.locator('option').nth(1).waitFor({ state: 'attached' });
}
```

- **Fix a locator in one place.** When the UI changes, fix the page object, not each test. The
  healer demo fixed 18 tests with one line (`docs/HEALER_DEMO.md`).

## 7. Fixtures and test data

- **Imports.** Tests MUST import `test` and `expect` from `fixtures/test` at the correct relative
  path, never from `@playwright/test`.
- **Logged-in tests** use `loggedInPage`. **Logged-out tests** use plain `page`. Switch users per
  file with `test.use({ user: users.bob })`.
- **Synthetic data only.** No PII, no real account numbers, no production data. Masked numbers
  and balances come from `test-data/users.ts`.
- **UI text comes from `test-data/messages.ts`.** No literal UI messages in tests:

```ts
await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
```

- **API bodies come from builders** in `test-data/api.ts` that match the server contract.
- **Secrets come from environment variables.** Real-environment credentials, tokens and URLs MUST
  be read from `process.env` (see `BASE_URL`/`PORT` in `playwright.config.ts`) and kept in an
  untracked `.env`.
  - **Exception:** the synthetic demo-app passwords in `test-data/users.ts` only work against
    the bundled local app and are not secrets.
  - Never commit `.env`, keys or credential files. `.gitignore` enforces this.

## 8. Tagging and execution

| Tag | Meaning | Rule |
|---|---|---|
| `@regression` | Everything | MUST be on every test |
| `@smoke` | Critical happy paths (valid login, dashboard, happy-path transfer, masking, logged-out redirect, logout) | Keep it small (11 files today) and fast |

```ts
test('Happy path: balances update on both accounts', { tag: ['@smoke', '@regression'] }, async (...) => {});
```

| Command | Use |
|---|---|
| `npm run test:smoke` | Quick check before a push |
| `npx playwright test --project=chromium --project=firefox` | Local full run (WebKit crashes on macOS 14.1; see README) |
| `npm test` | All 3 browsers. Runs in CI. |

## 9. Flaky test policy

- **Retries:** 0 locally and 2 in CI (`playwright.config.ts`). Traces are captured on the first
  retry. Screenshots and video are kept on failure.
- **Definition:** a test that passes only on retry is flaky, and Playwright reports it as such.
  Flaky is a defect in the test or the app, never "green".
- **Process:**
  1. Open an issue with the trace.
  2. Fix the root cause within 5 working days: a locator, a missing web-first wait, or data
     isolation.
  3. If it can't be fixed in time, quarantine it with `test.fixme()` and the issue link, with
     owner approval. Quarantined tests are reviewed every sprint.
- **Never fix flakiness** by adding `waitForTimeout`, raising global timeouts, or weakening
  assertions.

## 10. CI/CD quality gates

`.github/workflows/playwright.yml` runs on every push and pull request to `main`/`master`.

1. **`npm ci`:** a reproducible install from the lockfile.
2. **`npm run typecheck` (`tsc --noEmit`):** any type error fails the build before tests run.
3. **`npm test`:** chromium, firefox and WebKit on Ubuntu, with `forbidOnly` and 2 retries.
4. **Artifacts:** the HTML report, JUnit XML, traces, screenshots and videos are kept for 30 days.

A pull request merges only when all checks are green. "Green" includes known-defect tests that
failed as expected. An unexpected pass of a `test.fail()` test turns the build red on purpose
(§12).

## 11. Reporting

- **HTML report:** `playwright-report/` (`npm run report`).
- **JUnit:** `test-results/junit.xml`, for CI dashboards.
- **Known defects:** listed in `docs/KNOWN_DEFECTS.md`. They show as "expected to fail" in
  reports.

## 12. Known-defect policy (`test.fail()`)

When the app disagrees with an approved plan:

1. **Keep the plan's expected result.** Never change the assertion to match the app.
2. **Mark the test** with `test.fail()` as its first line, followed by a
   `// Known defect: <description>` comment.
3. **Add a `// NOTE: app currently ...` comment** at the failing assertion.
4. **Add a row to `docs/KNOWN_DEFECTS.md`** with the expected result, the actual result, the test
   file, and the plan reference.
5. **Check that the test fails at the defect assertion,** not earlier, for example on a timeout.
6. **When the defect is fixed,** the test passes unexpectedly and CI goes red. Remove
   `test.fail()` and the KNOWN_DEFECTS row in the same pull request.

```ts
// tests/account/missing-id.spec.ts
test('Missing id parameter', { tag: ['@regression'] }, async ({ loggedInPage, accountDetailsPage }) => {
  test.fail(); // Known defect: /account without an id shows a blank page with "$NaN" balance ...
  await accountDetailsPage.gotoWithoutId();
  await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
});
```

## 13. AI-assisted test development governance

| Rule | How it is applied in this repo |
|---|---|
| **Human approval gates** | Planner output (`specs/`) is reviewed and approved before the generator runs. Any change to an expected result needs a plan-vs-assertion comparison and explicit approval. |
| **Generator scope** | Must use the fixtures, page objects and test data. Must not change a plan's expected result. Records mismatches as NOTE comments or known defects. |
| **Healer scope: locators only** | The healer may change locators in page objects. It may not change any `expect()`, expected value, test data, `test.fail()`, the app, or known-defect files. |
| **Audit after every AI change** | Take a checksum (or `git diff`) of `pages/`, `tests/`, `fixtures/` and `test-data/` before the agent runs. Afterwards, list every changed file and check each change against the agent's scope. |
| **Verify agent claims** | Re-run the suite yourself. An agent report is evidence to check, not approval. |
| **Approved tools only** | Use the Playwright Test Agents (`init-agents --loop=claude`) and Claude Code with project-scoped permissions. Risky tools, such as running arbitrary browser code (`browser_run_code_unsafe`), need per-call human review. |
| **Data protection** | Never send production code, PII, customer data, secrets or internal URLs to unapproved AI tools. Agents run against synthetic data and local or test environments only. |
| **File changes are reviewable** | AI file edits go through diff-producing tools, not opaque shell scripts. |
| **Attribution** | AI-assisted commits carry a `Co-Authored-By` trailer. |

## 14. Code review checklist

- [ ] Traces to a plan scenario (`// spec:` header, step comments).
- [ ] Imports `test`/`expect` from `fixtures/test`, with the correct relative path.
- [ ] No new locators in tests that belong in a page object. No CSS/XPath without a reason.
- [ ] UI text from `messages`, data from `users`, API bodies from `test-data/api.ts`.
- [ ] Tagged `@regression`, plus `@smoke` only if it is a critical happy path.
- [ ] Web-first assertions; no `waitForTimeout`, `.only` or unexplained `.skip`.
- [ ] Hidden elements asserted with `toBeHidden()`.
- [ ] No expected result weakened. Any mismatch is a known defect with `test.fail()` and a
      KNOWN_DEFECTS row.
- [ ] For AI-generated or healed changes: an audit list of changed files is attached and matches
      the agent's scope.
- [ ] `npm run typecheck` passes. Tests pass locally on chromium and firefox.

## 15. Definition of Done (for a test)

A test is done when:
1. Its plan scenario is approved.
2. It follows this document and the checklist.
3. It passes three consecutive local runs on chromium and firefox, or fails as expected if it is
   a known defect.
4. It is green in CI on all three browsers.
5. It is reviewed and merged.
6. `docs/KNOWN_DEFECTS.md` is updated if relevant.

## 16. Reporting and metrics

| Metric | Source | Target |
|---|---|---|
| Pass rate (excluding known defects) | HTML/JUnit report | 100% |
| Unexpected failures | CI | 0 on `main` |
| Flaky tests | Playwright "flaky" status | 0; each one has an open issue |
| Known defects open | `docs/KNOWN_DEFECTS.md` | Trending down; each linked to an app ticket |
| Smoke runtime | CI timing | Under 1 minute |
| Plan coverage | `specs/` scenarios vs. tests | 100% of approved scenarios automated |

Current baseline: 140 tests on chromium and firefox, with 130 passed, 10 known-defect tests and
0 unexpected failures.

## 17. Onboarding

1. Read `README.md`, this document and `CONTRIBUTING.md`.
2. Run `npm install`, `npx playwright install`, then `npm run test:smoke`.
3. Read `tests/seed.spec.ts`, `fixtures/test.ts` and one page object.
4. Walk through one plan in `specs/` and its tests, and one known-defect test.
5. Read `docs/HEALER_DEMO.md` to see the AI governance rules in practice.
6. First task: automate one approved scenario through a reviewed pull request.

## 18. Ownership and governance

| Area | Owner |
|---|---|
| Standards, architecture, AI governance | Test Automation Architect |
| Page objects, fixtures, CI | SDET team (code owners) |
| Test plans (`specs/`) | QA and product, approved by the test architect |
| Known-defect triage | QA lead and the owning dev team |

- **Changes to this document:** by pull request, approved by the test architect.
- **Review cycle:** every quarter, and after any Playwright major version upgrade or agent
  definition refresh (`npx playwright init-agents --loop=claude`).
