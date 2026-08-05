/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Wallet, TrendingDown, Landmark, Check, Edit2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { MonthlyBudget } from '../types';
import { formatCurrency } from '../utils';

interface SummaryCardsProps {
  budget: MonthlyBudget;
  onBudgetUpdate: (newTotal: number) => void;
}

export default function SummaryCards({ budget, onBudgetUpdate }: SummaryCardsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget.total.toString());
  
  const percentSpent = (budget.spent / budget.total) * 100;
  const isPositive = budget.remaining >= 0;

  const handleSave = () => {
    const val = parseFloat(tempBudget);
    if (!isNaN(val) && val > 0) {
      onBudgetUpdate(val);
      setIsEditing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Budget Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4 relative group"
      >
        <div className="bg-emerald-50 p-3 rounded-xl">
          <Landmark className="text-emerald-600" size={24} />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center">
            <p className="text-slate-500 text-sm font-medium">Presupuesto Mensual</p>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-50 rounded text-slate-400 transition-all"
              >
                <Edit2 size={14} />
              </button>
            )}
          </div>
          
          {isEditing ? (
            <div className="flex items-center gap-2 mt-1">
              <input 
                autoFocus
                type="number"
                value={tempBudget}
                onChange={(e) => setTempBudget(e.target.value)}
                className="w-full text-xl font-bold text-slate-900 border-b-2 border-emerald-500 outline-none bg-transparent"
              />
              <button onClick={handleSave} className="text-emerald-600 p-1 hover:bg-emerald-50 rounded">
                <Check size={20} />
              </button>
            </div>
          ) : (
            <h3 className="text-2xl font-bold text-slate-900 mt-1">
              {formatCurrency(budget.total)}
            </h3>
          )}
        </div>
      </motion.div>

      {/* Spent Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4"
      >
        <div className="bg-rose-50 p-3 rounded-xl">
          <TrendingDown className="text-rose-600" size={24} />
        </div>
        <div>
          <p className="text-slate-500 text-sm font-medium">Total Gastado</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">
            {formatCurrency(budget.spent)}
          </h3>
        </div>
      </motion.div>

      {/* Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`p-6 rounded-2xl shadow-sm border flex items-start gap-4 ${
          isPositive ? 'bg-blue-50 border-blue-100' : 'bg-rose-50 border-rose-100 animate-pulse'
        }`}
      >
        <div className={`p-3 rounded-xl ${isPositive ? 'bg-white' : 'bg-white'}`}>
          {isPositive ? <Wallet className="text-blue-600" size={24} /> : <AlertCircle className="text-rose-600" size={24} />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-slate-500 text-sm font-medium">Saldo Disponible</p>
            <div className={`flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
              isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}>
              {isPositive ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
              {isPositive ? 'Balance positivo' : 'Balance negativo'}
            </div>
          </div>
          <h3 className={`text-2xl font-bold mt-1 ${isPositive ? 'text-blue-900' : 'text-rose-900'}`}>
            {formatCurrency(budget.remaining)}
          </h3>
        </div>
      </motion.div>

      {/* Progress Bar Container */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="md:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
      >
        <div className="flex justify-between items-center mb-4">
          <span className="text-slate-600 font-medium">Estado del Presupuesto</span>
          <span className="text-slate-900 font-bold">{percentSpent.toFixed(1)}% utilizado</span>
        </div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(percentSpent, 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full rounded-full transition-colors ${percentSpent > 90 ? 'bg-rose-500' : 'bg-emerald-500'}`}
          />
        </div>
      </motion.div>
    </div>
  );
}
