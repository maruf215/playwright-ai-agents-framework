# Login Test Plan

## Application Overview

Demo Bank sign-in page (/login). Users: alice/Password123! (Alice Example), bob/Password456! (Bob Sample). Seed: tests/seed.spec.ts (fixtures/test). Login scenarios start logged out in a fresh context (not the loggedInPage fixture). Each scenario is marked Verified live or Unverified (derived from source only). Form is novalidate, so there is no browser-native validation; all errors come from the server. Password input type is password.

## Test Scenarios

### 1. Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Valid login as alice (Verified live: seed fixture signs in as alice)

**File:** `tests/login/valid-login.spec.ts`

**Steps:**
  1. Open /login logged out. Fill username-input 'alice', password-input 'Password123!', click login-button.
    - expect: URL becomes /dashboard
    - expect: welcome-name shows 'Alice Example'

#### 1.2. Valid login as bob (Unverified; bob login not exercised live)

**File:** `tests/login/valid-login-bob.spec.ts`

**Steps:**
  1. Sign in with bob / Password456!.
    - expect: Redirect to /dashboard
    - expect: welcome-name shows 'Bob Sample'

#### 1.3. Username is trimmed and case-insensitive (Verified live)

**File:** `tests/login/username-normalisation.spec.ts`

**Steps:**
  1. Sign in with username '  ALICE ' and password 'Password123!'.
    - expect: Login succeeds and lands on /dashboard

#### 1.4. Password is case-sensitive (Verified live)

**File:** `tests/login/password-case.spec.ts`

**Steps:**
  1. Sign in with alice / 'password123!'.
    - expect: login-error shows 'Invalid username or password.'
    - expect: URL stays /login

#### 1.5. Invalid password (Verified live)

**File:** `tests/login/invalid-password.spec.ts`

**Steps:**
  1. Sign in with alice / WrongPassword!.
    - expect: login-error shows 'Invalid username or password.'
    - expect: URL stays /login

#### 1.6. Unknown user gives the same message (Verified live)

**File:** `tests/login/unknown-user.spec.ts`

**Steps:**
  1. Sign in with nobody / Password123!.
    - expect: Same 'Invalid username or password.' message as a wrong password (no user enumeration)

#### 1.7. Both fields empty (Verified live)

**File:** `tests/login/empty-fields.spec.ts`

**Steps:**
  1. Click login-button with both fields empty.
    - expect: login-error shows 'Username and password are required.'
    - expect: URL stays /login

#### 1.8. Username only, password only, whitespace-only username (Verified live)

**File:** `tests/login/partial-fields.spec.ts`

**Steps:**
  1. Submit (a) alice with empty password, (b) empty username with a password, (c) username '   ' with a password. Reload /login between attempts.
    - expect: Each shows 'Username and password are required.'
    - expect: No navigation

#### 1.9. Injection-style username is rejected safely (Verified live)

**File:** `tests/login/injection.spec.ts`

**Steps:**
  1. Submit username "<script>alert(1)</script>" and separately "' OR 1=1 --" with password 'x'.
    - expect: login-error shows 'Invalid username or password.'
    - expect: No dialog/script execution, no login

#### 1.10. Password field is masked (Verified live)

**File:** `tests/login/password-mask.spec.ts`

**Steps:**
  1. Inspect password-input type attribute.
    - expect: type is 'password'

#### 1.11. Session cookie is HttpOnly after login (Verified live)

**File:** `tests/login/session-cookie.spec.ts`

**Steps:**
  1. Sign in as alice and read context cookies.
    - expect: One cookie 'sid', httpOnly true, sameSite Lax

#### 1.12. Authenticated user visiting /login or / is redirected to /dashboard (Verified live)

**File:** `tests/login/login-when-authenticated.spec.ts`

**Steps:**
  1. Using loggedInPage, navigate to /login, then to /.
    - expect: Both end at /dashboard

#### 1.13. Error message clears on resubmit; Enter key submits (Unverified)

**File:** `tests/login/error-clears-enter.spec.ts`

**Steps:**
  1. Trigger an invalid login, then enter valid credentials and press Enter in the password field.
    - expect: Error is hidden on resubmit
    - expect: User reaches /dashboard
