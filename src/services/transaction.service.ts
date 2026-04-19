import { Decimal } from 'decimal.js';
import type { Transaction } from '../models/transaction.js';
import type { Budget } from '../models/budget.js';
import type {
  BudgetUtilization,
  SummaryResult,
  SummaryTotals,
  TransactionFilters,
  TransactionType,
} from '../types/index.js';
import { transactionRepository } from '../repository/transaction.repository.js';
import { createId } from '../utils/id.utils.js';
import {
  isSameMonth,
  normalizeDateInput,
  normalizeMonthInput,
} from '../utils/date.utils.js';
import {
  formatDecimal,
  isPositiveDecimalString,
  sumDecimals,
} from '../utils/decimal.utils.js';

interface AddTransactionInput {
  amount: string;
  type: TransactionType;
  category: string;
  description: string;
  date?: string;
}

const calculateTotals = (transactions: Transaction[]): SummaryTotals => {
  const income = sumDecimals(
    transactions
      .filter((transaction) => transaction.type === 'income')
      .map((transaction) => transaction.amount),
  );
  const expense = sumDecimals(
    transactions
      .filter((transaction) => transaction.type === 'expense')
      .map((transaction) => transaction.amount),
  );
  const balance = income.minus(expense);

  return {
    income: formatDecimal(income),
    expense: formatDecimal(expense),
    balance: formatDecimal(balance),
  };
};

const buildBudgetUtilization = (
  budgets: Budget[],
  transactions: Transaction[],
  period: string,
): BudgetUtilization[] => {
  const expensesForMonth = transactions.filter(
    (transaction) =>
      transaction.type === 'expense' && isSameMonth(transaction.date, period),
  );

  const spendingByCategory = new Map<string, Decimal>();
  for (const transaction of expensesForMonth) {
    const current =
      spendingByCategory.get(transaction.category) ?? new Decimal(0);
    spendingByCategory.set(
      transaction.category,
      current.plus(transaction.amount),
    );
  }

  return budgets
    .filter((budget) => budget.period === period)
    .map((budget) => {
      const spent = spendingByCategory.get(budget.category) ?? new Decimal(0);
      const limit = new Decimal(budget.monthlyLimit);
      const remaining = limit.minus(spent);
      const percent = limit.equals(0)
        ? new Decimal(0)
        : spent.dividedBy(limit).times(100);

      return {
        category: budget.category,
        limit: formatDecimal(limit),
        spent: formatDecimal(spent),
        remaining: formatDecimal(remaining),
        percent: `${percent.toFixed(1)}%`,
      };
    });
};

export const transactionService = {
  async addTransaction(input: AddTransactionInput): Promise<Transaction> {
    if (!isPositiveDecimalString(input.amount)) {
      throw new Error('Amount must be a number greater than 0.');
    }

    const date = normalizeDateInput(input.date);
    const now = new Date().toISOString();

    const transaction: Transaction = {
      id: createId(),
      date,
      type: input.type,
      amount: input.amount,
      category: input.category.trim(),
      description: input.description.trim(),
      createdAt: now,
      updatedAt: now,
    };

    await transactionRepository.saveTransaction(transaction);
    return transaction;
  },

  async listTransactions(filters: TransactionFilters): Promise<Transaction[]> {
    const transactions = await transactionRepository.listTransactions();

    return transactions
      .filter((transaction) => {
        if (filters.type && transaction.type !== filters.type) {
          return false;
        }

        if (filters.category && transaction.category !== filters.category) {
          return false;
        }

        if (filters.month && !isSameMonth(transaction.date, filters.month)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  async deleteTransaction(id: string): Promise<boolean> {
    return transactionRepository.deleteTransaction(id);
  },

  async getSummary(month?: string): Promise<SummaryResult> {
    const transactions = await transactionRepository.listTransactions();
    const period = normalizeMonthInput(month);
    const monthlyTransactions = transactions.filter((transaction) =>
      isSameMonth(transaction.date, period),
    );

    const overallTotals = calculateTotals(transactions);
    const monthlyTotals = calculateTotals(monthlyTransactions);
    const budgets = await transactionRepository.listBudgets();
    const utilization = buildBudgetUtilization(budgets, transactions, period);

    return {
      overall: overallTotals,
      month: { ...monthlyTotals, period },
      budgets: utilization,
    };
  },
};
