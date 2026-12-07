/**
 * Synthetic test users for the Demo Bank app. These match the seed data in
 * demo-app/server.js. No real customer data is used anywhere in this project.
 *
 * Passwords below are demo-only credentials for the bundled mock app, not real secrets.
 * They only work against demo-app/ running locally or in CI. Credentials for any real
 * environment must come from environment variables (see docs/AUTOMATION_STANDARDS.md §7).
 */
export interface TestAccount {
  id: string;
  name: string;
  type: 'Checking' | 'Savings';
  maskedNumber: string;
  openingBalance: number;
}

export interface TestUser {
  username: string;
  password: string;
  fullName: string;
  accounts: TestAccount[];
}

export const users = {
  alice: {
    username: 'alice',
    password: 'Password123!',
    fullName: 'Alice Example',
    accounts: [
      { id: 'acc-1001', name: 'Everyday Checking', type: 'Checking', maskedNumber: '****1234', openingBalance: 2500.0 },
      { id: 'acc-1002', name: 'Rainy Day Savings', type: 'Savings', maskedNumber: '****5678', openingBalance: 10000.0 },
    ],
  },
  bob: {
    username: 'bob',
    password: 'Password456!',
    fullName: 'Bob Sample',
    accounts: [
      { id: 'acc-2001', name: 'Main Checking', type: 'Checking', maskedNumber: '****4321', openingBalance: 150.75 },
      { id: 'acc-2002', name: 'Holiday Savings', type: 'Savings', maskedNumber: '****8765', openingBalance: 800.0 },
    ],
  },
} satisfies Record<string, TestUser>;

export const invalidCredentials = {
  username: 'alice',
  password: 'WrongPassword!',
};

export const defaultUser: TestUser = users.alice;
