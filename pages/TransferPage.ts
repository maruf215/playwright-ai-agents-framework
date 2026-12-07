import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface TransferInput {
  /** Visible account name, e.g. "Everyday Checking". */
  from?: string;
  to?: string;
  amount?: string;
  memo?: string;
}

export class TransferPage extends BasePage {
  readonly heading: Locator;
  readonly fromSelect: Locator;
  readonly toSelect: Locator;
  readonly amountInput: Locator;
  readonly memoInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly formError: Locator;
  readonly fromError: Locator;
  readonly toError: Locator;
  readonly amountError: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Transfer between your accounts' });
    this.fromSelect = page.getByLabel('From account');
    this.toSelect = page.getByLabel('To account');
    this.amountInput = page.getByLabel('Amount (USD)');
    this.memoInput = page.getByLabel('Memo (optional)');
    this.submitButton = page.getByRole('button', { name: 'Send money' });
    this.successMessage = page.getByTestId('transfer-success');
    this.formError = page.getByTestId('transfer-error');
    this.fromError = page.getByTestId('from-account-error');
    this.toError = page.getByTestId('to-account-error');
    this.amountError = page.getByTestId('amount-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/transfer');
    // Options are loaded asynchronously; wait until accounts are present.
    await this.fromSelect.locator('option').nth(1).waitFor({ state: 'attached' });
  }

  /** Selects an option whose label starts with the given account name. */
  private async selectAccount(select: Locator, accountName: string): Promise<void> {
    const option = select.locator('option', { hasText: accountName }).first();
    const value = await option.getAttribute('value');
    if (!value) throw new Error(`Account option "${accountName}" not found`);
    await select.selectOption(value);
  }

  async fillForm({ from, to, amount, memo }: TransferInput): Promise<void> {
    if (from) await this.selectAccount(this.fromSelect, from);
    if (to) await this.selectAccount(this.toSelect, to);
    if (amount !== undefined) await this.amountInput.fill(amount);
    if (memo !== undefined) await this.memoInput.fill(memo);
  }

  async transfer(input: TransferInput): Promise<void> {
    await this.fillForm(input);
    await this.submitButton.click();
  }
}
