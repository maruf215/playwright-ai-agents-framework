# Transfers Test Plan

## Application Overview

Transfer page (/transfer). Seed: tests/seed.spec.ts (alice, Checking $2,500.00 and Savings $10,000.00; options read 'Name (****NNNN) - $balance'). Validation is server-side and ordered: accounts required, same account, then amount (empty/non-numeric -> 'Enter a valid amount.'; <=0 -> 'Amount must be greater than 0.'; not matching ^\d+(\.\d{1,2})?$ -> 'Amount can have at most 2 decimal places.'; > balance -> 'Insufficient funds.'). Any error also shows banner 'Please correct the errors below.'. Success shows 'Transfer of $X complete. Reference: TRF-XXXXXX', resets the form and refreshes balances. Scenarios marked Verified live or Unverified.

The 2-decimal rule exists and was confirmed.

Observations / potential defects:
- Amount ' 5 ' (with spaces) is accepted and trimmed (Verified live).
- '1e2', '.5' and '10.' are rejected with the 2-decimal message rather than 'Enter a valid amount.' (Verified live): the message is misleading for these inputs.
- Amount equal to full balance is allowed (Verified live; savings 15.50 to 0).
- Balances do not persist across logins (in-memory per session) (Verified live).
- On validation error the selected accounts and amount stay in the form (Verified live); on success the form resets.

## Test Scenarios

### 1. Transfers

**Seed:** `tests/seed.spec.ts`

#### 1.1. Happy path: balances update on both accounts (Verified live)

**File:** `tests/transfers/happy-path.spec.ts`

**Steps:**
  1. On /transfer select Everyday Checking as from, Rainy Day Savings as to, amount 10.50, submit.
    - expect: transfer-success 'Transfer of $10.50 complete. Reference: TRF-...'
    - expect: Form resets; dropdown options show $2,489.50 and $10,010.50
    - expect: Dashboard shows same balances

#### 1.2. Amount 10.5 accepted (Verified live)

**File:** `tests/transfers/amount-one-decimal.spec.ts`

**Steps:**
  1. Transfer 10.5.
    - expect: Success for $10.50

#### 1.3. Amount 10.50 accepted (Verified live)

**File:** `tests/transfers/amount-two-decimals.spec.ts`

**Steps:**
  1. Transfer 10.50.
    - expect: Success for $10.50

#### 1.4. Amount 10.505 rejected (Verified live)

**File:** `tests/transfers/amount-three-decimals.spec.ts`

**Steps:**
  1. Enter 10.505 and submit.
    - expect: amount-error 'Amount can have at most 2 decimal places.'
    - expect: Banner shown; balances unchanged

#### 1.5. Empty amount (Verified live)

**File:** `tests/transfers/amount-empty.spec.ts`

**Steps:**
  1. Select accounts, leave amount empty, submit.
    - expect: amount-error 'Enter a valid amount.'

#### 1.6. Zero amount, 0 and 0.00 (Verified live)

**File:** `tests/transfers/amount-zero.spec.ts`

**Steps:**
  1. Submit 0, then 0.00.
    - expect: amount-error 'Amount must be greater than 0.'

#### 1.7. Negative amount (Verified live)

**File:** `tests/transfers/amount-negative.spec.ts`

**Steps:**
  1. Submit -5.
    - expect: amount-error 'Amount must be greater than 0.'

#### 1.8. Non-numeric amount (Verified live)

**File:** `tests/transfers/amount-non-numeric.spec.ts`

**Steps:**
  1. Submit 'abc'.
    - expect: amount-error 'Enter a valid amount.'

#### 1.9. Odd numeric formats 1e2, .5, 10. (Verified live)

**File:** `tests/transfers/amount-odd-formats.spec.ts`

**Steps:**
  1. Submit each value.
    - expect: Each shows 'Amount can have at most 2 decimal places.'
    - expect: No transfer occurs

#### 1.10. Whitespace around amount is trimmed (Verified live)

**File:** `tests/transfers/amount-whitespace.spec.ts`

**Steps:**
  1. Submit ' 5 '.
    - expect: Success for $5.00

#### 1.11. Insufficient funds (Verified live)

**File:** `tests/transfers/insufficient-funds.spec.ts`

**Steps:**
  1. Transfer an amount 0.01 above the from-account balance (e.g. savings 15.50 balance, enter 15.51).
    - expect: amount-error 'Insufficient funds.'
    - expect: Banner shown; balances unchanged; form values retained

#### 1.12. Transfer of the exact full balance succeeds (Verified live)

**File:** `tests/transfers/exact-balance.spec.ts`

**Steps:**
  1. Transfer an amount equal to the from-account balance.
    - expect: Success; source balance $0.00

#### 1.13. Same account rejected (Verified live)

**File:** `tests/transfers/same-account.spec.ts`

**Steps:**
  1. Select the same account for from and to, amount 5, submit.
    - expect: to-account-error 'You cannot transfer to the same account.'
    - expect: No transfer

#### 1.14. No accounts selected (Verified live)

**File:** `tests/transfers/no-accounts.spec.ts`

**Steps:**
  1. Submit with both selects on 'Select an account'.
    - expect: from-account-error 'Select an account to transfer from.'
    - expect: to-account-error 'Select an account to transfer to.'

#### 1.15. Transfer appears in account details with memo (Verified live)

**File:** `tests/transfers/memo-and-history.spec.ts`

**Steps:**
  1. Transfer 1 with memo 'Rent', open destination account.
    - expect: Transaction row shows 'Rent' and $1.00

#### 1.16. Dropdowns show masked numbers (Verified live)

**File:** `tests/transfers/dropdown-masked.spec.ts`

**Steps:**
  1. Read option text.
    - expect: Only ****1234 / ****5678 style numbers

#### 1.17. Bob transfer with his own balances (Unverified)

**File:** `tests/transfers/bob.spec.ts`

**Steps:**
  1. As bob transfer 150.76 from Main Checking.
    - expect: 'Insufficient funds.'; 150.75 succeeds
