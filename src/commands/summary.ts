import { Command } from 'commander';
import pc from 'picocolors';
import { z } from 'zod';
import { transactionService } from '../services/transaction.service.js';
import { isValidMonthString } from '../utils/date.utils.js';
import { formatBudgetTable } from '../utils/formatters.js';

const summarySchema = z.object({
  month: z
    .string()
    .optional()
    .refine((value) => !value || isValidMonthString(value), {
      message: 'Month must be in YYYY-MM format.',
    }),
});

export const registerSummaryCommand = (program: Command): void => {
  program
    .command('summary')
    .description('Show overall and monthly summary')
    .option('--month <month>', 'Month in YYYY-MM format')
    .action(async (options) => {
      try {
        const parsed = summarySchema.parse(options);
        const summary = await transactionService.getSummary(parsed.month);

        console.log(pc.bold('Overall totals'));
        console.log(`Income:  ${summary.overall.income}`);
        console.log(`Expense: ${summary.overall.expense}`);
        console.log(`Balance: ${summary.overall.balance}`);

        console.log('');
        console.log(pc.bold(`Summary for ${summary.month.period}`));
        console.log(`Income:  ${summary.month.income}`);
        console.log(`Expense: ${summary.month.expense}`);
        console.log(`Balance: ${summary.month.balance}`);

        console.log('');
        console.log(pc.bold('Budget utilization'));
        console.log(formatBudgetTable(summary.budgets));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(pc.red(message));
      }
    });
};
