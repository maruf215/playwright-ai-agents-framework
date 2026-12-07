# Logout Test Plan

## Application Overview

Logout via the header 'Log out' button (logout-button). Seed: tests/seed.spec.ts (alice). Scenarios marked Verified live or Unverified.

Observations / potential defects:
- Back after logout (Verified live, partially): after dashboard -> transfer -> logout, pressing Back showed URL /transfer for the first sample with the header user-name empty and the transfer form not visible, then within about 150 ms the URL was /login. No protected data was observed, but a brief flash of the protected URL was seen and sampling was coarse, so a flash of cached content cannot be fully excluded. No Cache-Control headers exist in the source (Unverified).
- DEFECT (Verified live): /login?loggedOut=1 opened directly (never logged in) shows 'You have been signed out.'. The message is driven only by the query string. Also /login?loggedOut=0 shows it (any non-empty value); /login?loggedOut= (empty) and plain /login do not.
- After logging out and in again, balances return to seed values (Verified live).

## Test Scenarios

### 1. Logout

**Seed:** `tests/seed.spec.ts`

#### 1.1. Logout from the transfer page (Verified live)

**File:** `tests/logout/logout.spec.ts`

**Steps:**
  1. Sign in via seed, go to /transfer, click logout-button.
    - expect: URL /login?loggedOut=1
    - expect: logout-message 'You have been signed out.' visible

#### 1.2. Logout from dashboard and from account details (Unverified)

**File:** `tests/logout/logout-other-pages.spec.ts`

**Steps:**
  1. Click logout-button on each page.
    - expect: Same redirect and message

#### 1.3. Session cookie is cleared (Verified live)

**File:** `tests/logout/cookie-cleared.spec.ts`

**Steps:**
  1. After logout read context cookies.
    - expect: No sid cookie (0 cookies)

#### 1.4. Protected URLs after logout redirect to login (Verified live)

**File:** `tests/logout/protected-after-logout.spec.ts`

**Steps:**
  1. Visit /dashboard, /transfer, /account?id=acc-1001, /.
    - expect: Each ends at /login

#### 1.5. API rejected after logout (Verified live)

**File:** `tests/logout/api-after-logout.spec.ts`

**Steps:**
  1. Fetch /api/accounts, /api/me and POST /api/transfers.
    - expect: 401 each

#### 1.6. Browser Back after logout lands on login (Verified live, see observation)

**File:** `tests/logout/back-after-logout.spec.ts`

**Steps:**
  1. Navigate dashboard -> transfer -> logout, then go back.
    - expect: Final URL is /login
    - expect: No account data or user name visible after redirect

#### 1.7. Signed-out message appears with direct ?loggedOut=1 (Verified live, DEFECT)

**File:** `tests/logout/direct-loggedout-param.spec.ts`

**Steps:**
  1. Fresh context, open /login?loggedOut=1.
    - expect: Currently the message is visible
    - expect: Desired: only after real logout

#### 1.8. Plain /login shows no signed-out message (Verified live)

**File:** `tests/logout/plain-login.spec.ts`

**Steps:**
  1. Open /login.
    - expect: logout-message hidden

#### 1.9. Login again after logout starts fresh session (Verified live)

**File:** `tests/logout/relogin.spec.ts`

**Steps:**
  1. Transfer, log out, log in again.
    - expect: Dashboard works; balances reset to $2,500.00 and $10,000.00
