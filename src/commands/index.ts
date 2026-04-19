import type { Command } from 'commander';
import { registerAddCommand } from './add.js';
import { registerListCommand } from './list.js';
import { registerSummaryCommand } from './summary.js';
import { registerBudgetCommand } from './budget.js';
import { registerDeleteCommand } from './delete.js';

export const registerCommands = (program: Command): void => {
  registerAddCommand(program);
  registerListCommand(program);
  registerSummaryCommand(program);
  registerBudgetCommand(program);
  registerDeleteCommand(program);
};
