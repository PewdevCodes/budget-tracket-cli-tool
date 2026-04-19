import type { Budget } from '../models/budget.js';
import { transactionRepository } from '../repository/transaction.repository.js';
import { normalizeMonthInput } from '../utils/date.utils.js';
import { isPositiveDecimalString } from '../utils/decimal.utils.js';

interface SetBudgetInput {
  category: string;
  limit: string;
  month?: string;
}

export const budgetService = {
  async setBudget(input: SetBudgetInput): Promise<Budget> {
    if (!isPositiveDecimalString(input.limit)) {
      throw new Error('Budget limit must be a number greater than 0.');
    }

    const period = normalizeMonthInput(input.month);
    const budget: Budget = {
      category: input.category.trim(),
      monthlyLimit: input.limit,
      period,
    };

    await transactionRepository.upsertBudget(budget);
    return budget;
  },

  async listBudgets(month?: string): Promise<Budget[]> {
    const budgets = await transactionRepository.listBudgets();

    if (!month) {
      return budgets;
    }

    const period = normalizeMonthInput(month);
    return budgets.filter((budget) => budget.period === period);
  },
};
