
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowUpRight, Ban, Coins } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useMemo, useState } from 'react';
import type { Transaction } from '@/lib/types';
import { WithdrawalDetailsDialog } from '@/components/admin/withdrawal-details-dialog';


export default function HistoryPage() {
    const { userData, loading, settings } = useAppContext();
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const coinValue = useMemo(() => settings?.coinValue || 100, [settings]);

    const transactions = useMemo(() => {
        if (!userData || !userData.transactions) return [];
        return Object.keys(userData.transactions).map(key => ({
            id: key,
            ...userData.transactions[key]
        })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) as Transaction[];
    }, [userData]);
    
    const openDetailsDialog = (tx: Transaction) => {
        setSelectedTransaction(tx);
        setIsDetailsOpen(true);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">লেনদেনের ইতিহাস</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>সর্বশেষ লেনদেন</CardTitle>
                    <CardDescription>আপনার সাম্প্রতিক লেনদেনের তালিকা।</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="divide-y divide-slate-100">
                        {loading ? (
                            <div className="text-center h-24 flex items-center justify-center">লোড হচ্ছে...</div>
                        ) : transactions.length > 0 ? (
                            transactions.map((tx) => (
                                <div key={tx.id} onClick={() => openDetailsDialog(tx)} className="flex items-center justify-between py-4 cursor-pointer hover:bg-slate-50 -mx-2 px-2 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-slate-100 rounded-full">
                                            {tx.type === 'উপার্জন' ? 
                                                <ArrowDownLeft className="h-5 w-5 text-green-500" /> :
                                                <ArrowUpRight className="h-5 w-5 text-red-500" />
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 truncate">{tx.description}</p>
                                            <p className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric'})}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0 ml-4">
                                         <p className={`font-bold text-lg ${tx.type === 'উপার্জন' ? 'text-green-600' : 'text-red-600'}`}>
                                            {tx.type === 'উপার্জন' ? `+${Math.abs(tx.amount).toLocaleString('en-US')} AB` : `-৳${Math.abs(tx.amount).toLocaleString('bn-BD')}`}
                                        </p>
                                        <Badge variant={tx.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                                            className={`${
                                                tx.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                                                : tx.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                                                : 'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            {tx.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))
                        ) : (
                             <div className="text-center h-24 flex items-center justify-center">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <Ban className="w-10 h-10 text-slate-400" />
                                    <p className="text-slate-500">এখনো কোনো লেনদেন হয়নি।</p>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <WithdrawalDetailsDialog 
                request={selectedTransaction}
                isOpen={isDetailsOpen}
                onOpenChange={setIsDetailsOpen}
            />
        </div>
    );
}
