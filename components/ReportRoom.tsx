
import React, { useMemo } from 'react';
import { 
  BarChart as BarChartIcon, 
  Download, 
  TrendingUp, 
  Target, 
  Calendar,
  AlertCircle,
  RefreshCcw,
  Activity,
  ChevronRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  AreaChart,
  Area,
  ReferenceLine
} from 'recharts';
import { Transaction } from '../types';

interface ReportRoomProps {
  transactions: Transaction[];
  currency: string;
  onClearAll: () => void;
}

const ReportRoom: React.FC<ReportRoomProps> = ({ transactions, currency, onClearAll }) => {
  // Aggregate Stats
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const categoryTotals: Record<string, number> = {};
    const sourceTotals: Record<string, number> = {};

    transactions.forEach(t => {
      if (t.type === 'earning') {
        income += t.amount;
        sourceTotals[t.categoryOrSourceType] = (sourceTotals[t.categoryOrSourceType] || 0) + t.amount;
      } else {
        expense += t.amount;
        categoryTotals[t.categoryOrSourceType] = (categoryTotals[t.categoryOrSourceType] || 0) + t.amount;
      }
    });

    const highestExpenseCat = Object.entries(categoryTotals).sort((a,b) => b[1] - a[1])[0]?.[0] || 'N/A';
    const topEarningSrc = Object.entries(sourceTotals).sort((a,b) => b[1] - a[1])[0]?.[0] || 'N/A';
    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
    
    const uniqueMonths = new Set(transactions.map(t => t.date.substring(0, 7))).size || 1;
    const avgMonthlySpending = expense / uniqueMonths;

    return {
      income,
      expense,
      highestExpenseCat,
      topEarningSrc,
      savingsRate,
      avgMonthlySpending
    };
  }, [transactions]);

  // Equity Curve Data (Trading Style)
  const equityData = useMemo(() => {
    if (transactions.length === 0) return [];
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const aggregated: Record<string, { income: number; expense: number }> = {};
    sorted.forEach(t => {
      if (!aggregated[t.date]) aggregated[t.date] = { income: 0, expense: 0 };
      if (t.type === 'earning') aggregated[t.date].income += t.amount;
      else aggregated[t.date].expense += t.amount;
    });
    const dates = Object.keys(aggregated).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    let runningBalance = 0;
    return dates.map(date => {
      const dayData = aggregated[date];
      runningBalance += (dayData.income - dayData.expense);
      return {
        date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        balance: runningBalance
      };
    });
  }, [transactions]);

  const barChartData = [
    { name: 'Income', amount: stats.income, color: '#10b981' },
    { name: 'Expenses', amount: stats.expense, color: '#ef4444' }
  ];

  const isUp = equityData.length > 1 && equityData[equityData.length - 1].balance >= equityData[0].balance;
  const chartColor = isUp ? '#10b981' : '#ef4444';

  const exportPDF = () => alert("Exporting full report...");

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
          <Activity className="text-indigo-400" size={24} />
          Market Analytics
        </h2>
        <div className="flex items-center gap-2 text-slate-400 text-xs bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
          <Calendar size={12} />
          <span>Lifetime Financial Performance</span>
        </div>
      </div>

      {/* Hero Equity Chart Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex justify-between items-end bg-slate-900/50">
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-black mb-1">Equity Growth Curve</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{currency}{(stats.income - stats.expense).toLocaleString()}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isUp ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {isUp ? '▲' : '▼'} {stats.savingsRate.toFixed(1)}% Yield
              </span>
            </div>
          </div>
          <div className="hidden sm:flex gap-2">
            {['1D', '1W', '1M', 'YTD', 'ALL'].map(t => (
              <button key={t} className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-colors ${t === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>{t}</button>
            ))}
          </div>
        </div>
        
        <div className="h-80 w-full p-6">
          {equityData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={equityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="equityColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColor} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="date" hide />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b', padding: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ color: '#64748b', fontSize: '10px', marginBottom: '4px' }}
                />
                <ReferenceLine y={0} stroke="#334155" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="balance" stroke={chartColor} fillOpacity={1} fill="url(#equityColor)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-600 italic text-sm">Insufficient data points to render curve.</div>
          )}
        </div>
      </div>

      {/* Aggregate Flow Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-bold flex items-center gap-2 text-white uppercase text-xs tracking-widest">
              <BarChartIcon size={16} className="text-indigo-400" /> Aggregate Revenue vs Liabilities
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 700}} />
                <YAxis hide />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="amount" radius={[12, 12, 0, 0]} barSize={60}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insight Cards */}
        <div className="space-y-4">
           <InsightRow label="Highest Cost" value={stats.highestExpenseCat} icon={<AlertCircle size={16} className="text-rose-400" />} />
           <InsightRow label="Prime Source" value={stats.topEarningSrc} icon={<TrendingUp size={16} className="text-emerald-400" />} />
           <InsightRow label="Monthly Avg" value={`${currency}${stats.avgMonthlySpending.toFixed(0)}`} icon={<Calendar size={16} className="text-sky-400" />} />
           <InsightRow label="Savings Target" value={`${stats.savingsRate.toFixed(1)}%`} icon={<Target size={16} className="text-purple-400" />} />
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-4">
        <button 
          onClick={exportPDF}
          className="w-full flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white rounded-[2rem] font-black shadow-xl hover:bg-indigo-500 transition-all active:scale-95 group"
        >
          <Download size={22} className="group-hover:translate-y-0.5 transition-transform" /> 
          Export Financial Audit
        </button>
        <button 
          onClick={onClearAll}
          className="w-full py-4 text-rose-500/60 text-xs font-bold uppercase tracking-widest hover:text-rose-500 transition-colors"
        >
          <div className="flex items-center justify-center gap-2">
            <RefreshCcw size={14} /> Wipe All Ledger Data
          </div>
        </button>
      </div>
    </div>
  );
};

const InsightRow: React.FC<{ label: string, value: string, icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="bg-slate-800/60 p-5 rounded-[2rem] border border-slate-700/50 flex items-center justify-between group hover:border-slate-500 transition-all">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-slate-900 rounded-xl group-hover:scale-110 transition-transform">{icon}</div>
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 font-black uppercase tracking-tighter">{label}</span>
        <span className="text-sm font-bold text-white truncate max-w-[120px]">{value}</span>
      </div>
    </div>
    <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-colors" />
  </div>
);

export default ReportRoom;
