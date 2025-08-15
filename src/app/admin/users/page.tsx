
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState, useMemo } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, get, update, query, orderByChild, equalTo } from "firebase/database";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { User as UserType } from '@/lib/types';
import { UserDetailsDialog } from '@/components/admin/user-details-dialog';


export default function AdminUsersPage() {
    const [allUsers, setAllUsers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const usersRef = ref(db, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const usersList: UserType[] = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setAllUsers(usersList.sort((a, b) => (b.balance || 0) - (a.balance || 0)));
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredUsers = useMemo(() => {
        if (!searchTerm) return allUsers;
        return allUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allUsers, searchTerm]);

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
            setAllUsers(prevUsers => prevUsers.map(u => u.id === editableUser.id ? { ...u, ...updates } : u));
            setSelectedUser(prev => prev ? { ...prev, ...updates } as UserType : null);

        } catch (error) {
            console.error("Failed to save user details:", error);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "তথ্য সেভ করা যায়নি।" });
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">ব্যবহারকারীগণ</h1>
                <p className="text-muted-foreground">অ্যাপ্লিকেশনের সকল ব্যবহারকারী পরিচালনা করুন।</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>সকল ব্যবহারকারীর তালিকা</CardTitle>
                    <CardDescription>এখানে আপনার অ্যাপের সকল ব্যবহারকারী দেখানো হচ্ছে।</CardDescription>
                     <div className="relative pt-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="নাম বা ইমেল দিয়ে খুঁজুন..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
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
                                ) : filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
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
