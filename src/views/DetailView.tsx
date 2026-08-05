/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Edit2, MousePointer2 } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency } from '../utils';

interface DetailViewProps {
  transaction: Transaction | null;
  onBack: () => void;
}

export default function DetailView({ transaction, onBack }: DetailViewProps) {
  if (!transaction) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-400">
          <MousePointer2 size={32} />
        </div>
        <p className="text-slate-400 font-medium text-lg">
          Selecciona un gasto en Movimientos para ver el detalle
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-2xl mx-auto pb-24"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 font-bold mb-8 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Volver</span>
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-slate-50 p-8 text-center border-b border-slate-100">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
            <span className="text-2xl font-bold text-slate-400">#</span>
          </div>
          <p className="text-slate-500 font-medium mb-1">{transaction.description}</p>
          <h2 className="text-4xl font-black text-slate-900">
            {formatCurrency(transaction.amount)}
          </h2>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Categoría</p>
              <p className="font-bold text-slate-900">{transaction.category}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Fecha</p>
              <p className="font-bold text-slate-900">{transaction.date}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Medio de Pago</p>
              <p className="font-bold text-slate-900">{transaction.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Estado</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                Completado
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <button
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white font-bold py-4 rounded-2xl opacity-50 cursor-not-allowed"
              disabled
            >
              <Edit2 size={18} />
              <span>Editar (No disponible)</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
