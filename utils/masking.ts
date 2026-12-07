/** Matches a masked account number such as "****1234". */
export const MASKED_ACCOUNT_PATTERN = /^\*{4}\d{4}$/;

export function isMaskedAccountNumber(value: string): boolean {
  return MASKED_ACCOUNT_PATTERN.test(value.trim());
}
