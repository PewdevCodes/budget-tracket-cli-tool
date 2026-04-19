export type TransactionType = 'income' | 'expense';

export interface TransactionFilters {
  month?: string;
  category?: string;
  type?: TransactionType;
}

export interface SummaryTotals {
  income: string;
  expense: string;
  balance: string;
}

export interface SummaryResult {
  overall: SummaryTotals;
  month: SummaryTotals & { period: string };
  budgets: BudgetUtilization[];
}

export interface BudgetUtilization {
  category: string;
  limit: string;
  spent: string;
  remaining: string;
  percent: string;
}
