const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Formats a number the same way the app does, e.g. 2500 -> "$2,500.00". */
export function formatUsd(amount: number): string {
  return usd.format(amount);
}

/** Parses a displayed currency string such as "$2,500.00" or "-$10.00" to a number. */
export function parseUsd(text: string): number {
  const cleaned = text.replace(/[^0-9.-]/g, '');
  const value = Number(cleaned);
  if (Number.isNaN(value)) throw new Error(`Cannot parse currency value from "${text}"`);
  return value;
}
