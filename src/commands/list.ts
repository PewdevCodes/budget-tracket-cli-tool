import { Command } from 'commander';
import pc from 'picocolors';
import { z } from 'zod';
import { transactionService } from '../services/transaction.service.js';
import { isValidMonthString } from '../utils/date.utils.js';
import { formatTransactionTable } from '../utils/formatters.js';
import { sumDecimals, toDecimal } from '../utils/decimal.utils.js';

const listSchema = z.object({
  month: z
    .string()
    .optional()
    .refine((value) => !value || isValidMonthString(value), {
      message: 'Month must be in YYYY-MM format.',
    }),
  category: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
});

export const registerListCommand = (program: Command): void => {
  program
    .command('list')
    .description('List transactions with optional filters')
    .option('--month <month>', 'Filter by month (YYYY-MM)')
    .option('--category <category>', 'Filter by category')
    .option('--type <type>', 'Filter by type (income|expense)')
    .action(async (options) => {
      try {
        const parsed = listSchema.parse(options);
        const transactions = await transactionService.listTransactions(parsed);
        const table = formatTransactionTable(transactions);

        console.log(table);

        if (transactions.length > 0) {
          const total = sumDecimals(
            transactions.map((transaction) =>
              transaction.type === 'expense'
                ? toDecimal(transaction.amount).negated()
                : transaction.amount,
            ),
          );

          console.log(pc.bold(`Total: ${total.toFixed(2)}`));
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(pc.red(message));
      }
    });
};
