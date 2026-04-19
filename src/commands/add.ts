import { Command } from 'commander';
import inquirer from 'inquirer';
import type { QuestionCollection } from 'inquirer';
import pc from 'picocolors';
import { z } from 'zod';
import { transactionService } from '../services/transaction.service.js';
import { isValidDateString } from '../utils/date.utils.js';
import { isPositiveDecimalString } from '../utils/decimal.utils.js';

const addSchema = z.object({
  amount: z
    .string()
    .refine(isPositiveDecimalString, 'Amount must be greater than 0.'),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, 'Category is required.'),
  description: z.string().min(1, 'Description is required.'),
  date: z
    .string()
    .optional()
    .refine((value) => !value || isValidDateString(value), {
      message: 'Date must be in YYYY-MM-DD format.',
    }),
});

export const registerAddCommand = (program: Command): void => {
  program
    .command('add')
    .description('Add a new transaction')
    .option('-a, --amount <amount>', 'Transaction amount')
    .option('-t, --type <type>', 'Transaction type (income|expense)')
    .option('-c, --category <category>', 'Category')
    .option('-d, --description <description>', 'Description')
    .option('--date <date>', 'Date in YYYY-MM-DD format')
    .action(async (options) => {
      try {
        const questions: QuestionCollection[] = [];

        if (!options.amount) {
          questions.push({
            type: 'input',
            name: 'amount',
            message: 'Amount:',
            validate: (value: string) =>
              isPositiveDecimalString(value) ||
              'Enter a number greater than 0.',
          });
        }

        if (!options.type) {
          questions.push({
            type: 'list',
            name: 'type',
            message: 'Type:',
            choices: ['income', 'expense'],
          });
        }

        if (!options.category) {
          questions.push({
            type: 'input',
            name: 'category',
            message: 'Category:',
            validate: (value: string) =>
              value.trim().length > 0 || 'Category is required.',
          });
        }

        if (!options.description) {
          questions.push({
            type: 'input',
            name: 'description',
            message: 'Description:',
            validate: (value: string) =>
              value.trim().length > 0 || 'Description is required.',
          });
        }

        if (!options.date) {
          questions.push({
            type: 'input',
            name: 'date',
            message: 'Date (YYYY-MM-DD, optional):',
            validate: (value: string) =>
              value.trim().length === 0 ||
              isValidDateString(value) ||
              'Date must be in YYYY-MM-DD format.',
          });
        }

        const answers = questions.length
          ? await inquirer.prompt(questions)
          : {};

        const input = {
          amount: options.amount ?? answers.amount,
          type: options.type ?? answers.type,
          category: options.category ?? answers.category,
          description: options.description ?? answers.description,
          date: options.date ?? answers.date,
        };

        const parsed = addSchema.parse(input);
        const transaction = await transactionService.addTransaction(parsed);

        console.log(
          pc.green(
            `Added ${transaction.type} transaction with ID ${transaction.id}.`,
          ),
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(pc.red(message));
      }
    });
};
