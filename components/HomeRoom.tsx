
import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  Plus,
  Activity
} from 'lucide-react';
import { Transaction } from '../types';

interface HomeRoomProps {
  stats: {
    balance: number;
    totalEarnings: number;
    totalExpenses: number;
    totalDebt: number;
    totalReceivable: number;
  };
  transactions: Transaction[];
  currency: string;
  onAddExpense: () => void;
  onAddEarning: () => void;
}

const HomeRoom: React.FC<HomeRoomProps> = ({ stats, transactions, currency, onAddExpense, onAddEarning }) => {
  // Logic to determine relative scaling for the efficiency bars
  const maxVal = Math.max(stats.totalEarnings, stats.totalExpenses) || 1;
  const earningWidth = (stats.totalEarnings / maxVal) * 100;
  const expenseWidth = (stats.totalExpenses / maxVal) * 100;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Main Stats Cards - Focused on Liquid Cash only */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard 
          label="Available Equity" 
          value={stats.balance} 
          icon={<Wallet className="text-blue-400" />} 
          currency={currency}
          highlight={true}
        />
        <StatCard 
          label="Total Monthly Revenue" 
          value={stats.totalEarnings} 
          icon={<ArrowUpRight className="text-emerald-400" />} 
          currency={currency}
        />
        <StatCard 
          label="Total Monthly Expenses" 
          value={stats.totalExpenses} 
          icon={<ArrowDownLeft className="text-rose-400" />} 
          currency={currency}
        />
      </div>

      {/* Primary Action Buttons */}
      <div className="flex justify-center items-center gap-28 sm:gap-48 mt-12 mb-12">
        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={onAddEarning}
            className="w-20 h-20 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all active:scale-90 group"
            title="Add Income"
          >
            <Plus size={40} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Add Income</span>
        </div>

        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={onAddExpense}
            className="w-20 h-20 bg-rose-600 hover:bg-rose-500 text-white rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(244,63,94,0.4)] transition-all active:scale-90 group"
            title="Add Expense"
          >
            <Plus size={40} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">Add Expense</span>
        </div>
      </div>

      {/* Cash Flow Efficiency - Updated with Red and Green lines */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-[2rem] p-6 space-y-6 mt-8 shadow-xl backdrop-blur-sm">
         <div className="flex items-center gap-2 mb-2">
            <Activity className="text-indigo-400" size={20} />
            <h3 className="font-bold text-white uppercase text-xs tracking-[0.2em]">Cash Flow Efficiency</h3>
         </div>
         
         <div className="space-y-6">
            {/* Earning Line (Green) */}
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-emerald-500">
                <span>Revenue Inflow</span>
                <span>{currency}{stats.totalEarnings.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden border border-slate-600/50">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.4)]" 
                  style={{ width: `${earningWidth}%` }} 
                />
              </div>
            </div>

            {/* Expense Line (Red) */}
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-rose-500">
                <span>Expense Outflow</span>
                <span>{currency}{stats.totalExpenses.toLocaleString()} ({((stats.totalExpenses / (stats.totalEarnings || 1)) * 100).toFixed(0)}%)</span>
              </div>
              <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden border border-slate-600/50">
                <div 
                  className="bg-rose-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(244,63,94,0.4)]" 
                  style={{ width: `${expenseWidth}%` }} 
                />
              </div>
            </div>
         </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: number, icon: React.ReactNode, currency: string, highlight?: boolean }> = ({ label, value, icon, currency, highlight }) => (
  <div className={`p-6 rounded-[2rem] shadow-sm border ${highlight ? 'bg-indigo-600/10 border-indigo-500/50' : 'bg-slate-800 border-slate-700'}`}>
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-2.5 rounded-2xl ${highlight ? 'bg-indigo-500/20' : 'bg-slate-700'}`}>{icon}</div>
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div className={`text-2xl font-black truncate ${highlight ? 'text-indigo-400' : 'text-white'}`}>
      {currency}{value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
    </div>
  </div>
);

export default HomeRoom;
