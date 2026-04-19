import type { TransactionType } from '../types/index.js';

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: string;
  category: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
}
