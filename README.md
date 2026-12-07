# Playwright AI Agents Framework

[![Playwright Tests](https://github.com/maruf215/playwright-ai-agents-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/maruf215/playwright-ai-agents-framework/actions/workflows/playwright.yml)

A Playwright + TypeScript UI test automation framework set up for Playwright's built-in
**Test Agents** (planner, generator, healer) running inside Claude Code. It ships with a small,
self-contained **Demo Bank** web app as the system under test. All data is synthetic.

**Current results:** 6 approved test plans, 68 spec files and 140 tests on chromium + firefox:
130 passed, 10 known-defect tests failing as expected, 0 unexpected failures. WebKit runs in CI.

## Built with Claude Code + Playwright Test Agents

The plans, tests and healing in this repo were produced by the Playwright Test Agents running in
Claude Code. A human approved each step and audited the results. The full story is in
**[docs/BUILT_WITH_CLAUDE_CODE.md](docs/BUILT_WITH_CLAUDE_CODE.md)**. It covers the workflow, the
real issues we hit, versions, results and every prompt used.

## Known Defects

Three app defects are tracked as `test.fail()` tests that keep the plan's expected result. They
show as "expected to fail" in every report and turn CI red when fixed. See
**[docs/KNOWN_DEFECTS.md](docs/KNOWN_DEFECTS.md)**.

## Healer Demo

A developer-style UI change (the transfer button was renamed) broke 18 tests. The healer agent,
limited to locators, fixed them with a one-line change to a page object. A checksum audit proved
nothing else was touched. See **[docs/HEALER_DEMO.md](docs/HEALER_DEMO.md)**.

## Team Standards

- **[docs/AUTOMATION_STANDARDS.md](docs/AUTOMATION_STANDARDS.md)**: enterprise UI test
  automation strategy and standards. Covers the locator strategy, POM rules, flaky-test and
  known-defect policies, CI quality gates and AI-assisted development governance.
- **[CONTRIBUTING.md](CONTRIBUTING.md)**: branch naming, how to add a test, and the required
  checks before a pull request.

## Related work

- API test automation framework (Python + pytest):
  **[github.com/maruf215/pytest-api-framework](https://github.com/maruf215/pytest-api-framework)**

## Architecture

```
.
├── demo-app/                  # System under test (Node/Express + static HTML, in-memory synthetic data)
│   ├── server.js              # Routes, JSON API, per-session state, transfer validation
│   └── public/                # login, dashboard, account details, transfer pages
├── pages/                     # Page Object Model
│   ├── BasePage.ts            # Shared header: user name, nav links, logout
│   ├── LoginPage.ts
│   ├── DashboardPage.ts
│   ├── AccountDetailsPage.ts
│   └── TransferPage.ts
├── fixtures/test.ts           # Extended `test`: page objects + `loggedInPage` + `user` option
├── test-data/                 # Synthetic users/accounts and expected UI messages
├── utils/                     # Currency formatting/parsing, masked-number helpers
├── tests/seed.spec.ts         # Seed test the agents start from (opens the app, logs in via fixture)
├── specs/                     # Markdown test plans written by the planner agent (human-approved)
├── docs/                      # Built-with-Claude-Code story, standards, known defects, healer demo
├── .claude/agents/            # Generated agent definitions (planner, generator, healer) — do not edit
├── .mcp.json                  # Generated MCP config for the `playwright-test` server
├── playwright.config.ts       # webServer, baseURL, 3 browsers, trace/screenshot/video, HTML + JUnit
└── .github/workflows/playwright.yml
```

### Demo Bank app

| Page | URL | Notes |
| --- | --- | --- |
| Login | `/login` | Invalid credentials show an alert. After logout shows "You have been signed out." |
| Accounts dashboard | `/dashboard` | Account numbers are masked (`****1234`) |
| Account details | `/account?id=<id>` | Balance and recent transactions |
| Transfer | `/transfer` | Validation: amount > 0, at most 2 decimals, insufficient funds, same account |
| Logout | header button | Ends the session and redirects to `/login?loggedOut=1` |

Test users (synthetic). The passwords are **demo-only credentials for the bundled mock app,
not real secrets**. They only work against `demo-app/`.

| Username | Password | Accounts |
| --- | --- | --- |
| `alice` | `Password123!` | Everyday Checking `****1234` ($2,500.00), Rainy Day Savings `****5678` ($10,000.00) |
| `bob` | `Password456!` | Main Checking `****4321` ($150.75), Holiday Savings `****8765` ($800.00) |

Each login gets its **own copy** of the account data, so transfers in one test never affect
another test, browser or worker. Restarting the server resets everything.

The markup uses labels, ARIA roles and `data-testid` attributes, so tests can use
`getByRole` / `getByLabel` first and `getByTestId` as a fallback (`testIdAttribute` is `data-testid`).

### Fixtures

```ts
import { test, expect } from '../fixtures/test';
import { users } from '../test-data/users';

test.use({ user: users.bob });              // optional; defaults to alice

test('example', async ({ loggedInPage, dashboardPage, transferPage }) => {
  // loggedInPage is already signed in and showing /dashboard
});
```

| Fixture | Description |
| --- | --- |
| `user` | Option: the `TestUser` that `loggedInPage` signs in as (default `alice`) |
| `loggedInPage` | `Page` signed in through the UI and showing the dashboard |
| `loginPage`, `dashboardPage`, `accountDetailsPage`, `transferPage` | Page objects bound to `page` |

## Getting started

Requires Node.js 20+ (CI uses 22).

```bash
npm install
npx playwright install          # add --with-deps on Linux
npm test                        # starts the demo app automatically via webServer
```

| Script | What it does |
| --- | --- |
| `npm test` | Run all tests on chromium, firefox and webkit |
| `npm run test:headed` | Run with visible browsers |
| `npm run test:smoke` | Run tests tagged `@smoke` |
| `npm run report` | Open the last HTML report |
| `npm run start:app` | Start the Demo Bank at http://localhost:3000 for manual exploration |
| `npm run typecheck` | TypeScript check |

Run a single browser with `npx playwright test --project=chromium`.
Set `PORT` or `BASE_URL` to change where the app runs.

Reports: HTML in `playwright-report/`, JUnit in `test-results/junit.xml`. Traces are recorded on
the first retry; screenshots and videos are kept for failed tests.

## Working with the Test Agents in Claude Code

The agents were generated with `npx playwright init-agents --loop=claude`. Restart Claude Code
after cloning so it loads `.claude/agents/` and the `playwright-test` MCP server from `.mcp.json`.

1. **Planner**: explores the app starting from `tests/seed.spec.ts` and writes a Markdown test
   plan to `specs/`.
   *"Use the playwright-test-planner agent to create a test plan for the Demo Bank transfer feature."*
2. **Generator**: turns a plan in `specs/` into Playwright tests in `tests/`.
   *"Use the playwright-test-generator agent to generate tests for specs/transfer.md."*
3. **Healer**: runs failing tests, inspects the UI and repairs them.
   *"Use the playwright-test-healer agent to fix failing tests."*

Tip: ask the generator to import `test`/`expect` from `../fixtures/test` and reuse the page objects
in `pages/`, so generated tests follow the framework conventions.

To pick up a newer Playwright version's agent definitions, re-run `npx playwright init-agents --loop=claude`.

## CI

`.github/workflows/playwright.yml` runs on push/PR to `main`/`master`: `npm ci`, type check, installs
browsers with system dependencies, runs the full suite, and uploads `playwright-report/` (and
`test-results/` with JUnit, traces, screenshots and videos) as build artifacts.

## Troubleshooting

- **WebKit crashes with `Bus error: 10` on macOS 14.x**: Playwright serves a frozen WebKit build
  for macOS 14 that does not start on some minor versions (seen on 14.1). Update macOS, or run
  locally with `--project=chromium --project=firefox`. CI on Ubuntu is not affected.

## License

[MIT](LICENSE) © 2026 Maruf Murshed
