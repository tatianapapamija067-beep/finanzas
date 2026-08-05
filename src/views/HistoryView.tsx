/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Search, PlusCircle, Inbox } from 'lucide-react';
import RecentTransactions from '../components/RecentTransactions';
import { Transaction } from '../types';

interface HistoryViewProps {
  transactions: Transaction[];
  onTransactionClick: (t: Transaction) => void;
  onAddClick: () => void;
}

export default function HistoryView({ transactions, onTransactionClick, onAddClick }: HistoryViewProps) {
  const isEmpty = transactions.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 pb-24"
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Movimientos</h2>
        {!isEmpty && (
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar gastos..." 
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-medium outline-none focus:border-emerald-500 transition-colors shadow-sm"
            />
          </div>
        )}
      </div>

      {isEmpty ? (
        <div className="bg-white rounded-[32px] p-12 text-center border border-slate-100 shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Inbox className="text-slate-300" size={32} />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">Tus gastos van a vivir aquí</h3>
          <p className="text-slate-500 max-w-xs mx-auto mb-8 text-sm font-medium">
            Cada vez que pagues algo, lo registras y aparece en esta lista
          </p>
          <button
            onClick={onAddClick}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95"
          >
            <PlusCircle size={20} />
            <span>Registrar gasto</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
          <div className="p-4 bg-slate-50 border-b border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Listado Cronológico</p>
          </div>
          <RecentTransactions 
            transactions={transactions} 
            onTransactionClick={onTransactionClick}
          />
        </div>
      )}
    </motion.div>
  );
}
