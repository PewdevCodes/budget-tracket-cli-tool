import { Command } from 'commander';
import inquirer from 'inquirer';
import pc from 'picocolors';
import { transactionService } from '../services/transaction.service.js';

export const registerDeleteCommand = (program: Command): void => {
  program
    .command('delete')
    .description('Delete a transaction by ID')
    .argument('<id>', 'Transaction ID')
    .action(async (id: string) => {
      try {
        const confirmation = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirmed',
            message: `Delete transaction ${id}?`,
            default: false,
          },
        ]);

        if (!confirmation.confirmed) {
          console.log(pc.dim('Deletion cancelled.'));
          return;
        }

        const deleted = await transactionService.deleteTransaction(id);

        if (!deleted) {
          console.log(pc.yellow('Transaction not found.'));
          return;
        }

        console.log(pc.green('Transaction deleted.'));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(pc.red(message));
      }
    });
};
