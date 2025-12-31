
import React, { useState, useMemo } from 'react';
import { 
  HandCoins, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  ArrowDownLeft, 
  ArrowUpRight,
  Calendar,
  Check,
  Percent,
  Calculator,
  Info,
  AlertTriangle,
  History,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Loan } from '../types';
import { calculateLoanPayable } from '../App';

interface LoansRoomProps {
  loans: Loan[];
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onAdd: () => void;
  currency: string;
}

const LoansRoom: React.FC<LoansRoomProps> = ({ loans, onDelete, onToggleStatus, onAdd, currency }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  const filteredLoans = loans.filter(l => l.status === activeTab);

  const summary = useMemo(() => {
    return loans.reduce((acc, curr) => {
      if (curr.status === 'active') {
        const calc = calculateLoanPayable(curr);
        if (curr.type === 'taken') {
          acc.totalTaken += calc.total;
        } else {
          acc.totalGiven += calc.total;
        }
      }
      return acc;
    }, { totalTaken: 0, totalGiven: 0 });
  }, [loans]);

  const totalOutstanding = Math.abs(summary.totalTaken - summary.totalGiven);
  const netStatus = summary.totalGiven >= summary.totalTaken ? 'asset' : 'liability';

  const getRemainingDays = (dueDate: string) => {
    const today = new Date();
    const target = new Date(dueDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyColor = (days: number) => {
    if (days < 0) return 'text-rose-500 bg-rose-500/10';
    if (days <= 3) return 'text-amber-500 bg-amber-500/10';
    return 'text-emerald-500 bg-emerald-500/10';
  };

  const overdueCount = loans.filter(l => l.status === 'active' && getRemainingDays(l.dueDate) < 0).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Urgency Banner */}
      {overdueCount > 0 && activeTab === 'active' && (
        <div className="bg-rose-500 text-white p-4 rounded-3xl flex items-center justify-between shadow-lg shadow-rose-500/20 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} />
            <span className="text-sm font-bold">{overdueCount} Loan{overdueCount > 1 ? 's are' : ' is'} currently overdue!</span>
          </div>
          <button onClick={() => setActiveTab('active')} className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Review Now</button>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black text-blue-500 uppercase tracking-widest flex items-center gap-3">
          <HandCoins size={28} /> Loan Center
        </h2>
        <button 
          onClick={onAdd}
          className="p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-500 active:scale-90 transition-all"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Summary Dashboard */}
      <div className="bg-slate-800 p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Net Exposure</span>
            <div className="flex items-baseline gap-2">
              <span className={`text-5xl font-black ${netStatus === 'asset' ? 'text-emerald-400' : 'text-blue-400'}`}>
                {currency}{totalOutstanding.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
              <span className="text-xs font-bold text-slate-500 uppercase">{netStatus}</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown size={14} className="text-blue-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Taken</span>
              </div>
              <span className="text-sm font-black text-white">{currency}{summary.totalTaken.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100, (summary.totalTaken / (summary.totalTaken + summary.totalGiven || 1)) * 100)}%` }} 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={14} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Given</span>
              </div>
              <span className="text-sm font-black text-white">{currency}{summary.totalGiven.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100, (summary.totalGiven / (summary.totalTaken + summary.totalGiven || 1)) * 100)}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-800 p-1 rounded-2xl border border-slate-700">
        <button 
          onClick={() => setActiveTab('active')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'active' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          Active Ledgers
        </button>
        <button 
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'completed' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}
        >
          Completed Records
        </button>
      </div>

      {/* Loan List */}
      <div className="space-y-4">
        {filteredLoans.length > 0 ? filteredLoans.map((l) => {
          const calc = calculateLoanPayable(l);
          const remDays = getRemainingDays(l.dueDate);
          const isTaken = l.type === 'taken';
          
          return (
            <div key={l.id} className="bg-slate-800/80 border border-slate-700 p-6 rounded-[2rem] hover:border-slate-500 transition-all group shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
                <div className="flex gap-4 items-center">
                  <div className={`w-14 h-14 rounded-3xl flex items-center justify-center shrink-0 ${isTaken ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    {isTaken ? <TrendingDown size={28} /> : <TrendingUp size={28} />}
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-white group-hover:text-blue-400 transition-colors">{l.person}</h4>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[10px] font-bold text-slate-500 uppercase">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(l.date).toLocaleDateString()}</span>
                      <span className="text-slate-700">|</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> Due: {new Date(l.dueDate).toLocaleDateString()}</span>
                    </div>
                    {l.status === 'active' && (
                      <div className={`mt-3 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest w-fit ${getUrgencyColor(remDays)}`}>
                        {remDays < 0 ? `Overdue ${Math.abs(remDays)} days` : remDays === 0 ? 'Due Today' : `${remDays} days remaining`}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 w-full sm:w-auto">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Payable Amount</span>
                  <div className={`text-2xl font-black ${isTaken ? 'text-blue-400' : 'text-emerald-400'}`}>
                    {currency}{calc.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </div>
                  {l.interestRate > 0 && (
                    <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1 uppercase tracking-tighter">
                      <Percent size={10} /> {l.interestRate}% {l.interestType}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 mt-4">
                    {l.status === 'active' && (
                      <button 
                        onClick={() => onToggleStatus(l.id)}
                        className="p-3 bg-emerald-600/10 text-emerald-500 border border-emerald-500/20 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all active:scale-90"
                        title="Mark as Paid"
                      >
                        <Check size={18} />
                      </button>
                    )}
                    <button 
                      onClick={() => onDelete(l.id)}
                      className="p-3 bg-slate-700/50 text-slate-400 border border-slate-700 rounded-2xl hover:bg-rose-600 hover:text-white hover:border-rose-500 transition-all active:scale-90"
                      title="Delete Entry"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-[3rem]">
            <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 opacity-40">
              <History size={32} />
            </div>
            <p className="text-sm font-black uppercase tracking-widest text-slate-600">No {activeTab} ledgers found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoansRoom;
