/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { PlusCircle, Info } from 'lucide-react';
import SummaryCards from '../components/SummaryCards';
import RecentTransactions from '../components/RecentTransactions';
import ExpenseChart from '../components/ExpenseChart';
import { MonthlyBudget, Transaction, DailyExpense } from '../types';

interface DashboardViewProps {
  budget: MonthlyBudget;
  recentTransactions: Transaction[];
  dailyExpenses: DailyExpense[];
  onAddClick: () => void;
  onTransactionClick: (t: Transaction) => void;
  onSeeAllClick: () => void;
  onBudgetUpdate: (total: number) => void;
}

export default function DashboardView({ 
  budget, 
  recentTransactions, 
  dailyExpenses,
  onAddClick,
  onTransactionClick,
  onSeeAllClick,
  onBudgetUpdate
}: DashboardViewProps) {
  const isEmpty = recentTransactions.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-8 pb-12"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Mi Dashboard</h2>
          <p className="text-slate-500 mt-1">Control de tus finanzas en tiempo real.</p>
        </div>
        
        {!isEmpty && (
          <button
            onClick={onAddClick}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-95 group w-full md:w-auto"
          >
            <PlusCircle size={20} className="group-hover:rotate-90 transition-transform" />
            <span>Registrar nuevo gasto</span>
          </button>
        )}
      </div>

      <SummaryCards budget={budget} onBudgetUpdate={onBudgetUpdate} />

      {isEmpty ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-2 border-dashed border-slate-200 rounded-[32px] p-12 text-center"
        >
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info className="text-slate-300" size={40} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-2">Aún no hay gastos este mes</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-10 font-medium">
            Registra el primero y empieza a ver en qué se va la plata
          </p>
          <button
            onClick={onAddClick}
            className="inline-flex items-center gap-3 bg-slate-900 text-white font-black py-5 px-10 rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
          >
            <PlusCircle size={24} />
            <span>Registrar tu primer gasto</span>
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ExpenseChart data={dailyExpenses} />
          </div>
          <div className="lg:col-span-1">
            <RecentTransactions 
              transactions={recentTransactions} 
              onTransactionClick={onTransactionClick}
              onSeeAllClick={onSeeAllClick}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
