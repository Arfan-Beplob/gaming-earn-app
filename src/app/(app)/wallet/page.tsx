'use client';

import { motion } from 'framer-motion';
import { WithdrawalCard } from '@/components/app/withdrawal-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useState, useEffect } from 'react';

const mockUser = {
    earnings: 2550,
};

const mockTransactions = [
    { id: 1, type: 'Earning', description: 'সার্ভে পূরণ করুন', amount: 50, date: '2024-07-20', status: 'Completed' },
    { id: 2, type: 'Earning', description: 'স্পেস শুটার খেলুন', amount: 100, date: '2024-07-19', status: 'Completed' },
    { id: 3, type: 'Withdrawal', description: 'বিকাশ উইথড্র', amount: -500, date: '2024-07-18', status: 'Paid' },
    { id: 4, type: 'Earning', description: 'অ্যাপটি শেয়ার করুন', amount: 200, date: '2024-07-17', status: 'Completed' },
    { id: 5, type: 'Withdrawal', description: 'নগদ উইথড্র', amount: -1000, date: '2024-07-16', status: 'Pending' },
];

export default function WalletPage() {
    const [user, setUser] = useState(mockUser);

    useEffect(() => {
        // In a real app, you would fetch user data
    }, []);

    return (
        <div className="space-y-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl font-bold font-headline tracking-tight">আমার ওয়ালেট</h1>
                <p className="text-muted-foreground">আপনার উপার্জন এবং লেনদেনের বিবরণ দেখুন।</p>
            </motion.div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div 
                    className="lg:col-span-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <WithdrawalCard currentBalance={user.earnings} />
                </motion.div>
                <motion.div 
                    className="lg:col-span-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                >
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
                                        <TableHead>তারিখ</TableHead>
                                        <TableHead>স্ট্যাটাস</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockTransactions.map((tx) => (
                                        <TableRow key={tx.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {tx.type === 'Earning' ? 
                                                        <span className="p-1.5 bg-green-500/10 rounded-full"><ArrowDownLeft className="h-4 w-4 text-green-500" /></span> :
                                                        <span className="p-1.5 bg-red-500/10 rounded-full"><ArrowUpRight className="h-4 w-4 text-red-500" /></span>
                                                    }
                                                    <span className="font-medium">{tx.description}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className={`text-right font-semibold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                {tx.amount > 0 ? '+' : ''}৳{Math.abs(tx.amount).toLocaleString('bn-BD')}
                                            </TableCell>
                                            <TableCell>{new Date(tx.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric'})}</TableCell>
                                            <TableCell>
                                                <Badge variant={tx.status === 'Completed' || tx.status === 'Paid' ? 'default' : 'secondary'}
                                                    className={`${tx.status === 'Completed' || tx.status === 'Paid' ? 'bg-green-600/80' : 'bg-yellow-600/80'} text-white`}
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
                </motion.div>
            </div>
        </div>
    );
}
