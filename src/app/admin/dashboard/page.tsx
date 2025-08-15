
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Users, Activity, Loader2, Edit, X, Banknote, Settings, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, get, query, orderByChild, equalTo } from "firebase/database";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { update } from "firebase/database";
import type { User as UserType } from '@/lib/types';
import { UserDetailsDialog } from '@/components/admin/user-details-dialog';


const allTasks = [
    { id: 'spin', title: "স্পিন হুইল" },
    { id: 'math', title: "ম্যাথ কুইজ" },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড" },
    { id: 'memory-match', title: "মেমরি ম্যাচ" },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান" },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান" },
    { id: 'refer', title: "রেফার করুন" },
    { id: 'video', title: "ভিডিও দেখুন" },
    { id: 'offers', title: "অন্যান্য" },
]

interface Stats {
    totalUsers: number;
    totalEarnings: number;
    activeTasks: number | null;
    totalTasks: number;
    pendingWithdrawals: number;
    newUsersToday: number;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalEarnings: 0, activeTasks: null, totalTasks: allTasks.length, pendingWithdrawals: 0, newUsersToday: 0 });
    const [topUsers, setTopUsers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const usersRef = ref(db, 'users');
        const unsubscribeUsers = onValue(usersRef, (snapshot) => {
            let usersList: UserType[] = [];
            let totalEarnings = 0;
            let newUsersTodayCount = 0;
            const today = new Date().toDateString();

            if (snapshot.exists()) {
                const data = snapshot.val();
                usersList = Object.keys(data).map(key => {
                    const user = { id: key, ...data[key] };
                    
                    if (user.createdAt && new Date(user.createdAt).toDateString() === today) {
                        newUsersTodayCount++;
                    }

                    if (user.transactions) {
                        totalEarnings += Object.values(user.transactions)
                            .filter((tx: any) => tx.type === 'উপার্জন')
                            .reduce((acc: number, tx: any) => acc + (tx.amount || 0), 0);
                    }
                    return user;
                });
            }
            
            const totalUsers = usersList.length;
            const sortedUsers = [...usersList].sort((a, b) => (b.balance || 0) - (a.balance || 0));
            
            setTopUsers(sortedUsers.slice(0, 10));
            setStats(prev => ({ ...prev, totalUsers, totalEarnings, newUsersToday: newUsersTodayCount }));
            setLoading(false);
        });
        
        const tasksRef = ref(db, 'settings/tasks');
        const unsubscribeTasks = onValue(tasksRef, (snapshot) => {
            const taskSettings = snapshot.val() || {};
            const activeCount = allTasks.reduce((count, task) => {
                const isEnabled = taskSettings[task.id]?.enabled !== false;
                return isEnabled ? count + 1 : count;
            }, 0);
            setStats(prev => ({ ...prev, activeTasks: activeCount }));
        });


        const withdrawalRef = ref(db, 'withdrawalRequests');
        const unsubscribeWithdrawals = onValue(withdrawalRef, (snapshot) => {
            let pendingCount = 0;
            if (snapshot.exists()) {
                const data = snapshot.val();
                pendingCount = Object.values(data).filter((req: any) => req.status === 'অপেক্ষমান').length;
            }
             setStats(prev => ({...prev, pendingWithdrawals: pendingCount}));
        });

        return () => {
            unsubscribeUsers();
            unsubscribeTasks();
            unsubscribeWithdrawals();
        };
    }, []);

    const handleUserClick = async (user: UserType) => {
        try {
            const userRef = ref(db, `users/${user.id}`);
            const snapshot = await get(userRef);
            if (snapshot.exists()) {
                const fullUserData = { id: user.id, ...snapshot.val() };
                 // Fetch users referred by this user
                if (fullUserData.referrals > 0) {
                    const referredUsersQuery = query(ref(db, 'users'), orderByChild('referredBy'), equalTo(fullUserData.referralCode));
                    const referredUsersSnapshot = await get(referredUsersQuery);
                    if (referredUsersSnapshot.exists()) {
                        const referredUsersData = referredUsersSnapshot.val();
                        fullUserData.referredUsers = Object.keys(referredUsersData).map(key => ({
                             id: key,
                             name: referredUsersData[key].name,
                             email: referredUsersData[key].email,
                             createdAt: referredUsersData[key].createdAt,
                        }));
                    }
                }
                setSelectedUser(fullUserData);
                setIsDetailsOpen(true);
            }
        } catch (error) {
            console.error("Failed to fetch user details:", error);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "ব্যবহারকারীর তথ্য আনা যায়নি।" });
        }
    };
    
    const handleSave = async (editableUser: Partial<UserType>) => {
        if (!editableUser || !editableUser.id) return;
        try {
            const userRef = ref(db, `users/${editableUser.id}`);
            const updates: Partial<UserType> = {
                name: editableUser.name,
                balance: Number(editableUser.balance) || 0,
                status: editableUser.status,
            };
            await update(userRef, updates);
            toast({ title: "সফল", description: "ব্যবহারকারীর তথ্য আপডেট করা হয়েছে।" });
            
            // Optimistically update local state
            setTopUsers(prevUsers => prevUsers.map(u => u.id === editableUser.id ? { ...u, ...updates } : u));
            setSelectedUser(prev => prev ? { ...prev, ...updates } as UserType : null);

        } catch (error) {
            console.error("Failed to save user details:", error);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "তথ্য সেভ করা যায়নি।" });
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">অ্যাডমিন ড্যাশবোর্ড</h1>
                <p className="text-muted-foreground">অ্যাপ্লিকেশন পরিচালনার জন্য আপনার কন্ট্রোল সেন্টার।</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                 <Link href="/admin/users" className="lg:col-span-1 xl:col-span-1">
                    <Card className="hover:bg-slate-100 transition-colors h-full">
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
                 </Link>
                 <Link href="/admin/new-users" className="lg:col-span-1 xl:col-span-1">
                    <Card className="hover:bg-slate-100 transition-colors h-full">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <UserPlus className="h-8 w-8 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">আজকের নতুন</p>
                                <p className="text-2xl font-bold">{stats.newUsersToday.toLocaleString('en-US')}</p>
                            </div>
                        </CardContent>
                    </Card>
                 </Link>
                 <Link href="/admin/earnings" className="lg:col-span-2 xl:col-span-2">
                    <Card className="hover:bg-slate-100 transition-colors h-full">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-emerald-500/10">
                                <DollarSign className="h-8 w-8 text-emerald-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">মোট উপার্জন</p>
                                <p className="text-2xl font-bold">৳{stats.totalEarnings.toLocaleString('bn-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                        </CardContent>
                    </Card>
                 </Link>
                <Link href="/admin/withdrawals" className="lg:col-span-1 xl:col-span-1">
                     <Card className="hover:bg-slate-100 transition-colors h-full">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-amber-500/10">
                                <Banknote className="h-8 w-8 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">পেন্ডিং উইথড্রল</p>
                                <p className="text-2xl font-bold">{stats.pendingWithdrawals}</p>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
                 <Link href="/admin/tasks" className="lg:col-span-1 xl:col-span-1">
                    <Card className="hover:bg-slate-100 transition-colors h-full">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-sky-500/10">
                                <Activity className="h-8 w-8 text-sky-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">সক্রিয় কাজ</p>
                                <p className="text-2xl font-bold">
                                    {stats.activeTasks !== null ? `${stats.activeTasks} / ${stats.totalTasks}` : <Loader2 className="h-6 w-6 animate-spin"/>}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                 </Link>
                 <Link href="/admin/settings" className="lg:col-span-1 xl:col-span-1">
                    <Card className="hover:bg-slate-100 transition-colors h-full">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-orange-500/10">
                                <Settings className="h-8 w-8 text-orange-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">সেটিংস</p>
                                <p className="text-2xl font-bold">গেম পরিচালনা</p>
                            </div>
                        </CardContent>
                    </Card>
                 </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>শীর্ষ ব্যবহারকারী</CardTitle>
                    <CardDescription>আপনার অ্যাপের সর্বোচ্চ উপার্জনকারী ১০ জন ব্যবহারকারী।</CardDescription>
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
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                        </TableCell>
                                    </TableRow>
                                ) : topUsers.length > 0 ? (
                                    topUsers.map((user) => (
                                        <TableRow key={user.id} onClick={() => handleUserClick(user)} className="cursor-pointer">
                                            <TableCell className="font-medium whitespace-nowrap">{user.name}</TableCell>
                                            <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                                            <TableCell className="text-right font-semibold whitespace-nowrap">৳{(user.balance || 0).toLocaleString('bn-BD')}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {user.status === 'Active' ? 'সক্রিয়' : 'নিষিদ্ধ'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">কোনো ব্যবহারকারী পাওয়া যায়নি।</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <UserDetailsDialog
                user={selectedUser}
                isOpen={isDetailsOpen}
                onOpenChange={setIsDetailsOpen}
                onSave={handleSave}
            />

        </div>
    );
}
