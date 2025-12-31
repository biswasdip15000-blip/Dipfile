
export type TransactionType = 'expense' | 'earning';

export enum ExpenseCategory {
  Food = 'Food',
  Travel = 'Travel',
  Shopping = 'Shopping',
  Bills = 'Bills',
  Misc = 'Misc'
}

export enum EarningType {
  Salary = 'Salary',
  Gift = 'Gift',
  Investment = 'Investment',
  Freelance = 'Freelance',
  Other = 'Other'
}

export enum PaymentMethod {
  Cash = 'Cash',
  Card = 'Card',
  Bank = 'Bank',
  Bkash = 'Bkash',
  Nagad = 'Nagad',
  Mobile = 'Mobile'
}

export interface UserAccount {
  username: string;
  password?: string;
  uid: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryOrSourceType: string;
  paymentMethodOrNotes: string;
}

export type InterestType = 'none' | 'weekly' | 'monthly' | 'yearly';

export interface Loan {
  id: string;
  type: 'taken' | 'given';
  person: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'active' | 'completed';
  notes?: string;
  interestRate: number;
  interestType: InterestType;
}

export interface FinancialStats {
  balance: number;
  totalEarnings: number;
  totalExpenses: number;
}

export type Room = 'HOME' | 'EXPENSES' | 'EARNINGS' | 'LOANS' | 'REPORT' | 'PROFILE' | 'AUTH';
