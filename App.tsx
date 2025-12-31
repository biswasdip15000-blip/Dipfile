
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Home, 
  Wallet, 
  TrendingUp, 
  PieChart, 
  Plus, 
  Trash2, 
  Edit3, 
  Moon, 
  Sun, 
  Download,
  Filter, 
  RefreshCcw,
  Search,
  User,
  LogOut,
  Lock,
  UserPlus,
  HandCoins,
  CheckCircle2,
  Clock,
  Percent,
  Eye,
  EyeOff,
  AlertCircle,
  Calculator,
  Info,
  ArrowLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { 
  Transaction, 
  Loan,
  Room, 
  TransactionType, 
  ExpenseCategory, 
  EarningType, 
  PaymentMethod,
  UserAccount,
  InterestType
} from './types';
import HomeRoom from './components/HomeRoom';
import ExpensesRoom from './components/ExpensesRoom';
import EarningsRoom from './components/EarningsRoom';
import LoansRoom from './components/LoansRoom';
import ReportRoom from './components/ReportRoom';
import ProfileRoom from './components/ProfileRoom';

// Utility for interest calculation
export const calculateLoanPayable = (loan: Loan) => {
  if (loan.status === 'completed' || !loan.interestRate || loan.interestType === 'none') {
    return { principal: loan.amount, interest: 0, total: loan.amount };
  }

  const startDate = new Date(loan.date);
  const now = new Date();
  const diffTime = Math.max(0, now.getTime() - startDate.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  
  let periodDays = 365; // Default to yearly
  if (loan.interestType === 'weekly') periodDays = 7;
  if (loan.interestType === 'monthly') periodDays = 30.44;

  const ratePerPeriod = loan.interestRate / 100;
  const accruedInterest = (loan.amount * ratePerPeriod * (diffDays / periodDays));
  
  return {
    principal: loan.amount,
    interest: Math.max(0, accruedInterest),
    total: loan.amount + Math.max(0, accruedInterest)
  };
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('ap_finance_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('ap_finance_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);

  useEffect(() => {
    if (currentUser) {
      const savedTrans = localStorage.getItem(`ap_finance_transactions_${currentUser.username}`);
      setTransactions(savedTrans ? JSON.parse(savedTrans) : []);
      const savedLoans = localStorage.getItem(`ap_finance_loans_${currentUser.username}`);
      setLoans(savedLoans ? JSON.parse(savedLoans) : []);
    } else {
      setTransactions([]);
      setLoans([]);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`ap_finance_transactions_${currentUser.username}`, JSON.stringify(transactions));
      localStorage.setItem(`ap_finance_loans_${currentUser.username}`, JSON.stringify(loans));
    }
  }, [transactions, loans, currentUser]);

  const [currentRoom, setCurrentRoom] = useState<Room>('HOME');
  const [currency, setCurrency] = useState('৳');
  const [showModal, setShowModal] = useState<{ open: boolean; type: TransactionType | 'loan' | null }>({
    open: false,
    type: null
  });

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const stats = useMemo(() => {
    const earnings = transactions
      .filter(t => t.type === 'earning')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const activeLoans = loans.filter(l => l.status === 'active');
    const totalBorrowed = activeLoans
      .filter(l => l.type === 'taken')
      .reduce((acc, curr) => acc + calculateLoanPayable(curr).total, 0);
    const totalLent = activeLoans
      .filter(l => l.type === 'given')
      .reduce((acc, curr) => acc + calculateLoanPayable(curr).total, 0);

    return {
      totalEarnings: earnings,
      totalExpenses: expenses,
      balance: earnings - expenses,
      totalDebt: totalBorrowed,
      totalReceivable: totalLent
    };
  }, [transactions, loans]);

  const handleLogin = (username: string, pass: string) => {
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (!user) return { success: false, message: 'Invalid username or password.' };
    if (user.password !== pass) return { success: false, message: 'Invalid username or password.' };
    
    setCurrentUser(user);
    localStorage.setItem('ap_finance_current_user', JSON.stringify(user));
    setCurrentRoom('HOME');
    return { success: true, message: `Welcome, ${user.username}!` };
  };

  const handleSignUp = (username: string, pass: string) => {
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, message: 'Username already taken.' };
    }
    const newUser: UserAccount = {
      username,
      password: pass,
      uid: 'AP-' + Math.random().toString(36).substring(2, 9).toUpperCase()
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('ap_finance_users', JSON.stringify(updatedUsers));
    setCurrentUser(newUser);
    localStorage.setItem('ap_finance_current_user', JSON.stringify(newUser));
    setCurrentRoom('HOME');
    return { success: true, message: 'Account created successfully!' };
  };

  const handleLogout = () => {
    localStorage.removeItem('ap_finance_current_user');
    setCurrentUser(null);
    setCurrentRoom('AUTH');
    // We don't necessarily need window.location.reload() here if we reset state properly, 
    // but it's a safe way to ensure the Welcome screen shows up fresh.
    window.location.reload();
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [newTransaction, ...prev]);
    setShowModal({ open: false, type: null });
  };

  const deleteTransaction = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const addLoan = (l: Omit<Loan, 'id'>) => {
    const newLoan = { ...l, id: Math.random().toString(36).substr(2, 9) };
    setLoans(prev => [newLoan, ...prev]);
    setShowModal({ open: false, type: null });
  };

  const deleteLoan = (id: string) => {
    if (confirm('Delete this loan record?')) {
      setLoans(prev => prev.filter(l => l.id !== id));
    }
  };

  const toggleLoanStatus = (id: string) => {
    setLoans(prev => prev.map(l => 
      l.id === id ? { ...l, status: l.status === 'active' ? 'completed' : 'active' } : l
    ));
  };

  const clearAllData = () => {
    if (confirm('CRITICAL: This will permanently delete all your financial history. Continue?')) {
      setTransactions([]);
      setLoans([]);
    }
  };

  if (!currentUser) {
    return <AuthRoom onLogin={handleLogin} onSignUp={handleSignUp} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-white font-['Poppins']">
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-lg px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentRoom('PROFILE')}>
             <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30 group-hover:bg-white/30 transition-colors">
                <User size={20} className="text-white" />
             </div>
             <div className="hidden sm:block text-left">
                <p className="text-[10px] text-white/70 uppercase font-bold tracking-wider leading-none">Account</p>
                <p className="text-sm font-bold text-white group-hover:underline underline-offset-2">{currentUser.username}</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs text-white/70 block uppercase font-semibold">Net Balance</span>
              <span className="text-lg font-bold text-white">
                {currency}{stats.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-20 pb-32 px-4 max-w-4xl mx-auto w-full">
        {currentRoom === 'HOME' && (
          <HomeRoom 
            stats={stats} 
            transactions={transactions} 
            currency={currency} 
            onAddExpense={() => setShowModal({ open: true, type: 'expense' })}
            onAddEarning={() => setShowModal({ open: true, type: 'earning' })}
          />
        )}
        {currentRoom === 'EXPENSES' && (
          <ExpensesRoom transactions={transactions.filter(t => t.type === 'expense')} onDelete={deleteTransaction} onAdd={() => setShowModal({ open: true, type: 'expense' })} currency={currency} />
        )}
        {currentRoom === 'EARNINGS' && (
          <EarningsRoom transactions={transactions.filter(t => t.type === 'earning')} onDelete={deleteTransaction} onAdd={() => setShowModal({ open: true, type: 'earning' })} currency={currency} />
        )}
        {currentRoom === 'LOANS' && (
          <LoansRoom loans={loans} onDelete={deleteLoan} onToggleStatus={toggleLoanStatus} onAdd={() => setShowModal({ open: true, type: 'loan' })} currency={currency} />
        )}
        {currentRoom === 'REPORT' && (
          <ReportRoom transactions={transactions} currency={currency} onClearAll={clearAllData} />
        )}
        {currentRoom === 'PROFILE' && (
          <ProfileRoom transactions={transactions} currency={currency} uid={currentUser.uid} username={currentUser.username} onLogout={handleLogout} />
        )}
      </main>

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-md bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-slate-700/50">
        <div className="flex justify-around items-center p-2">
          <NavItem icon={<Home size={20} />} label="Home" isActive={currentRoom === 'HOME'} onClick={() => setCurrentRoom('HOME')} />
          <NavItem icon={<Wallet size={20} />} label="Expenses" isActive={currentRoom === 'EXPENSES'} onClick={() => setCurrentRoom('EXPENSES')} />
          <NavItem icon={<TrendingUp size={20} />} label="Earnings" isActive={currentRoom === 'EARNINGS'} onClick={() => setCurrentRoom('EARNINGS')} />
          <NavItem icon={<HandCoins size={20} />} label="Loans" isActive={currentRoom === 'LOANS'} onClick={() => setCurrentRoom('LOANS')} />
          <NavItem icon={<PieChart size={20} />} label="Report" isActive={currentRoom === 'REPORT'} onClick={() => setCurrentRoom('REPORT')} />
        </div>
      </nav>

      {showModal.open && showModal.type !== 'loan' && (
        <TransactionModal type={showModal.type as TransactionType} onClose={() => setShowModal({ open: false, type: null })} onSubmit={addTransaction} />
      )}
      {showModal.open && showModal.type === 'loan' && (
        <LoanModal onClose={() => setShowModal({ open: false, type: null })} onSubmit={addLoan} />
      )}
    </div>
  );
};

// --- Sub-components ---

const AuthRoom: React.FC<{ 
  onLogin: (u: string, p: string) => { success: boolean, message: string }, 
  onSignUp: (u: string, p: string) => { success: boolean, message: string } 
}> = ({ onLogin, onSignUp }) => {
  const [mode, setMode] = useState<'GATEWAY' | 'LOGIN' | 'SIGNUP'>('GATEWAY');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isUsernameValid = username.length >= 4;
  const isPasswordValid = password.length >= 6;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isUsernameValid || !isPasswordValid) {
      setError('Please fix the validation errors below.');
      return;
    }

    const res = mode === 'LOGIN' ? onLogin(username, password) : onSignUp(username, password);
    
    if (res.success) {
      setSuccess(res.message);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 relative flex flex-col items-center justify-center p-6 overflow-hidden font-['Poppins']">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse delay-700"></div>

      <div className="w-full max-w-md relative z-10 p-1 bg-gradient-to-br from-white/10 to-white/5 rounded-[2.5rem] shadow-2xl backdrop-blur-xl border border-white/5">
        <div className="bg-slate-900/80 rounded-[2.3rem] p-8 md:p-10">
          
          {mode === 'GATEWAY' ? (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-500/20">
                  <HandCoins className="text-white" size={48} />
                </div>
                <h1 className="text-4xl font-black text-white tracking-tight mb-2">AP Finance</h1>
                <p className="text-slate-400 text-sm font-medium px-4">The most advanced way to track your monthly earnings, expenses, and loans.</p>
              </div>

              <div className="space-y-4 pt-4">
                <button 
                  onClick={() => setMode('LOGIN')}
                  className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl flex items-center justify-center gap-3 hover:translate-y-[-2px] transition-all"
                >
                  <Lock size={16} /> Access Dashboard <ChevronRight size={14} />
                </button>
                <button 
                  onClick={() => setMode('SIGNUP')}
                  className="w-full py-5 bg-slate-800 text-white font-black uppercase tracking-widest text-xs rounded-2xl border border-white/5 flex items-center justify-center gap-3 hover:bg-slate-700 transition-all"
                >
                  <UserPlus size={16} /> Create New Ledger
                </button>
              </div>

              <div className="flex items-center justify-center gap-6 pt-6 opacity-40">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck size={20} className="text-emerald-400" />
                  <span className="text-[8px] font-bold uppercase tracking-widest text-white">Private</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Calculator size={20} className="text-blue-400" />
                  <span className="text-[8px] font-bold uppercase tracking-widest text-white">Precise</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RefreshCcw size={20} className="text-purple-400" />
                  <span className="text-[8px] font-bold uppercase tracking-widest text-white">Cloud Sync</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between mb-8">
                <button 
                  onClick={() => { setMode('GATEWAY'); setError(''); setSuccess(''); }}
                  className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft size={24} />
                </button>
                <h2 className="text-xl font-black text-white uppercase tracking-widest">
                  {mode === 'LOGIN' ? 'Welcome Back' : 'Create Account'}
                </h2>
                <div className="w-6"></div>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2">
                  <AlertCircle className="text-rose-500 shrink-0" size={18} />
                  <p className="text-xs font-bold text-rose-500">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2">
                  <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
                  <p className="text-xs font-bold text-emerald-500">{success}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Username</label>
                  <div className="relative">
                    <User className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isUsernameValid ? 'text-indigo-400' : 'text-slate-500'}`} size={18} />
                    <input 
                      type="text" 
                      placeholder="e.g. johndoe" 
                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 focus:border-indigo-500 outline-none transition-all text-white placeholder:text-slate-600"
                      value={username} 
                      onChange={e => setUsername(e.target.value)} 
                      required 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Password</label>
                  <div className="relative">
                    <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isPasswordValid ? 'text-indigo-400' : 'text-slate-500'}`} size={18} />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full pl-12 pr-12 py-4 rounded-2xl bg-slate-800/50 border border-slate-700 focus:border-indigo-500 outline-none transition-all text-white placeholder:text-slate-600"
                      value={password} 
                      onChange={e => setPassword(e.target.value)} 
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className={`w-full py-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl mt-6 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]`}
                  disabled={!isUsernameValid || !isPasswordValid}
                >
                  {mode === 'LOGIN' ? 'Secure Login' : 'Complete Setup'}
                </button>
                
                <p className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest pt-4">
                  {mode === 'LOGIN' ? "Don't have an account?" : "Already a member?"}
                  <button 
                    type="button"
                    onClick={() => { setMode(mode === 'LOGIN' ? 'SIGNUP' : 'LOGIN'); setError(''); setSuccess(''); }}
                    className="ml-2 text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    {mode === 'LOGIN' ? 'Register Now' : 'Login Here'}
                  </button>
                </p>
              </form>
            </div>
          )}

        </div>
      </div>
      
      <p className="mt-8 text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">AP Finance v2.5 Preview</p>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }> = ({ icon, label, isActive, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 p-2 transition-all duration-300 ${isActive ? 'scale-110 active-nav-icon' : 'text-slate-400'}`}>
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

const TransactionModal: React.FC<{ type: TransactionType, onClose: () => void, onSubmit: (t: Omit<Transaction, 'id'>) => void }> = ({ type, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    categoryOrSourceType: (type === 'expense' ? ExpenseCategory.Food : EarningType.Salary) as string,
    amount: '',
    paymentMethodOrNotes: (type === 'expense' ? PaymentMethod.Cash : '') as string
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;
    onSubmit({ ...formData, amount: parseFloat(formData.amount), type });
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className={`w-full max-w-md p-6 rounded-3xl shadow-2xl bg-slate-800 text-white border border-slate-700`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-white uppercase tracking-widest">{type === 'expense' ? 'Add Expense' : 'Add Earning'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><Plus className="rotate-45" size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Date</label>
            <input type="date" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Description</label>
            <input type="text" placeholder="e.g. Dinner with friends..." className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Category</label>
              <select className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white appearance-none" value={formData.categoryOrSourceType} onChange={e => setFormData({...formData, categoryOrSourceType: e.target.value})}>
                {type === 'expense' ? Object.values(ExpenseCategory).map(cat => <option key={cat} value={cat}>{cat}</option>) : Object.values(EarningType).map(src => <option key={src} value={src}>{src}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Amount</label>
              <input type="number" placeholder="0.00" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white font-bold" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="w-full py-5 mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black rounded-2xl shadow-lg hover:opacity-90 active:scale-95 transition-all">Confirm Entry</button>
        </form>
      </div>
    </div>
  );
};

const LoanModal: React.FC<{ onClose: () => void, onSubmit: (l: Omit<Loan, 'id'>) => void }> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    type: 'taken' as 'taken' | 'given',
    person: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    interestRate: '',
    interestType: 'none' as InterestType,
    status: 'active' as 'active'
  });

  const projectedStats = useMemo(() => {
    const amountVal = parseFloat(formData.amount) || 0;
    const rateVal = parseFloat(formData.interestRate) || 0;
    const startDate = new Date(formData.date);
    const endDate = new Date(formData.dueDate);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate || formData.interestType === 'none' || rateVal <= 0) {
      return { interest: 0, total: amountVal, diffDays: 0 };
    }

    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let periodDays = 365;
    if (formData.interestType === 'weekly') periodDays = 7;
    if (formData.interestType === 'monthly') periodDays = 30.44;

    const ratePerPeriod = rateVal / 100;
    const interest = amountVal * ratePerPeriod * (diffDays / periodDays);

    return {
      interest,
      total: amountVal + interest,
      diffDays
    };
  }, [formData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.person || !formData.amount || !formData.dueDate) return;
    onSubmit({ 
      ...formData, 
      amount: parseFloat(formData.amount), 
      interestRate: parseFloat(formData.interestRate || '0'), 
      status: 'active' 
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md p-6 rounded-[2rem] shadow-2xl bg-slate-800 text-white border border-slate-700 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-indigo-400 uppercase tracking-widest">New Loan Ledger</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><Plus className="rotate-45" size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2 p-1 bg-slate-700/50 rounded-2xl">
            <button type="button" onClick={() => setFormData({...formData, type: 'taken'})} className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${formData.type === 'taken' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>Taken</button>
            <button type="button" onClick={() => setFormData({...formData, type: 'given'})} className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${formData.type === 'given' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>Given</button>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Party Name</label>
            <input type="text" placeholder="Borrower or Lender name" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white" value={formData.person} onChange={e => setFormData({...formData, person: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Amount</label>
              <input type="number" placeholder="0.00" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white font-bold" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Interest Cycle</label>
              <select className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white appearance-none" value={formData.interestType} onChange={e => setFormData({...formData, interestType: e.target.value as InterestType})}>
                <option value="none">No Interest</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Rate (%)</label>
              <input type="number" disabled={formData.interestType === 'none'} placeholder="Rate %" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white font-bold disabled:opacity-20" value={formData.interestRate} onChange={e => setFormData({...formData, interestRate: e.target.value})} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Due Date</label>
              <input type="date" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 ml-1 block">Date Taken</label>
            <input type="date" className="w-full p-4 rounded-2xl bg-slate-700 border-none outline-none focus:ring-2 focus:ring-indigo-500 text-white" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          </div>

          {/* Real-time Calculation Display */}
          {formData.interestType !== 'none' && (parseFloat(formData.amount) > 0) && (
            <div className="mt-4 p-5 bg-indigo-600/10 border border-indigo-500/30 rounded-3xl space-y-3 animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-2 mb-2">
                <Calculator size={16} className="text-indigo-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Projection Summary</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Total Interest</span>
                  <span className="text-sm font-black text-white">৳{projectedStats.interest.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Duration</span>
                  <span className="text-sm font-black text-white">{projectedStats.diffDays} Days</span>
                </div>
              </div>
              <div className="pt-2 border-t border-indigo-500/20">
                <span className="text-[9px] uppercase font-bold text-slate-500 block">Final Projected Payable</span>
                <span className="text-lg font-black text-indigo-400">৳{projectedStats.total.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>
              <p className="text-[9px] text-slate-500 leading-tight italic flex gap-2 items-start">
                <Info size={10} className="shrink-0 mt-0.5" />
                This is a simple interest projection based on a {formData.interestType} cycle from the start date to the due date.
              </p>
            </div>
          )}

          <button type="submit" className="w-full py-5 mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-lg hover:opacity-90 active:scale-95 transition-all">Submit Loan Record</button>
        </form>
      </div>
    </div>
  );
};

export default App;
