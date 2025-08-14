
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, DollarSign, Users, Activity, Eye } from "lucide-react";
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
    status: 'Active' | 'Banned'; // Assuming status can be these values
}

interface Stats {
    totalUsers: number;
    totalEarnings: number;
    activeTasks: number; // This can be a static value for now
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

                setUsers(usersList.slice(0, 10)); // Show latest 10 users for example
                setStats(prev => ({ ...prev, totalUsers, totalEarnings }));
            }
            setLoading(false);
        });

        // Cleanup listener on component unmount
        return () => unsubscribe();
    }, []);


    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">অ্যাডমিন ড্যাশবোর্ড</h1>
                <p className="text-muted-foreground">অ্যাপ্লিকেশন পরিচালনার জন্য আপনার কন্ট্রোল সেন্টার।</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">মোট ব্যবহারকারী</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString('en-US')}</div>
                        <p className="text-xs text-muted-foreground">লাইভ ব্যবহারকারীর সংখ্যা</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">মোট উপার্জন (ব্যালেন্স)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">৳{stats.totalEarnings.toLocaleString('bn-BD')}</div>
                        <p className="text-xs text-muted-foreground">সমস্ত ব্যবহারকারীর মোট ব্যালেন্স</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">সক্রিয় কাজ</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.activeTasks}</div>
                         <p className="text-xs text-muted-foreground">অ্যাপে উপলব্ধ কাজের সংখ্যা</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>সাম্প্রতিক ব্যবহারকারী</CardTitle>
                    <CardDescription>আপনার সাম্প্রতিক রেজিস্টার্ড ব্যবহারকারীদের দেখুন।</CardDescription>
                </CardHeader>
                <CardContent>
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
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                                        <TableCell className="text-right">৳{user.balance.toLocaleString('bn-BD')}</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {user.status}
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
                </CardContent>
            </Card>
        </div>
    );
}
