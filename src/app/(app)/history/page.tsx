
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowUpRight, Ban } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ref, onValue, off } from "firebase/database";
import { db } from "@/lib/firebase";

interface Transaction {
    id: string;
    type: 'উপার্জন' | 'উত্তোলন';
    description: string;
    amount: number;
    date: string;
    status: 'সম্পন্ন' | 'অপেক্ষমান' | 'ব্যর্থ';
}

export default function HistoryPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
                    setUserId(user.uid);
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
            }
        }
    }, []);

    useEffect(() => {
        if (!userId) return;

        const transactionsRef = ref(db, `users/${userId}/transactions`);
        
        const listener = onValue(transactionsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const transactionsList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                setTransactions(transactionsList);
            } else {
                setTransactions([]);
            }
            setLoading(false);
        });

        // Cleanup listener on component unmount
        return () => {
            off(transactionsRef, 'value', listener);
        };

    }, [userId]);


    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">লেনদেনের ইতিহাস</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>সর্বশেষ লেনদেন</CardTitle>
                    <CardDescription>আপনার সাম্প্রতিক লেনদেনের তালিকা।</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>বিবরণ</TableHead>
                                <TableHead className="text-right">পরিমাণ</TableHead>
                                <TableHead className="text-right">স্ট্যাটাস</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">লোড হচ্ছে...</TableCell>
                                </TableRow>
                            ) : transactions.length > 0 ? (
                                transactions.map((tx) => (
                                    <TableRow key={tx.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {tx.type === 'উপার্জন' ? 
                                                    <span className="p-2 bg-green-500/10 rounded-full"><ArrowDownLeft className="h-5 w-5 text-green-500" /></span> :
                                                    <span className="p-2 bg-red-500/10 rounded-full"><ArrowUpRight className="h-5 w-5 text-red-500" /></span>
                                                }
                                                <div>
                                                    <p className="font-bold text-slate-700">{tx.description}</p>
                                                    <p className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric'})}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className={`text-right font-bold text-lg ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {tx.amount > 0 ? '+' : ''}৳{Math.abs(tx.amount)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant={tx.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                                                className={`${
                                                    tx.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                                                    : tx.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                                                    : 'bg-red-100 text-red-700'
                                                }`}
                                            >
                                                {tx.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                     <TableCell colSpan={3} className="text-center h-24">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Ban className="w-10 h-10 text-slate-400" />
                                            <p className="text-slate-500">এখনো কোনো লেনদেন হয়নি।</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
