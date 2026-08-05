/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PiggyBank, X } from 'lucide-react';

import DashboardView from './views/DashboardView';
import HistoryView from './views/HistoryView';
import DetailView from './views/DetailView';
import AddExpenseView from './views/AddExpenseView';
import AssistantDrawer from './components/AssistantDrawer';

import { BUDGET_DATA, TRANSACTIONS as INITIAL_TRANSACTIONS, DAILY_EXPENSES } from './data';
import { Transaction } from './types';

type View = 'dashboard' | 'detail' | 'add' | 'history';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [totalBudget, setTotalBudget] = useState(BUDGET_DATA.total);
  const [userName, setUserName] = useState('Tatiana');

  // Compute dynamic daily expenses from registered transactions
  const dynamicDailyExpenses = useMemo(() => {
    const days: { [day: number]: number } = {};
    for (let d = 1; d <= 30; d++) {
      days[d] = 0;
    }
    transactions.forEach(t => {
      const parts = t.date.split('-');
      if (parts.length === 3) {
        const dNum = parseInt(parts[2], 10);
        if (dNum >= 1 && dNum <= 30) {
          days[dNum] += t.amount;
        }
      }
    });
    return Object.keys(days).map(d => ({
      day: parseInt(d, 10),
      amount: days[parseInt(d, 10)]
    })).sort((a, b) => a.day - b.day);
  }, [transactions]);

  // Derived state for budget
  const budget = useMemo(() => {
    const spent = transactions.reduce((sum, t) => sum + t.amount, 0);
    return {
      total: totalBudget,
      spent: spent,
      remaining: totalBudget - spent,
    };
  }, [transactions, totalBudget]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const handleAddExpense = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9),
    };
    setTransactions(prev => [transaction, ...prev]);
    setCurrentView('dashboard');
  };

  const handleAssistantExpense = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9),
    };
    setTransactions(prev => [transaction, ...prev]);
  };

  const openDetail = (t: Transaction) => {
    setSelectedTransaction(t);
    setCurrentView('detail');
  };

  const handleBackFromDetail = () => {
    // If we came from History, go back to History. Otherwise go to Dashboard (unlikely in current flow)
    setCurrentView('history');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <div className="bg-emerald-600 p-2.5 rounded-xl text-white">
              <PiggyBank size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">Mi Presupuesto</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Gestión Inteligente</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Usuario:</span>
              <input 
                type="text" 
                value={userName} 
                onChange={(e) => setUserName(e.target.value)} 
                className="text-xs font-bold text-slate-700 bg-transparent border-none outline-none focus:ring-0 w-20 sm:w-24 font-mono"
                placeholder="Nombre"
                title="Edita tu nombre aquí para el Asistente IA"
              />
            </div>
            <button 
              onClick={() => setCurrentView('history')}
              className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors"
            >
              Historial
            </button>
            <div className="hidden sm:block">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Dashboard Principal</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardView 
          budget={budget}
          recentTransactions={recentTransactions}
          dailyExpenses={transactions.length > 0 ? dynamicDailyExpenses : DAILY_EXPENSES}
          onAddClick={() => setCurrentView('add')}
          onTransactionClick={openDetail}
          onSeeAllClick={() => setCurrentView('history')}
          onBudgetUpdate={(total) => setTotalBudget(total)}
        />
      </main>

      {/* Modal Overlays */}
      <AnimatePresence>
        {currentView !== 'dashboard' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-slate-50 w-full max-w-2xl h-[95vh] sm:h-auto sm:max-h-[85vh] overflow-hidden rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-6 flex justify-between items-center bg-white border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                    <PiggyBank size={18} />
                  </div>
                  <span className="font-bold text-slate-900 text-sm uppercase tracking-wider">
                    {currentView === 'history' && 'Historial de Gastos'}
                    {currentView === 'detail' && 'Detalle del Gasto'}
                    {currentView === 'add' && 'Nuevo Gasto'}
                  </span>
                </div>
                <button 
                  onClick={() => setCurrentView('dashboard')}
                  className="bg-slate-100 p-2 rounded-full text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                {currentView === 'history' && (
                  <HistoryView 
                    transactions={transactions}
                    onTransactionClick={openDetail}
                    onAddClick={() => setCurrentView('add')}
                  />
                )}

                {currentView === 'detail' && selectedTransaction && (
                  <DetailView 
                    transaction={selectedTransaction}
                    onBack={handleBackFromDetail}
                  />
                )}

                {currentView === 'add' && (
                  <AddExpenseView 
                    onSave={handleAddExpense}
                    onCancel={() => setCurrentView('dashboard')}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AssistantDrawer 
        budget={budget} 
        onRegisterExpense={handleAssistantExpense} 
        userName={userName}
        onUserNameChange={setUserName}
      />
    </div>
  );
}

