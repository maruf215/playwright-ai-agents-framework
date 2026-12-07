/** User-facing messages shown by the Demo Bank app. */
export const messages = {
  login: {
    invalid: 'Invalid username or password.',
    required: 'Username and password are required.',
    loggedOut: 'You have been signed out.',
  },
  account: {
    notFound: 'Account not found.',
    noTransactions: 'No transactions yet.',
  },
  transfer: {
    formError: 'Please correct the errors below.',
    amountInvalid: 'Enter a valid amount.',
    amountNotPositive: 'Amount must be greater than 0.',
    amountDecimals: 'Amount can have at most 2 decimal places.',
    insufficientFunds: 'Insufficient funds.',
    sameAccount: 'You cannot transfer to the same account.',
    fromRequired: 'Select an account to transfer from.',
    toRequired: 'Select an account to transfer to.',
  },
} as const;
