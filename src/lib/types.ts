
import type { LucideIcon, icons } from "lucide-react";

type IconName = keyof typeof icons;

export interface Task {
  id: string;
  title: string;
  description: string;
  earning: number;
  timeToComplete: string;
  iconName: IconName;
  category: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  balance: number;
  daily_earnings: number;
  status: 'Active' | 'Banned';
  createdAt?: string;
  referralCode?: string;
  referrals?: number;
  transactions: { [key: string]: Transaction };
  referredUsers?: { id: string, name: string, email: string, createdAt: string }[];
}

export interface Transaction {
    id: string;
    type: 'উপার্জন' | 'উত্তোলন';
    description: string;
    amount: number;
    date: string;
    status: 'সম্পন্ন' | 'অপেক্ষমান' | 'ব্যর্থ';
    accountNumber?: string;
    failureReason?: string;
    method?: string;
}

export interface WithdrawalRequest {
    id: string;
    userId: string;
    userName: string;
    amount: number;
    method: string;
    accountNumber: string;
    date: string;
    status: 'সম্পন্ন' | 'অপেক্ষমান' | 'ব্যর্থ';
    failureReason?: string;
}
