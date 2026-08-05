/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'Alimentación' | 'Transporte' | 'Servicios' | 'Ropa' | 'Entretenimiento';

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  paymentMethod: string;
}

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface MonthlyBudget {
  total: number;
  spent: number;
  remaining: number;
}
