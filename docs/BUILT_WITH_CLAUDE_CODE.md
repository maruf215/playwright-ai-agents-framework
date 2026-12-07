# How This Framework Was Built with Claude Code + Playwright Test Agents

**Author:** Maruf Murshed, Test Automation Architect / Lead SDET
**Date:** December 2026

---

## 1. The framework

A Playwright + TypeScript UI test automation framework for a self-contained **Demo Bank** web app
(`demo-app/`: Node/Express with static HTML and synthetic, in-memory data). It covers login, the
accounts dashboard, account details, transfers, security and logout.

| Layer | Location | Purpose |
|---|---|---|
| Test plans | `specs/*.md` | Human-reviewed Markdown plans written by the planner agent |
| Tests | `tests/<area>/*.spec.ts` | One scenario per file, tagged `@smoke` / `@regression` |
| Fixtures | `fixtures/test.ts` | Extended `test`: page objects, `loggedInPage`, `user` option |
| Page objects | `pages/*.ts` | All locators and page actions |
| Test data | `test-data/*.ts` | Synthetic users, UI messages, API request bodies |
| Utilities | `utils/*.ts` | Currency formatting and masked-number helpers |
| Defect tracking | `docs/KNOWN_DEFECTS.md` + `test.fail()` | Known app defects stay visible in every report |
| CI | `.github/workflows/playwright.yml` | Typecheck, then chromium, firefox and WebKit on Ubuntu |

## 2. How it was built

| Item | Version / detail |
|---|---|
| Machine | MacBook Pro (Apple silicon, model Mac15,3), macOS 14.1 |
| Shell | Claude Code in the macOS Terminal (zsh) |
| Claude Code | 2.1.337 |
| Model | Claude Opus 5.5 |
| Playwright Test | 1.65.2 (`@playwright/test`) |
| Agents | `npx playwright init-agents --loop=claude`: generated `.claude/agents/` (planner, generator, healer) and `.mcp.json` (the `playwright-test` MCP server) |
| TypeScript | 7.0.2 |
| Node.js | 22.23.5 locally, 22 in CI |
| Express (demo app) | 5.3.0 |
| GitHub CLI | 2.106.1 |

After `init-agents`, Claude Code was restarted so it loaded the three agents and the
`playwright-test` MCP server.

## 3. The agent workflow

```
 planner ──► human review & approval ──► generator ──► refactor to page objects ──► healer demo ──► checksum audit
 (specs/)      (approval gate)            (tests/)       (pages/, test-data/)        (locators only)   (proves scope)
```

1. **Planner.** Explored the app from `tests/seed.spec.ts` on chromium and wrote six plans in
   `specs/` with 67 scenarios. Each scenario was labelled *Verified live* or *Unverified*. The
   plans include an *Observations / potential defects* section.
2. **Human review and approval.** I reviewed the plans and the planner's discrepancy list. I
   decided which mismatches were defects, and I approved the plans before any test code was
   written.
3. **Generator.** Ran one agent per plan file in the order I set (transfers, security, login,
   dashboard, account details, logout), one scenario at a time. It checked every *Unverified*
   scenario live while recording. Rules: import from the fixtures, use the page objects, tag
   every test, and never change an expected result to match the app.
4. **Known defects.** Three app/plan mismatches were kept with the plan's expected result. Each
   test is marked `test.fail()` with a `// Known defect: ...` comment, and all three are listed
   in `docs/KNOWN_DEFECTS.md`.
5. **Refactor to page objects.** Plain locators and literal messages in the tests were moved
   into `pages/` and `test-data/`. Examples: `AccountDetailsPage.detailsCard`,
   `transactionsTable`, `gotoWithoutId()`, `messages.account.notFound`, and
   `transferRequestBody()`, which matches the body `demo-app/server.js` reads.
6. **Healer demo.** A developer-style UI change renamed the transfer button and broke 18 tests.
   The healer was allowed to fix locators only. It changed one line in `pages/TransferPage.ts`.
   See `docs/HEALER_DEMO.md`.
7. **Checksum audit.** Every file in `pages/`, `tests/`, `fixtures/` and `test-data/` was
   checksummed before the healer ran. Afterwards I confirmed that only `pages/TransferPage.ts`
   had changed, and that the known-defect files were byte-for-byte the same.

## 4. Real-world issues and how we handled them

| Issue | What happened | How it was handled |
|---|---|---|
| **Auto-mode safety-check outage** | On the first planner run, every Playwright MCP call failed with `auto mode classifier gave no verdict (error)`. No browser checks were done and no files were written. | The agent didn't work around it. It reported "BLOCKED", read the app source instead, and returned a draft clearly marked as unchecked. I chose to retry rather than accept unchecked plans. |
| **Stalled planner browser call** | On the retry, a long `browser_run_code_unsafe` call left the planner running for about 35 minutes. I stopped it. | The planner saved the plans with each scenario labelled *Verified live* or *Unverified*. The generator then had to confirm every *Unverified* scenario live, and all of them were confirmed. |
| **WebKit crash on macOS 14.1** | Playwright's WebKit build for macOS 14 crashes with `Bus error: 10` on 14.1. | Local runs use `--project=chromium --project=firefox`. WebKit runs in CI on Ubuntu. This is documented in the README troubleshooting section. |
| **Per-call review of "Run Playwright code (unsafe)"** | `browser_run_code_unsafe` runs arbitrary code in the browser context. | It is deliberately left out of the `.claude/settings.local.json` allowlist, so every call needs my review and approval. The safer browser tools are allowlisted. |
| **Generated assertions on hidden elements** | The first suite run had 20 failures. The generator had asserted `toHaveCount(0)` on elements the app hides but keeps in the page. | Changed to `toBeHidden()` in 11 files. This kept the same meaning ("not shown"), so no expected result changed. I reviewed it via a before/after table. |
| **File edits through shell scripts** | One refactor was attempted with a shell heredoc and inline Python. | I rejected it. All file changes since then go through the Write/Edit tools, so each change shows its path and diff. |

## 5. My role

- **Architecture and requirements.** I defined the framework layout (fixtures, page objects,
  test data and specs) and the scope of every planning and generation step.
- **Plan review and approval.** I reviewed and approved the six plans and decided which
  mismatches were defects. No tests were generated before my approval.
- **Assertion integrity.** I checked that no expected result was weakened to make a test pass,
  and required a plan-vs-assertion comparison for any change.
- **Healer review.** I restricted the healer to locators, reviewed its one-line change, and
  required the checksum audit.
- **Verification.** I checked the typecheck and the suite results on chromium and firefox
  myself, and confirmed that each known-defect test fails at its own assertion.

## 6. Results

| Metric | Value |
|---|---|
| Test plans | 6 (`specs/`), 67 scenarios |
| Spec files | 68 (67 generated + `tests/seed.spec.ts`) |
| Tests run | 140 (70 per browser × chromium + firefox) |
| Passed | **130** |
| Known-defect tests (`test.fail()`, failed as expected) | **10** (5 tests × 2 browsers, 3 defects) |
| Unexpected failures | **0** |
| `@smoke` tests | 11 files |
| Healer change | 1 line, locator only |

WebKit runs in GitHub Actions on Ubuntu.

## 7. AI-assisted QA practices used here

1. **Human approval gates.** No code was written from a plan until a human approved it.
2. **Expected results come from the plan, not the app.** If the app disagrees, it's a defect to
   track, not an assertion to rewrite.
3. **Known defects stay visible.** `test.fail()` and `docs/KNOWN_DEFECTS.md` keep each defect
   in every report. The test flips to "unexpected pass" when the defect is fixed.
4. **Least privilege for agents.** The healer may fix locators only. Risky tools need a review
   on every call. All work stays inside the project folder.
5. **Verify, don't trust.** Agent reports are checked independently with diffs, checksums and
   real test runs. A subagent's claims are never treated as human approval.
6. **Incomplete work is labelled, not hidden.** Unchecked scenarios were marked *Unverified*
   until they were confirmed.

## 8. Prompts used (word for word)

### Prompt 1: framework scaffold (previous session, before the restart that loaded the agents)

```text
Only read and write files inside this project folder. Do not search or access ~/Documents
or other folders in my home directory.

Build a Playwright + TypeScript UI test automation framework in this folder, set up for
Playwright's built-in Test Agents (planner, generator, healer) with Claude Code.

1. Demo app under test: create a small self-contained "demo bank" web app in demo-app/
   (Node/Express, static HTML, synthetic data only) with: login page (2 test users), accounts
   dashboard with masked account numbers (****1234), account details page, transfer form with
   validation (amount > 0, insufficient funds error, same-account error), and logout.
   Use accessible markup (labels, roles, data-testid) so tests can use resilient locators.
2. Playwright setup: latest @playwright/test, TypeScript, playwright.config.ts with webServer
   that starts the demo app automatically, baseURL, chromium + firefox + webkit projects,
   trace on first retry, screenshots/video on failure, HTML + JUnit reporters.
3. Framework structure: pages/ (Page Object Model), fixtures/ (custom test fixtures with
   logged-in page and page objects), test-data/ (synthetic data), utils/, tests/seed.spec.ts
   (a seed test the agents start from: opens the app and logs in via the fixture).
4. Run: npx playwright init-agents --loop=claude
   so the planner, generator and healer agent definitions are created in .claude/agents/ and
   the MCP config in .mcp.json. Do not edit the generated agent files.
5. Add: package.json scripts (test, test:headed, test:smoke, report), .gitignore
   (node_modules, test-results, playwright-report, .env), a README with architecture and run
   instructions, and a GitHub Actions workflow that installs browsers and runs the suite
   with the HTML report uploaded as an artifact.
6. Install dependencies and browsers, run the seed test, and make sure it passes.

Do not write the feature tests yourself. The planner and generator agents will create them
in the next steps. When done, tell me to restart Claude Code so the agents load.
```

### Prompt 2

```text
agents
```

### Prompt 3: planning

```text
Only read and write files inside this project folder.

Use the playwright-test-planner agent to explore the Demo Bank app (start from
tests/seed.spec.ts, use the chromium project) and create Markdown test plans in specs/ for:
login, accounts dashboard, account details, transfers (happy path, amount validation,
2-decimal rule, insufficient funds, same account), security (masked account numbers,
logged-out users redirected to login), and logout.
Show me a summary of the plans and wait for my approval before generating tests.
```

### Prompt 4: retry the planner

```text
Retry the planner. Run the playwright-test-planner agent again to confirm each scenario
live in the browser and write the six plan files in specs/. Include the draft findings as
"Observations / potential defects" in the relevant plans: stale data on Back after logout,
the signed-out message showing without a real logout, and balances resetting on every login.
Show me the summary and wait for my approval.
```

### Prompt 5: generate and run

```text
Only read and write files inside this project folder.

I reviewed and approved the six plans in specs/. Use the playwright-test-generator agent to
generate tests from them, one scenario at a time, starting with transfers.md and security.md,
then login, accounts-dashboard, account-details and logout. While recording, confirm any
scenario marked "Unverified" live in the browser. If the app behaves differently from the plan,
note it instead of changing the expected result.

Generated tests must import test and expect from the fixtures in fixtures/test (use the correct
relative path for each file's folder, e.g. ../../fixtures/test from tests/transfers/) and use
the page objects in pages/. Add tags @smoke (critical happy paths) and @regression (everything).

Known defect: for the amounts '1e2', '.5' and '10.', the app shows the 2-decimal message
instead of "Enter a valid amount.". Write those tests with the correct expected message
("Enter a valid amount.") and mark them test.fail() with the comment
"Known defect: misleading validation message", so they show up in reports. Do not change the
expected result to match the app.

Then run the full suite with --project=chromium --project=firefox (WebKit runs in CI) and
report: tests per file, pass/fail counts, the known-defect tests, and any other failures with
the reason.
```

### Prompt 6: more known defects

```text
Treat the other two app/plan mismatches as known defects too: "/account with no id should
show 'Account not found.'" and "/login?loggedOut=1 opened directly should not show the
signed-out message". Keep the expected results from the plans and mark those tests
test.fail() with a "Known defect: ..." comment describing each one. List all known defects
in the final report and in docs/KNOWN_DEFECTS.md.
```

### Prompt 7: audit of test fixes

```text
List every change you made to fix the failing tests. For each one: was it a test problem
(locator, timing, test data) or did you change an expected result? If any expected result
changed, show me the plan text vs. the new assertion so I can approve it.
```

### Prompt 8: fix gaps and run the healer demo

```text
Only read and write files inside this project folder.

1. Fix the gaps: add the missing page-object methods and locators (open /account without an
   id, transactions table, details card) and "Account not found." to test-data/messages.ts.
   Refactor the tests to use them instead of plain locators. For the two API tests, use the
   real transfer request body from demo-app/server.js instead of a guessed one.
   Rerun the suite and confirm the results are unchanged (130 passed, 10 known defects).

2. Then demonstrate the healer: in demo-app, change the transfer button's label and
   data-testid (simulating a UI change by developers), run the transfer tests to show the
   failures, then use the playwright-test-healer agent to fix them. Rules: the healer may
   only fix locators, never change assertions or expected values, and must not touch the
   known-defect tests. Show me the before/after diff, rerun the full suite, and save the
   story (what broke, what the healer changed, why it's correct) to docs/HEALER_DEMO.md.
   Keep the demo-app change so the healed tests match the new UI.
```

### Prompt 9: how to edit files

```text
Don't write or modify files with shell heredocs or python/node scripts. Use the Write/Edit
tools instead so I can see the file path and the diff for each change. Keep all changes
inside this project folder. Continue with the same plan: shared transfer request body in
test-data, page-object updates, "Account not found." in messages.ts, refactor the tests,
then rerun the suite.
```

### Prompt 10: healer audit

```text
Show me every change the healer made (file, old line, new line). Confirm: only locators
changed, no expect() lines or expected values changed, and the known-defect tests were not
touched. Then rerun the full suite on chromium and firefox.
```

### Prompt 11: documentation and publishing

```text
Only read and write files inside this project folder. Use the Write/Edit tools for file
changes, not shell heredocs or scripts.

IMPORTANT – GitHub safety rule: Do NOT delete, rename, modify, archive, change the visibility
of, or push to any of my existing GitHub repositories under maruf215 (pytest-api-framework,
BlindsApplicationProject, cucumber, amazonAppAutomation, or any other). Only CREATE the new
repository playwright-ai-agents-framework. If it already exists, stop and ask me.

Create the documentation:

A) docs/BUILT_WITH_CLAUDE_CODE.md – "How This Framework Was Built with Claude Code +
   Playwright Test Agents". Author: Maruf Murshed, Test Automation Architect / Lead SDET.
   Include: framework description; how it was built (Claude Code in the macOS Terminal on my
   MacBook, Playwright Test Agents via init-agents --loop=claude, actual versions used);
   the agent workflow (planner → my review and approval of plans → generator → refactor to
   page objects → healer demo → checksum audit); real-world issues and how we handled them
   (auto-mode safety-check outage, a stalled planner browser call, WebKit crash on macOS 14.1
   moved to CI, per-call review of "Run Playwright code (unsafe)"); my role (defined
   architecture and requirements, reviewed and approved plans, audited that no expected
   results were weakened, reviewed healer changes, verified results); results (68 files,
   140 tests on chromium + firefox, 130 passed, 10 known-defect tests, 0 unexpected);
   AI-assisted QA practices; and all prompts I used, word for word, in fenced text blocks
   (Prompt 1 is pasted at the end of this message; the others are in this session).

B) docs/AUTOMATION_STANDARDS.md – "Enterprise UI Test Automation Strategy and Standards":
   purpose and principles; test strategy and pyramid; framework architecture and layers;
   coding standards; locator strategy; Page Object Model rules; fixtures and test data
   (synthetic only, no PII, secrets via env vars); tagging and execution; flaky test policy;
   CI/CD quality gates (including tsc --noEmit); known-defect policy using test.fail();
   AI-assisted test development governance (human approval gates, healer may fix locators
   only, checksum or diff audit after AI changes, approved tools only, never send production
   code, PII or secrets to unapproved AI tools); code review checklist; Definition of Done;
   reporting and metrics; onboarding; ownership and governance. Base every rule on this repo,
   with short code examples. If the code breaks a rule, fix the code or tell me first.

C) CONTRIBUTING.md – branch naming, how to add a test, required checks before a pull
   request, link to docs/AUTOMATION_STANDARDS.md.

D) README.md – add sections: "Built with Claude Code + Playwright Test Agents" (link to
   docs/BUILT_WITH_CLAUDE_CODE.md), "Known Defects" (link to docs/KNOWN_DEFECTS.md),
   "Healer Demo" (link to docs/HEALER_DEMO.md), "Team Standards" (link to
   docs/AUTOMATION_STANDARDS.md and CONTRIBUTING.md), a CI badge, and a link to my other
   repo github.com/maruf215/pytest-api-framework.

Then:
1. Run git init, check that .gitignore excludes node_modules, test-results,
   playwright-report, .env and any secrets, stage the files, and show me the staged file
   list. Wait for my OK.
2. After I confirm: commit, create the new public repo playwright-ai-agents-framework under
   maruf215 with gh, push, add the description "Playwright + TypeScript UI automation
   framework using Playwright Test Agents (planner, generator, healer) with Claude Code,
   Page Object Model, known-defect tracking, enterprise standards, and CI." and topics:
   playwright, typescript, test-automation, ai-agents, claude-code, ai-assisted-testing,
   e2e-testing, qa-strategy.
3. Watch the GitHub Actions run (all 3 browsers including WebKit on Linux), give me the URL,
   and confirm my other repos are unchanged.

Prompt 1 (used in the previous session, before the restart that loaded the agents):
[PASTE PROMPT 1 HERE]
```

*(Placeholder in the original prompt; the actual Prompt 1 text was provided in Prompt 12 and appears as Prompt 1 above.)*

### Prompt 12: approval to publish

This prompt contains a fenced block of its own, so it is wrapped in `~~~~` fences here.

~~~~text
OK.

Passwords: keep the demo users' passwords in the repo. They are synthetic, demo-only
credentials for the local mock app. Label them clearly in the README and in test-data
as "demo-only credentials for the bundled mock app, not real secrets".

License: add an MIT license with "Copyright (c) 2026 Maruf Murshed" and mention it in the
README.

Prompt 1 (from the previous session, word for word):

```text
Only read and write files inside this project folder. Do not search or access ~/Documents
or other folders in my home directory.

Build a Playwright + TypeScript UI test automation framework in this folder, set up for
Playwright's built-in Test Agents (planner, generator, healer) with Claude Code.

1. Demo app under test: create a small self-contained "demo bank" web app in demo-app/
   (Node/Express, static HTML, synthetic data only) with: login page (2 test users), accounts
   dashboard with masked account numbers (****1234), account details page, transfer form with
   validation (amount > 0, insufficient funds error, same-account error), and logout.
   Use accessible markup (labels, roles, data-testid) so tests can use resilient locators.
2. Playwright setup: latest @playwright/test, TypeScript, playwright.config.ts with webServer
   that starts the demo app automatically, baseURL, chromium + firefox + webkit projects,
   trace on first retry, screenshots/video on failure, HTML + JUnit reporters.
3. Framework structure: pages/ (Page Object Model), fixtures/ (custom test fixtures with
   logged-in page and page objects), test-data/ (synthetic data), utils/, tests/seed.spec.ts
   (a seed test the agents start from: opens the app and logs in via the fixture).
4. Run: npx playwright init-agents --loop=claude
   so the planner, generator and healer agent definitions are created in .claude/agents/ and
   the MCP config in .mcp.json. Do not edit the generated agent files.
5. Add: package.json scripts (test, test:headed, test:smoke, report), .gitignore
   (node_modules, test-results, playwright-report, .env), a README with architecture and run
   instructions, and a GitHub Actions workflow that installs browsers and runs the suite
   with the HTML report uploaded as an artifact.
6. Install dependencies and browsers, run the seed test, and make sure it passes.

Do not write the feature tests yourself. The planner and generator agents will create them
in the next steps. When done, tell me to restart Claude Code so the agents load.
```

Add Prompt 1 to docs/BUILT_WITH_CLAUDE_CODE.md, then commit, create the public repo, push,
set the description and topics, watch the CI run on all three browsers, and confirm my
other repos are unchanged.
~~~~
