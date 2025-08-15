
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Edit, X, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState, useMemo } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, get, update } from "firebase/database";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface User {
    id: string;
    name: string;
    email: string;
    balance: number;
    status: 'Active' | 'Banned';
    createdAt?: string;
    referralCode?: string;
    referrals?: number;
    daily_earnings?: number;
}

export default function AdminNewUsersPage() {
    const [newUsers, setNewUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [editableUser, setEditableUser] = useState<Partial<User> | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const usersRef = ref(db, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const today = new Date().toDateString();
                const usersList: User[] = Object.keys(data)
                    .map(key => ({ id: key, ...data[key] }))
                    .filter(user => user.createdAt && new Date(user.createdAt).toDateString() === today)
                    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
                setNewUsers(usersList);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredUsers = useMemo(() => {
        if (!searchTerm) return newUsers;
        return newUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [newUsers, searchTerm]);

    const handleUserClick = async (user: User) => {
        try {
            const userRef = ref(db, `users/${user.id}`);
            const snapshot = await get(userRef);
            if (snapshot.exists()) {
                const fullUserData = { id: user.id, ...snapshot.val() };
                setSelectedUser(fullUserData);
                setEditableUser(fullUserData);
                setIsDetailsOpen(true);
                setIsEditing(false);
            }
        } catch (error) {
            console.error("Failed to fetch user details:", error);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "ব্যবহারকারীর তথ্য আনা যায়নি।" });
        }
    };

    const handleInputChange = (field: keyof User, value: string | number) => {
        if (editableUser) {
            setEditableUser({ ...editableUser, [field]: value });
        }
    };

    const handleSave = async () => {
        if (!editableUser || !editableUser.id) return;
        setIsSaving(true);
        try {
            const userRef = ref(db, `users/${editableUser.id}`);
            const updates: Partial<User> = {
                name: editableUser.name,
                balance: Number(editableUser.balance) || 0,
                status: editableUser.status,
            };
            await update(userRef, updates);
            toast({ title: "সফল", description: "ব্যবহারকারীর তথ্য আপডেট করা হয়েছে।" });
            setIsEditing(false);
            setSelectedUser({ ...selectedUser!, ...updates });
        } catch (error) {
            console.error("Failed to save user details:", error);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "তথ্য সেভ করা যায়নি।" });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">আজকের নতুন ব্যবহারকারী</h1>
                <p className="text-muted-foreground">আজকে যারা নতুন রেজিস্টার করেছে তাদের তালিকা।</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>আজকের নতুন ব্যবহারকারীর তালিকা</CardTitle>
                    <CardDescription>আজকে মোট {newUsers.length} জন নতুন ব্যবহারকারী যোগ দিয়েছে।</CardDescription>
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
                                        <TableCell colSpan={4} className="h-24 text-center">আজকে কোনো নতুন ব্যবহারকারী নেই।</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>ব্যবহারকারীর বিবরণ</DialogTitle>
                         <DialogDescription>
                           {isEditing ? `${selectedUser?.name}-এর তথ্য সম্পাদনা করুন।` : `${selectedUser?.name}-এর বিস্তারিত তথ্য।`}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedUser && editableUser && (
                         <div className="space-y-4 py-4">
                            {isEditing ? (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">নাম</Label>
                                        <Input id="name" value={editableUser.name || ''} onChange={(e) => handleInputChange('name', e.target.value)} disabled={isSaving} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="balance">ব্যালেন্স</Label>
                                        <Input id="balance" type="number" value={editableUser.balance || 0} onChange={(e) => handleInputChange('balance', Number(e.target.value))} disabled={isSaving}/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label htmlFor="status">স্ট্যাটাস</Label>
                                        <Select value={editableUser.status} onValueChange={(value: 'Active' | 'Banned') => handleInputChange('status', value)} disabled={isSaving}>
                                            <SelectTrigger id="status">
                                                <SelectValue placeholder="স্ট্যাটাস নির্বাচন করুন" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Active">সক্রিয়</SelectItem>
                                                <SelectItem value="Banned">নিষিদ্ধ</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <p className="text-xs text-muted-foreground">ইমেল, রেফারেল কোড ইত্যাদি পরিবর্তন করা যাবে না।</p>
                                </>
                            ) : (
                                <>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">নাম</span>
                                        <span className="font-semibold">{selectedUser.name}</span>
                                    </div>
                                     <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">ইমেল</span>
                                        <span className="font-semibold">{selectedUser.email}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">ব্যালেন্স</span>
                                        <span className="font-semibold">৳{(selectedUser.balance || 0).toLocaleString('bn-BD')}</span>
                                    </div>
                                     <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">দৈনিক উপার্জন</span>
                                        <span className="font-semibold">৳{(selectedUser.daily_earnings || 0).toLocaleString('bn-BD')}</span>
                                    </div>
                                     <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">রেফারেল কোড</span>
                                        <span className="font-mono">{selectedUser.referralCode || 'N/A'}</span>
                                    </div>
                                     <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">মোট রেফারেল</span>
                                        <span className="font-semibold">{selectedUser.referrals || 0}</span>
                                    </div>
                                     <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">স্ট্যাটাস</span>
                                         <Badge variant={selectedUser.status === 'Active' ? 'default' : 'destructive'} className={`${selectedUser.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {selectedUser.status === 'Active' ? 'সক্রিয়' : 'নিষিদ্ধ'}
                                        </Badge>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    <DialogFooter className="sm:justify-between">
                        {isEditing ? (
                             <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>বাতিল</Button>
                        ) : (
                            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>বন্ধ করুন</Button>
                        )}
                        
                        {isEditing ? (
                             <Button onClick={handleSave} disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                সেভ করুন
                            </Button>
                        ) : (
                             <Button onClick={() => setIsEditing(true)}>
                                <Edit className="mr-2 h-4 w-4" />
                                সম্পাদনা করুন
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
