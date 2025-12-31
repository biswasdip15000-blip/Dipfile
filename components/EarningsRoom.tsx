
import React, { useState } from 'react';
import { Search, Plus, Trash2, PieChart as PieIcon, Filter } from 'lucide-react';
import { Transaction, EarningType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface EarningsRoomProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onAdd: () => void;
  currency: string;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

const EarningsRoom: React.FC<EarningsRoomProps> = ({ transactions, onDelete, onAdd, currency }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filtered = transactions.filter(t => 
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalEarnings = filtered.reduce((acc, curr) => acc + curr.amount, 0);

  const pieData = React.useMemo(() => {
    const data: Record<string, number> = {};
    transactions.forEach(t => {
      data[t.categoryOrSourceType] = (data[t.categoryOrSourceType] || 0) + t.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-green-600">AP Earnings</h2>
        <button 
          onClick={onAdd}
          className="p-3 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 active:scale-90 transition-all"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Analytics Brief */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 h-64">
          <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
            <PieIcon size={16} /> Earnings Distribution
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none' }}
                formatter={(value: number) => `${currency}${value.toFixed(2)}`}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-green-500 text-white p-8 rounded-3xl shadow-lg flex flex-col justify-center">
          <span className="opacity-80 text-sm font-medium mb-1">Total Monthly Income</span>
          <span className="text-4xl font-black">{currency}{totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {pieData.map((d, i) => (
              <span key={d.name} className="whitespace-nowrap bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold">
                {d.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder="Search sources..."
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border-none outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm overflow-hidden border border-slate-100 dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Source</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.length > 0 ? filtered.map((t, idx) => (
                <tr key={t.id} className={`${idx % 2 === 0 ? 'bg-transparent' : 'bg-slate-50/30 dark:bg-slate-800/30'} hover:bg-green-50/50 dark:hover:bg-green-900/10 transition-colors`}>
                  <td className="px-6 py-4 text-sm font-medium">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm">{t.description}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                      {t.categoryOrSourceType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-green-600">{currency}{t.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400">
                    No earnings recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EarningsRoom;
