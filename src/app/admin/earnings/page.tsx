
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, DollarSign, Users, Coins } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";

interface EarningSource {
    name: string;
    total: number;
    count: number;
    playerCount: number;
}

export default function AdminEarningsPage() {
    const [earnings, setEarnings] = useState<EarningSource[]>([]);
    const [totalEarnings, setTotalEarnings] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const usersRef = ref(db, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const usersData = snapshot.val();
                const earningsMap: { [key: string]: { total: number; count: number; players: Set<string> } } = {};
                let grandTotal = 0;

                Object.keys(usersData).forEach((userId) => {
                    const user = usersData[userId];
                    if (user.transactions) {
                        Object.values(user.transactions).forEach((tx: any) => {
                            if (tx.type === 'উপার্জন' && tx.amount > 0) {
                                let sourceName = tx.description || 'অন্যান্য';
                                // Group all referral transactions under one name by checking if the substring exists.
                                if (sourceName.includes('নতুন রেফার')) {
                                    sourceName = 'নতুন রেফার';
                                }

                                if (!earningsMap[sourceName]) {
                                    earningsMap[sourceName] = { total: 0, count: 0, players: new Set() };
                                }
                                earningsMap[sourceName].total += tx.amount;
                                earningsMap[sourceName].count += 1;
                                earningsMap[sourceName].players.add(userId);
                                grandTotal += tx.amount;
                            }
                        });
                    }
                });

                const earningsList: EarningSource[] = Object.keys(earningsMap)
                    .map(name => ({
                        name,
                        total: earningsMap[name].total,
                        count: earningsMap[name].count,
                        playerCount: earningsMap[name].players.size,
                    }))
                    .sort((a, b) => b.total - a.total);
                
                setEarnings(earningsList);
                setTotalEarnings(grandTotal);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">উপার্জন বিশ্লেষণ</h1>
                <p className="text-muted-foreground">বিভিন্ন উৎস থেকে মোট উপার্জনের বিস্তারিত দেখুন।</p>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                            <CardTitle>উপার্জনের উৎস</CardTitle>
                            <CardDescription>কোন কাজ থেকে কত AB Coin উপার্জন হয়েছে তার তালিকা।</CardDescription>
                        </div>
                        <div className="text-left sm:text-right">
                             <p className="text-sm text-muted-foreground">সর্বমোট উপার্জন (AB Coin)</p>
                             <p className="text-2xl font-bold text-primary flex items-center justify-end gap-2">
                                <Coins className="w-6 h-6 text-yellow-500"/>
                                <span>{totalEarnings.toLocaleString('en-US')}</span>
                             </p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="relative w-full overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="px-4" style={{ width: '40%' }}>কাজের নাম</TableHead>
                                    <TableHead className="text-center px-4" style={{ width: '20%' }}>মোট খেলোয়াড়</TableHead>
                                    <TableHead className="text-center px-4" style={{ width: '20%' }}>কতবার সম্পন্ন হয়েছে</TableHead>
                                    <TableHead className="text-right px-4" style={{ width: '20%' }}>মোট উপার্জন (AB Coin)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-48 text-center">
                                             <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                                             <p className="mt-2 text-muted-foreground">উপার্জনের তথ্য লোড হচ্ছে...</p>
                                        </TableCell>
                                    </TableRow>
                                ) : earnings.length > 0 ? (
                                    earnings.map((source) => (
                                        <TableRow key={source.name}>
                                            <TableCell className="font-medium whitespace-normal break-words px-4 py-3 text-sm">{source.name}</TableCell>
                                            <TableCell className="text-center px-4 py-3 text-sm font-semibold">{source.playerCount.toLocaleString('bn-BD')}</TableCell>
                                            <TableCell className="text-center px-4 py-3 text-sm">{source.count.toLocaleString('bn-BD')} বার</TableCell>
                                            <TableCell className="text-right font-semibold whitespace-nowrap px-4 py-3 text-sm">
                                                {source.total.toLocaleString('en-US')}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-48 text-center">
                                            <DollarSign className="mx-auto h-12 w-12 text-muted-foreground/50"/>
                                            <p className="mt-2 text-muted-foreground">এখনো কোনো উপার্জন হয়নি।</p>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
