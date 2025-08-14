'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

const mockTransactions = [
    { id: 1, type: 'উপার্জন', description: 'ডেইলি বোনাস', amount: 10, date: '2024-07-22', status: 'সম্পন্ন' },
    { id: 2, type: 'উপার্জন', description: 'স্পিন হুইল', amount: 5, date: '2024-07-22', status: 'সম্পন্ন' },
    { id: 3, type: 'উত্তোলন', description: 'বিকাশ', amount: -500, date: '2024-07-21', status: 'সম্পন্ন' },
    { id: 4, type: 'উপার্জন', description: 'ম্যাথ কুইজ', amount: 15, date: '2024-07-20', status: 'সম্পন্ন' },
    { id: 5, type: 'উত্তোলন', description: 'নগদ', amount: -1000, date: '2024-07-19', status: 'অপেক্ষমান' },
];

export default function HistoryPage() {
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
                                <TableHead>স্ট্যাটাস</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockTransactions.map((tx) => (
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
                                            className={`${tx.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}
                                        >
                                            {tx.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
