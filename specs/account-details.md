# Account Details Test Plan

## Application Overview

Account details (/account?id=<accountId>). Seed: tests/seed.spec.ts (alice). Scenarios marked Verified live or Unverified.

Observations / potential defects:
- DEFECT (Verified live): /account with no id parameter does not show 'Account not found.'. The request goes to /api/accounts/ which returns the accounts list (HTTP 200), so the page shows empty name/type, balance '$NaN', document title 'undefined - Demo Bank', and an empty transactions section. Expected: an error like 'Account not found.'.
- Another user's account id (acc-2001 as alice) correctly shows 'Account not found.' (Verified live).
- Transactions are newest first (Verified live).

## Test Scenarios

### 1. Account details

**Seed:** `tests/seed.spec.ts`

#### 1.1. Open an account from the dashboard and see details (Verified live)

**File:** `tests/account/open-details.spec.ts`

**Steps:**
  1. Click 'Rainy Day Savings' on the dashboard.
    - expect: URL /account?id=acc-1002
    - expect: account-name 'Rainy Day Savings', type 'Savings', number '****5678', balance '$10,000.00'
    - expect: Title 'Rainy Day Savings · Demo Bank'

#### 1.2. Fresh account shows empty transactions state (Unverified for the empty state; source-based)

**File:** `tests/account/no-transactions.spec.ts`

**Steps:**
  1. Open an account before any transfers.
    - expect: no-transactions shows 'No transactions yet.'
    - expect: transactions-table is hidden

#### 1.3. Transactions appear after a transfer with correct sign and description (Verified live)

**File:** `tests/account/transactions.spec.ts`

**Steps:**
  1. Transfer 10.50 from Checking to Savings, open each account.
    - expect: Checking row: reference TRF-XXXXXX, 'Transfer to ****5678', -$10.50
    - expect: Savings row: 'Transfer from ****1234', $10.50
    - expect: Date in M/D/YYYY

#### 1.4. Memo becomes the transaction description (Verified live)

**File:** `tests/account/memo.spec.ts`

**Steps:**
  1. Transfer 1 with memo 'Rent' then open the destination account.
    - expect: Row description is 'Rent'

#### 1.5. Transactions are listed newest first (Verified live)

**File:** `tests/account/order.spec.ts`

**Steps:**
  1. Make two transfers, open the account.
    - expect: Latest reference is the first row

#### 1.6. Balance on details matches dashboard after transfers (Verified live)

**File:** `tests/account/balance-consistency.spec.ts`

**Steps:**
  1. Transfer, compare details balance with dashboard balance.
    - expect: Values match

#### 1.7. Back to accounts link returns to dashboard (Unverified)

**File:** `tests/account/back-link.spec.ts`

**Steps:**
  1. Click back-to-accounts.
    - expect: URL /dashboard

#### 1.8. Unknown account id (Verified live)

**File:** `tests/account/unknown-id.spec.ts`

**Steps:**
  1. Visit /account?id=nope.
    - expect: account-error 'Account not found.'
    - expect: account-details hidden

#### 1.9. Another user's account id is not accessible (Verified live)

**File:** `tests/account/other-user.spec.ts`

**Steps:**
  1. As alice visit /account?id=acc-2001.
    - expect: 'Account not found.'

#### 1.10. Missing id parameter (Verified live, DEFECT)

**File:** `tests/account/missing-id.spec.ts`

**Steps:**
  1. Visit /account without id.
    - expect: Currently: blank name, '$NaN' balance, title 'undefined · Demo Bank', no error
    - expect: Desired: 'Account not found.' error
