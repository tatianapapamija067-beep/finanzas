/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Film,
  Calendar
} from 'lucide-react';
import { Transaction, Category } from '../types';
import { formatCurrency } from '../utils';

interface RecentTransactionsProps {
  transactions: Transaction[];
  onTransactionClick?: (t: Transaction) => void;
}

const CategoryIcon = ({ category }: { category: Category }) => {
  switch (category) {
    case 'Alimentación': return <Utensils size={18} />;
    case 'Transporte': return <Bus size={18} />;
    case 'Servicios': return <Lightbulb size={18} />;
    case 'Ropa': return <ShoppingBag size={18} />;
    case 'Entretenimiento': return <Film size={18} />;
  }
};

const CategoryColor = (category: Category) => {
  switch (category) {
    case 'Alimentación': return 'bg-orange-50 text-orange-600';
    case 'Transporte': return 'bg-blue-50 text-blue-600';
    case 'Servicios': return 'bg-yellow-50 text-yellow-600';
    case 'Ropa': return 'bg-purple-50 text-purple-600';
    case 'Entretenimiento': return 'bg-pink-50 text-pink-600';
  }
};

export default function RecentTransactions({ transactions, onTransactionClick, onSeeAllClick }: RecentTransactionsProps & { onSeeAllClick?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-900">Últimos Movimientos</h3>
        {onSeeAllClick && (
          <button 
            onClick={onSeeAllClick}
            className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-700 transition-colors"
          >
            Ver todo
          </button>
        )}
      </div>

      <div className="space-y-5">
        {transactions.map((t, index) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onTransactionClick?.(t)}
            className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 p-2 -mx-2 rounded-xl transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className={`${CategoryColor(t.category)} p-3 rounded-xl transition-transform group-hover:scale-110`}>
                <CategoryIcon category={t.category} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{t.description}</p>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <Calendar size={12} />
                  <span>{t.date}</span>
                  <span>•</span>
                  <span>{t.category}</span>
                </div>
              </div>
            </div>
            <p className="text-sm font-black text-slate-900">
              -{formatCurrency(t.amount)}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
