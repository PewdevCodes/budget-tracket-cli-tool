import { Decimal } from 'decimal.js';
import Table from 'cli-table3';
import pc from 'picocolors';
import type { Transaction } from '../models/transaction.js';
import type { BudgetUtilization } from '../types/index.js';
import { formatDecimal } from './decimal.utils.js';

const tableChars = {
  top: '-',
  'top-mid': '-',
  'top-left': '+',
  'top-right': '+',
  bottom: '-',
  'bottom-mid': '-',
  'bottom-left': '+',
  'bottom-right': '+',
  left: '|',
  'left-mid': '|',
  mid: '-',
  'mid-mid': '+',
  right: '|',
  'right-mid': '|',
  middle: '|',
};

const createTable = (
  head: string[],
  colAligns: Array<'left' | 'right' | 'center'>,
): Table =>
  new Table({
    head: head.map((header) => pc.bold(pc.cyan(header))),
    colAligns,
    chars: tableChars,
    style: { head: [], border: [] },
    wordWrap: true,
  });

const maybeDim = (value: string, dim: boolean): string =>
  dim ? pc.dim(value) : value;

export const formatMoney = (value: Decimal): string => formatDecimal(value);

export const formatTransactionTable = (transactions: Transaction[]): string => {
  if (transactions.length === 0) {
    return pc.dim('No transactions found.');
  }

  const headers = ['ID', 'Date', 'Type', 'Category', 'Amount', 'Description'];
  const table = createTable(headers, [
    'left',
    'left',
    'left',
    'left',
    'right',
    'left',
  ]);
  const rows = transactions.map((transaction) => {
    const amount = formatDecimal(new Decimal(transaction.amount));
    const signedAmount =
      transaction.type === 'expense' ? `-${amount}` : `+${amount}`;

    return {
      id: transaction.id,
      date: transaction.date,
      type: transaction.type,
      category: transaction.category,
      amount: signedAmount,
      description: transaction.description,
      isExpense: transaction.type === 'expense',
    };
  });
  rows.forEach((row, index) => {
    const amountColored = row.isExpense
      ? pc.red(row.amount)
      : pc.green(row.amount);
    const dim = index % 2 === 1;
    table.push(
      [
        row.id,
        row.date,
        row.type,
        row.category,
        amountColored,
        row.description,
      ].map((cell) => maybeDim(String(cell), dim)),
    );
  });

  return table.toString();
};

export const formatBudgetTable = (utilization: BudgetUtilization[]): string => {
  if (utilization.length === 0) {
    return pc.dim('No budgets set for this month.');
  }

  const headers = ['Category', 'Limit', 'Spent', 'Remaining', 'Used %'];
  const table = createTable(headers, [
    'left',
    'right',
    'right',
    'right',
    'right',
  ]);
  const rows = utilization.map((item) => ({
    category: item.category,
    limit: item.limit,
    spent: item.spent,
    remaining: item.remaining,
    percent: item.percent,
  }));
  rows.forEach((row, index) => {
    const remainingColored = row.remaining.startsWith('-')
      ? pc.red(row.remaining)
      : pc.green(row.remaining);

    const percentValue = Number(row.percent.replace('%', ''));
    const percentColored = Number.isFinite(percentValue)
      ? percentValue >= 100
        ? pc.red(row.percent)
        : percentValue >= 80
          ? pc.yellow(row.percent)
          : pc.green(row.percent)
      : row.percent;

    const dim = index % 2 === 1;
    table.push(
      [
        row.category,
        row.limit,
        row.spent,
        remainingColored,
        percentColored,
      ].map((cell) => maybeDim(String(cell), dim)),
    );
  });

  return table.toString();
};
