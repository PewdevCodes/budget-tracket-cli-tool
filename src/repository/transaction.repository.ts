import fs from 'fs-extra';
import { nanoid } from 'nanoid';
import { dataDir, dataFilePath } from '../config/index.js';
import type { Budget } from '../models/budget.js';
import type { Transaction } from '../models/transaction.js';

interface DataFile {
  transactions: Transaction[];
  budgets: Budget[];
}

const emptyData: DataFile = {
  transactions: [],
  budgets: [],
};

const ensureDataFile = async (): Promise<void> => {
  await fs.ensureDir(dataDir);

  if (!(await fs.pathExists(dataFilePath))) {
    await writeData(emptyData);
  }
};

const readData = async (): Promise<DataFile> => {
  await ensureDataFile();

  try {
    const raw = await fs.readJson(dataFilePath);

    if (Array.isArray(raw)) {
      return { transactions: raw, budgets: [] };
    }

    if (raw && typeof raw === 'object') {
      return {
        transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
        budgets: Array.isArray(raw.budgets) ? raw.budgets : [],
      };
    }

    return emptyData;
  } catch (error) {
    throw new Error('Failed to read budget data file.');
  }
};

const writeData = async (data: DataFile): Promise<void> => {
  await fs.ensureDir(dataDir);

  // Atomic write by writing to a temp file and renaming in place.
  const tempPath = `${dataFilePath}.${nanoid(6)}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.move(tempPath, dataFilePath, { overwrite: true });
};

export const transactionRepository = {
  async listTransactions(): Promise<Transaction[]> {
    const data = await readData();
    return data.transactions;
  },

  async saveTransaction(transaction: Transaction): Promise<void> {
    const data = await readData();
    data.transactions.push(transaction);
    await writeData(data);
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const data = await readData();
    const nextTransactions = data.transactions.filter(
      (transaction) => transaction.id !== id,
    );

    if (nextTransactions.length === data.transactions.length) {
      return false;
    }

    data.transactions = nextTransactions;
    await writeData(data);
    return true;
  },

  async listBudgets(): Promise<Budget[]> {
    const data = await readData();
    return data.budgets;
  },

  async upsertBudget(budget: Budget): Promise<void> {
    const data = await readData();
    const index = data.budgets.findIndex(
      (item) =>
        item.category === budget.category && item.period === budget.period,
    );

    if (index >= 0) {
      data.budgets[index] = budget;
    } else {
      data.budgets.push(budget);
    }

    await writeData(data);
  },
};
