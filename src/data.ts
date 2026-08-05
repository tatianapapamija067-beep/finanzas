/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, DailyExpense, MonthlyBudget } from './types';

export const BUDGET_DATA: MonthlyBudget = {
  total: 4500000,
  spent: 1845000,
  remaining: 2655000,
};

export const TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    amount: 85000,
    category: 'Alimentación',
    description: 'Cena Restaurante La Selva',
    date: '2026-06-22',
    paymentMethod: 'Efectivo',
  },
  {
    id: '2',
    amount: 15000,
    category: 'Transporte',
    description: 'Trayecto Taxi Centro',
    date: '2026-06-21',
    paymentMethod: 'Nequi',
  },
  {
    id: '3',
    amount: 420000,
    category: 'Servicios',
    description: 'Pago EPM - Energía y Agua',
    date: '2026-06-20',
    paymentMethod: 'Cuenta de Ahorros',
  },
  {
    id: '4',
    amount: 180000,
    category: 'Ropa',
    description: 'Camisa Formal - Centro Comercial',
    date: '2026-06-19',
    paymentMethod: 'Efectivo',
  },
  {
    id: '5',
    amount: 35000,
    category: 'Entretenimiento',
    description: 'Entrada de Cine y Palomitas',
    date: '2026-06-18',
    paymentMethod: 'Nequi',
  },
];

export const DAILY_EXPENSES: DailyExpense[] = [
  { day: 1, amount: 150000 },
  { day: 2, amount: 45000 },
  { day: 3, amount: 120000 },
  { day: 4, amount: 35000 },
  { day: 5, amount: 200000 },
  { day: 6, amount: 85000 },
  { day: 7, amount: 10000 },
  { day: 8, amount: 65000 },
  { day: 9, amount: 140000 },
  { day: 10, amount: 95000 },
  { day: 11, amount: 25000 },
  { day: 12, amount: 300000 },
  { day: 13, amount: 110000 },
  { day: 14, amount: 55000 },
  { day: 15, amount: 90000 },
  { day: 16, amount: 125000 },
  { day: 17, amount: 45000 },
  { day: 18, amount: 35000 },
  { day: 19, amount: 180000 },
  { day: 20, amount: 420000 },
  { day: 21, amount: 15000 },
  { day: 22, amount: 85000 },
];
