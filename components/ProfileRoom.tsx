
import React, { useMemo } from 'react';
import { 
  User, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  History,
  Hash,
  LogOut
} from 'lucide-react';
import { Transaction } from '../types';

interface ProfileRoomProps {
  transactions: Transaction[];
  currency: string;
  uid: string;
  username: string;
  onLogout: () => void;
}

const ProfileRoom: React.FC<ProfileRoomProps> = ({ transactions, currency, uid, username, onLogout }) => {
  // Group transactions by month
  const monthlyData = useMemo(() => {
    const months: Record<string, { income: number; expense: number }> = {};
    
    // Create sorted list of months from all transactions
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    sortedTransactions.forEach(t => {
      const date = new Date(t.date);
      const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      if (!months[monthKey]) {
        months[monthKey] = { income: 0, expense: 0 };
      }
      
      if (t.type === 'earning') {
        months[monthKey].income += t.amount;
      } else {
        months[monthKey].expense += t.amount;
      }
    });

    return Object.entries(months);
  }, [transactions]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Header Profile Info */}
      <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-slate-700 p-8 rounded-[2rem] flex flex-col items-center text-center shadow-2xl backdrop-blur-sm relative overflow-hidden">
        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center border-4 border-slate-800 shadow-xl mb-4 relative z-10">
          <User size={48} className="text-white" />
        </div>
        <h2 className="text-2xl font-black text-white mb-1 relative z-10">{username}</h2>
        <div className="flex items-center gap-2 text-slate-400 bg-slate-900/50 px-4 py-1.5 rounded-full border border-slate-800 relative z-10 mb-6">
          <Hash size={14} className="text-indigo-400" />
          <span className="text-xs font-mono tracking-wider">{uid}</span>
        </div>
        
        <button 
          onClick={onLogout}
          className="w-full max-w-[200px] flex items-center justify-center gap-2 py-3 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/30 rounded-2xl font-bold transition-all active:scale-95 group relative z-10"
        >
          <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
          Logout Account
        </button>
      </div>

      {/* Stats Summary Heading */}
      <div className="flex items-center gap-3 px-2">
        <History className="text-indigo-500" size={24} />
        <h3 className="text-xl font-bold">Financial History</h3>
      </div>

      {/* Monthly Breakdown List */}
      <div className="space-y-4">
        {monthlyData.length > 0 ? monthlyData.map(([month, data]) => (
          <div key={month} className="bg-slate-800 border border-slate-700/50 rounded-3xl p-6 shadow-sm hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-4">
              <Calendar size={12} className="text-indigo-500" />
              {month}
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-green-400 text-xs font-bold mb-1">
                  <TrendingUp size={14} /> Earnings
                </div>
                <div className="text-lg font-black text-white">
                  {currency}{data.income.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              
              <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2 text-red-400 text-xs font-bold mb-1">
                  <TrendingDown size={14} /> Expenses
                </div>
                <div className="text-lg font-black text-white">
                  {currency}{data.expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-700">
              <span className="text-slate-400 text-sm font-medium">Monthly Savings</span>
              <span className={`text-lg font-black ${(data.income - data.expense) >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
                {currency}{(data.income - data.expense).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        )) : (
          <div className="bg-slate-800 border border-slate-700/50 rounded-3xl p-12 text-center text-slate-500">
            <Calendar size={48} className="mx-auto opacity-20 mb-4" />
            <p className="text-sm font-medium">No transaction history found yet.</p>
          </div>
        )}
      </div>

      <div className="pt-4 text-center">
        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">End of History Record</p>
      </div>
    </div>
  );
};

export default ProfileRoom;
