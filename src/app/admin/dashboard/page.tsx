
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Users, Activity, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { Button } from "@/components/ui/button";

interface User {
    id: string;
    name: string;
    email: string;
    balance: number;
    status: 'Active' | 'Banned';
}

interface Stats {
    totalUsers: number;
    totalEarnings: number;
    activeTasks: number;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalEarnings: 0, activeTasks: 7 });
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const usersRef = ref(db, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const usersList: User[] = Object.keys(data).map(key => ({
                    id: key,
                    name: data[key].name,
                    email: data[key].email,
                    balance: data[key].balance || 0,
                    status: data[key].status || 'Active',
                }));

                const totalUsers = usersList.length;
                const totalEarnings = usersList.reduce((acc, user) => acc + user.balance, 0);

                setUsers(usersList.sort((a, b) => b.balance - a.balance).slice(0, 10));
                setStats(prev => ({ ...prev, totalUsers, totalEarnings }));
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">অ্যাডমিন ড্যাশবোর্ড</h1>
                <p className="text-muted-foreground">অ্যাপ্লিকেশন পরিচালনার জন্য আপনার কন্ট্রোল সেন্টার।</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-full bg-primary/10">
                            <Users className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">মোট ব্যবহারকারী</p>
                            <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString('en-US')}</p>
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-full bg-emerald-500/10">
                            <DollarSign className="h-8 w-8 text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">মোট উপার্জন</p>
                            <p className="text-2xl font-bold">৳{stats.totalEarnings.toLocaleString('bn-BD')}</p>
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-full bg-sky-500/10">
                            <Activity className="h-8 w-8 text-sky-500" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">সক্রিয় কাজ</p>
                            <p className="text-2xl font-bold">{stats.activeTasks}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>শীর্ষ ব্যবহারকারী</CardTitle>
                    <CardDescription>আপনার অ্যাপের সর্বোচ্চ উপার্জনকারী ব্যবহারকারী।</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>নাম</TableHead>
                                    <TableHead className="hidden md:table-cell">ইমেল</TableHead>
                                    <TableHead className="text-right">ব্যালেন্স</TableHead>
                                    <TableHead className="text-center">স্ট্যাটাস</TableHead>
                                    <TableHead className="text-right">অ্যাকশন</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">লোড হচ্ছে...</TableCell>
                                    </TableRow>
                                ) : users.length > 0 ? (
                                    users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell className="font-medium whitespace-nowrap">{user.name}</TableCell>
                                            <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                                            <TableCell className="text-right font-semibold whitespace-nowrap">৳{user.balance.toLocaleString('bn-BD')}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {user.status === 'Active' ? 'সক্রিয়' : 'নিষিদ্ধ'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">কোনো ব্যবহারকারী পাওয়া যায়নি।</TableCell>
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

