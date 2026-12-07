/**
 * Request bodies for the Demo Bank API.
 *
 * POST /api/transfers: demo-app/server.js reads
 *   const { fromAccountId, toAccountId, amount, memo = '' } = req.body
 * and demo-app/public/transfer.html sends all four fields as strings from the form.
 */
export interface TransferRequestBody {
  fromAccountId: string;
  toAccountId: string;
  amount: string;
  memo: string;
}

export function transferRequestBody(
  fromAccountId: string,
  toAccountId: string,
  amount = '1.00',
  memo = '',
): TransferRequestBody {
  return { fromAccountId, toAccountId, amount, memo };
}
