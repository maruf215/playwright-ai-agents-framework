# Accounts Dashboard Test Plan

## Application Overview

Dashboard (/dashboard). Seed: tests/seed.spec.ts (loggedInPage signs in as alice). Alice: Everyday Checking ****1234 $2,500.00; Rainy Day Savings ****5678 $10,000.00. Bob: Main Checking ****4321 $150.75; Holiday Savings ****8765 $800.00. Scenarios marked Verified live or Unverified.

Observations / potential defects:
- Balances reset on every login (Verified live): after transfers of alice's accounts and logging out and in again, the dashboard showed $2,500.00 and $10,000.00. State is in-memory per session, so tests are isolated but balances never persist across logins. Intended for a demo, but a defect if persistence is expected.
- Dashboard data loads via API after page load, so the table is empty briefly; tests must wait for rows.

## Test Scenarios

### 1. Accounts dashboard

**Seed:** `tests/seed.spec.ts`

#### 1.1. Welcome name and header user name (Verified live for alice; bob Unverified)

**File:** `tests/dashboard/welcome.spec.ts`

**Steps:**
  1. Sign in via seed and view /dashboard.
    - expect: welcome-name 'Alice Example'
    - expect: user-name in header 'Alice Example'
    - expect: Heading 'Your accounts'

#### 1.2. Account list shows two accounts with name, type, masked number and balance (Verified live for alice)

**File:** `tests/dashboard/account-list.spec.ts`

**Steps:**
  1. Inspect account-row elements.
    - expect: 2 rows
    - expect: Everyday Checking / Checking / ****1234 / $2,500.00
    - expect: Rainy Day Savings / Savings / ****5678 / $10,000.00

#### 1.3. Bob sees only his accounts (Unverified)

**File:** `tests/dashboard/bob-accounts.spec.ts`

**Steps:**
  1. Sign in as bob.
    - expect: 2 rows: Main Checking ****4321 $150.75, Holiday Savings ****8765 $800.00
    - expect: No alice accounts

#### 1.4. Balances use USD formatting with thousands separator (Verified live)

**File:** `tests/dashboard/currency-format.spec.ts`

**Steps:**
  1. Read account-balance cells.
    - expect: '$2,500.00' and '$10,000.00'

#### 1.5. Account link opens account details (Verified live via link href /account?id=acc-1001)

**File:** `tests/dashboard/open-account.spec.ts`

**Steps:**
  1. Click 'Everyday Checking' account-link.
    - expect: URL /account?id=acc-1001
    - expect: Details page shows that account

#### 1.6. Navigation to Transfer via nav and 'Make a transfer' link (Verified live for hrefs; click-through Unverified)

**File:** `tests/dashboard/navigation.spec.ts`

**Steps:**
  1. Click nav-transfer, return, click transfer-link.
    - expect: Both go to /transfer

#### 1.7. Brand and Accounts links return to dashboard (Unverified)

**File:** `tests/dashboard/brand-link.spec.ts`

**Steps:**
  1. From /transfer click 'Demo Bank' and 'Accounts'.
    - expect: Each goes to /dashboard

#### 1.8. Balances reflect a completed transfer, then reset after re-login (Verified live)

**File:** `tests/dashboard/balance-after-transfer.spec.ts`

**Steps:**
  1. Transfer 10.50 from Checking to Savings, view dashboard, log out, log in again.
    - expect: Dashboard shows $2,489.50 and $10,010.50 after transfer
    - expect: After re-login balances are $2,500.00 and $10,000.00
