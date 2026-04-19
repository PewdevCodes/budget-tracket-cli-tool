import { Command } from 'commander';
import inquirer from 'inquirer';
import pc from 'picocolors';
import { z } from 'zod';
import type { QuestionCollection } from 'inquirer';
import { budgetService } from '../services/budget.service.js';
import { isValidMonthString } from '../utils/date.utils.js';
import { isPositiveDecimalString } from '../utils/decimal.utils.js';

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required.'),
  limit: z
    .string()
    .refine(isPositiveDecimalString, 'Limit must be greater than 0.'),
  month: z
    .string()
    .optional()
    .refine((value) => !value || isValidMonthString(value), {
      message: 'Month must be in YYYY-MM format.',
    }),
});

export const registerBudgetCommand = (program: Command): void => {
  program
    .command('set-budget')
    .description('Set a monthly budget per category')
    .option('-c, --category <category>', 'Budget category')
    .option('-l, --limit <limit>', 'Monthly limit')
    .option('--month <month>', 'Month in YYYY-MM format (optional)')
    .action(async (options) => {
      try {
        const questions: QuestionCollection[] = [];

        if (!options.category) {
          questions.push({
            type: 'input',
            name: 'category',
            message: 'Category:',
            validate: (value: string) =>
              value.trim().length > 0 || 'Category is required.',
          });
        }

        if (!options.limit) {
          questions.push({
            type: 'input',
            name: 'limit',
            message: 'Monthly limit:',
            validate: (value: string) =>
              isPositiveDecimalString(value) ||
              'Enter a number greater than 0.',
          });
        }

        if (!options.month) {
          questions.push({
            type: 'input',
            name: 'month',
            message: 'Month (YYYY-MM, optional):',
            validate: (value: string) =>
              value.trim().length === 0 ||
              isValidMonthString(value) ||
              'Month must be in YYYY-MM format.',
          });
        }

        const answers = questions.length
          ? await inquirer.prompt(questions)
          : {};

        const input = {
          category: options.category ?? answers.category,
          limit: options.limit ?? answers.limit,
          month: options.month ?? answers.month,
        };

        const parsed = budgetSchema.parse(input);
        const budget = await budgetService.setBudget(parsed);

        console.log(
          pc.green(
            `Set budget for ${budget.category} (${budget.period}) at ${budget.monthlyLimit}.`,
          ),
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(pc.red(message));
      }
    });
};
