
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowUpRight, Ban } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useMemo } from 'react';

interface Transaction {
    id: string;
    type: 'উপার্জন' | 'উত্তোলন';
    description: string;
    amount: number;
    date: string;
    status: 'সম্পন্ন' | 'অপেক্ষমান' | 'ব্যর্থ';
}

export default function HistoryPage() {
    const { userData, loading } = useAppContext();

    const transactions = useMemo(() => {
        if (!userData || !userData.transactions) return [];
        return Object.keys(userData.transactions).map(key => ({
            id: key,
            ...userData.transactions[key]
        })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [userData]);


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
