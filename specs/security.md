# Security Test Plan

## Application Overview

Account number masking and route protection. Seed: tests/seed.spec.ts for logged-in scenarios; logged-out scenarios use a fresh context. Scenarios marked Verified live or Unverified.

Observations / potential defects:
- Back after logout: see specs/logout.md. In the sampled run, no protected data was seen (header user-name empty, transfer form not visible) before the redirect to /login, but sampling was coarse (about 150 ms) so a brief flash cannot be ruled out. Pages send no Cache-Control headers (source).
- Protected pages are only protected by server redirect; API returns 401 and client redirects.

## Test Scenarios

### 1. Security

**Seed:** `tests/seed.spec.ts`

#### 1.1. Account numbers masked on dashboard (Verified live)

**File:** `tests/security/mask-dashboard.spec.ts`

**Steps:**
  1. View /dashboard as alice.
    - expect: Numbers '****1234' and '****5678'
    - expect: No 9+ digit sequence in page text

#### 1.2. Account numbers masked on account details (Verified live for alice acc-1002 '****5678')

**File:** `tests/security/mask-details.spec.ts`

**Steps:**
  1. Open each account.
    - expect: account-number shows ****NNNN only

#### 1.3. Account numbers masked in transfer dropdowns (Verified live)

**File:** `tests/security/mask-transfer.spec.ts`

**Steps:**
  1. Read from/to option text.
    - expect: '(****1234)' style only

#### 1.4. Account numbers masked in transaction descriptions (Verified live)

**File:** `tests/security/mask-transactions.spec.ts`

**Steps:**
  1. After a transfer view descriptions.
    - expect: 'Transfer to ****5678' / 'Transfer from ****1234'

#### 1.5. API does not expose full numbers (Verified live for /api/accounts)

**File:** `tests/security/api-masked.spec.ts`

**Steps:**
  1. Fetch /api/accounts while logged in.
    - expect: Only maskedNumber field, values ****NNNN

#### 1.6. Logged-out visit to /dashboard, /transfer, /account?id=acc-1001 and / redirects to /login (Verified live)

**File:** `tests/security/protected-routes.spec.ts`

**Steps:**
  1. After logout, visit each URL.
    - expect: URL is /login each time

#### 1.7. Logged-out API calls return 401 (Verified live: GET /api/accounts, GET /api/me, POST /api/transfers)

**File:** `tests/security/api-401.spec.ts`

**Steps:**
  1. Call each API without a session.
    - expect: Status 401

#### 1.8. Another user's account is inaccessible (Verified live)

**File:** `tests/security/cross-user.spec.ts`

**Steps:**
  1. As alice request /account?id=acc-2001.
    - expect: 'Account not found.'

#### 1.9. Session cookie flags (Verified live)

**File:** `tests/security/cookie.spec.ts`

**Steps:**
  1. Inspect cookies after login.
    - expect: sid HttpOnly, SameSite Lax

#### 1.10. Forged sid cookie treated as logged out (Unverified)

**File:** `tests/security/forged-sid.spec.ts`

**Steps:**
  1. Set sid=abc and visit /dashboard.
    - expect: Redirect to /login
