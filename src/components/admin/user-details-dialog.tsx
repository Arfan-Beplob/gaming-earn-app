
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Edit, CheckCircle, XCircle, Clock, Send, ShieldCheck, Banknote, Coins } from 'lucide-react';
import type { User } from '@/lib/types';
import { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '../ui/separator';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, push, update } from 'firebase/database';
import { Textarea } from '../ui/textarea';

interface UserDetailsDialogProps {
  user: User | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (updatedUser: Partial<User>) => Promise<void>;
}

export function UserDetailsDialog({ user, isOpen, onOpenChange, onSave }: UserDetailsDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editableUser, setEditableUser] = useState<Partial<User> | null>(user);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [message, setMessage] = useState({ title: '', body: '' });
  const { toast } = useToast();

  useEffect(() => {
    setEditableUser(user);
    setIsEditing(false);
  }, [user]);

  const transactions = useMemo(() => {
    if (!user || !user.transactions) return [];
    return Object.keys(user.transactions)
        .map(key => ({
            id: key,
            ...user.transactions[key]
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [user]);

  const taskHistory = useMemo(() => transactions.filter(tx => tx.type === 'উপার্জন'), [transactions]);
  const paymentHistory = useMemo(() => transactions.filter(tx => tx.type === 'উত্তোলন'), [transactions]);

  const withdrawalStats = useMemo(() => {
    const stats = {
        total: 0,
        successful: 0,
        failed: 0,
        pending: 0,
    };
    paymentHistory.forEach(tx => {
        stats.total++;
        if(tx.status === 'সম্পন্ন') stats.successful++;
        else if(tx.status === 'ব্যর্থ') stats.failed++;
        else if(tx.status === 'অপেক্ষমান') stats.pending++;
    });
    return stats;
  }, [paymentHistory]);
  
  const handleInputChange = (field: keyof User, value: string | number) => {
    if (editableUser) {
        setEditableUser({ ...editableUser, [field]: value });
    }
  };

  const handleSaveChanges = async () => {
    if (!editableUser) return;
    setIsSaving(true);
    await onSave(editableUser);
    setIsSaving(false);
    setIsEditing(false);
  };

  const handleSendMessage = async () => {
    if (!user || !message.title || !message.body) {
        toast({ variant: 'destructive', title: 'ব্যর্থ', description: 'অনুগ্রহ করে শিরোনাম এবং বার্তা উভয়ই লিখুন।' });
        return;
    }
    setIsSendingMessage(true);
    try {
        const messagesRef = ref(db, `users/${user.id}/messages`);
        const newMessageRef = push(messagesRef);
        await update(newMessageRef, {
            title: message.title,
            message: message.body,
            date: new Date().toISOString(),
            read: false
        });
        toast({ title: 'সফল', description: 'বার্তা সফলভাবে পাঠানো হয়েছে।' });
        setMessage({ title: '', body: '' });
    } catch (error) {
        console.error('Failed to send message:', error);
        toast({ variant: 'destructive', title: 'ব্যর্থ', description: 'বার্তা পাঠানো যায়নি।' });
    } finally {
        setIsSendingMessage(false);
    }
  };


  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) {
        setIsEditing(false);
      }
    }}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>ব্যবহারকারীর বিবরণ: {user.name}</DialogTitle>
          <DialogDescription>
            ব্যবহারকারীর বিস্তারিত তথ্য, লেনদেন এবং রেফারেল ইতিহাস দেখুন।
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
         <ScrollArea className="h-full pr-4">
            <Tabs defaultValue="details" className="pt-4">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
                    <TabsTrigger value="details">বিস্তারিত</TabsTrigger>
                    <TabsTrigger value="status">স্ট্যাটাস</TabsTrigger>
                    <TabsTrigger value="withdrawal-activity">উইথড্রল</TabsTrigger>
                    <TabsTrigger value="task-history">টাস্ক হিস্টোরি</TabsTrigger>
                    <TabsTrigger value="payment-history">পেমেন্ট হিস্টোরি</TabsTrigger>
                    <TabsTrigger value="referrals">রেফারেল</TabsTrigger>
                    <TabsTrigger value="send-message">বার্তা পাঠান</TabsTrigger>
                </TabsList>
                <TabsContent value="details">
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                            <div className="flex justify-between items-start">
                                <span className="text-sm text-muted-foreground">নাম</span>
                                <span className="font-semibold text-right">{user.name}</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-sm text-muted-foreground shrink-0">ইমেল</span>
                                <span className="font-semibold text-right break-all ml-4">{user.email}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">ব্যালেন্স (কয়েন)</span>
                                <span className="font-semibold">{(user.balance || 0).toLocaleString('en-US')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">দৈনিক উপার্জন (কয়েন)</span>
                                <span className="font-semibold">{(user.daily_earnings || 0).toLocaleString('en-US')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">রেফারেল কোড</span>
                                <span className="font-mono">{user.referralCode || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">মোট রেফারেল</span>
                                <span className="font-semibold">{user.referrals || 0}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">যোগদান</span>
                                <span className="font-semibold text-sm">{user.createdAt ? new Date(user.createdAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric'}) : 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </TabsContent>
                <TabsContent value="status">
                     <div className="space-y-4 py-4">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-primary" />
                            ব্যবহারকারীর স্ট্যাটাস
                        </h3>
                         <div className="space-y-2">
                            <Label htmlFor="status">স্ট্যাটাস</Label>
                            {isEditing ? (
                                 <Select value={editableUser?.status} onValueChange={(value: 'Active' | 'Banned') => handleInputChange('status', value)} disabled={isSaving}>
                                    <SelectTrigger id="status">
                                        <SelectValue placeholder="স্ট্যাটাস নির্বাচন করুন" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">সক্রিয়</SelectItem>
                                        <SelectItem value="Banned">নিষিদ্ধ</SelectItem>
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-100 text-green-800 text-base' : 'bg-red-100 text-red-800 text-base'} px-4 py-1`}>
                                    {user.status === 'Active' ? 'সক্রিয়' : 'নিষিদ্ধ'}
                                </Badge>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground">ব্যবহারকারীকে অ্যাপ ব্যবহার থেকে বিরত রাখতে "নিষিদ্ধ" স্ট্যাটাস ব্যবহার করুন।</p>
                     </div>
                </TabsContent>
                 <TabsContent value="withdrawal-activity">
                     <div className="space-y-4 py-4">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <Banknote className="w-5 h-5 text-primary" />
                            উইথড্রল কার্যকলাপ
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                            <div className="p-3 bg-slate-100 rounded-lg">
                                <p className="text-sm text-muted-foreground">মোট অনুরোধ</p>
                                <p className="text-2xl font-bold text-slate-700">{withdrawalStats.total}</p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-lg">
                                <p className="text-sm text-green-800 flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4"/> সফল</p>
                                <p className="text-2xl font-bold text-green-700">{withdrawalStats.successful}</p>
                            </div>
                            <div className="p-3 bg-red-100 rounded-lg">
                                <p className="text-sm text-red-800 flex items-center justify-center gap-1"><XCircle className="w-4 h-4"/> ব্যর্থ</p>
                                <p className="text-2xl font-bold text-red-700">{withdrawalStats.failed}</p>
                            </div>
                            <div className="p-3 bg-amber-100 rounded-lg">
                                <p className="text-sm text-amber-800 flex items-center justify-center gap-1"><Clock className="w-4 h-4"/> অপেক্ষমান</p>
                                <p className="text-2xl font-bold text-amber-700">{withdrawalStats.pending}</p>
                            </div>
                        </div>
                    </div>
                </TabsContent>
                <TabsContent value="task-history">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>বিবরণ</TableHead>
                                <TableHead>তারিখ</TableHead>
                                <TableHead className="text-right">পরিমাণ (কয়েন)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {taskHistory.length > 0 ? taskHistory.map(tx => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-medium">{tx.description}</TableCell>
                                    <TableCell>{new Date(tx.date).toLocaleDateString('bn-BD')}</TableCell>
                                    <TableCell className="text-right font-semibold text-green-600">{tx.amount.toLocaleString('en-US')}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">কোনো উপার্জনের ইতিহাস নেই।</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TabsContent>
                <TabsContent value="payment-history">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>বিবরণ</TableHead>
                                <TableHead>স্ট্যাটাস</TableHead>
                                <TableHead className="text-right">পরিমাণ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paymentHistory.length > 0 ? paymentHistory.map(tx => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-medium">
                                        <div>{tx.description}</div>
                                        <div className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString('bn-BD')}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={tx.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                                            className={`${
                                                tx.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                                                : tx.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                                                : 'bg-red-100 text-red-700'
                                            }`}
                                        >{tx.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right font-semibold text-red-600">৳{Math.abs(tx.amount).toLocaleString('bn-BD')}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">কোনো পেমেন্টের ইতিহাস নেই।</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TabsContent>
                <TabsContent value="referrals">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>নাম</TableHead>
                                <TableHead>ইমেল</TableHead>
                                <TableHead>যোগদানের তারিখ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {user.referredUsers && user.referredUsers.length > 0 ? user.referredUsers.map((refUser: any) => (
                                <TableRow key={refUser.id}>
                                    <TableCell className="font-medium">{refUser.name}</TableCell>
                                    <TableCell>{refUser.email}</TableCell>
                                    <TableCell>{new Date(refUser.createdAt).toLocaleDateString('bn-BD')}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">এই ব্যবহারকারী এখনো কাউকে রেফার করেননি।</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TabsContent>
                 <TabsContent value="send-message">
                    <div className="space-y-4 py-4">
                        <h3 className="font-semibold text-lg">Send a Message to {user.name}</h3>
                        <div className="space-y-2">
                            <Label htmlFor="message-title">শিরোনাম</Label>
                            <Input 
                                id="message-title"
                                placeholder="আপনার বার্তার শিরোনাম"
                                value={message.title}
                                onChange={(e) => setMessage(prev => ({...prev, title: e.target.value}))}
                                disabled={isSendingMessage}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message-body">বার্তা</Label>
                            <Textarea 
                                id="message-body"
                                placeholder="আপনার বার্তা এখানে লিখুন..."
                                value={message.body}
                                onChange={(e) => setMessage(prev => ({...prev, body: e.target.value}))}
                                disabled={isSendingMessage}
                                rows={5}
                            />
                        </div>
                        <Button onClick={handleSendMessage} disabled={isSendingMessage}>
                            {isSendingMessage ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                            বার্তা পাঠান
                        </Button>
                    </div>
                </TabsContent>
            </Tabs>
        </ScrollArea>
       </div>

        <DialogFooter className="sm:justify-between mt-auto pt-6 border-t">
          {isEditing ? (
            <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>বাতিল করুন</Button>
          ) : (
            <div></div>
          )}

          {isEditing ? (
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">নাম</Label>
                    <Input id="name" value={editableUser?.name || ''} onChange={(e) => handleInputChange('name', e.target.value)} disabled={isSaving} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="balance">ব্যালেন্স</Label>
                    <Input id="balance" type="number" value={editableUser?.balance || 0} onChange={(e) => handleInputChange('balance', Number(e.target.value))} disabled={isSaving}/>
                </div>
            </div>
          ) : null}

          {isEditing ? (
            <Button onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              সেভ করুন
            </Button>
          ) : (
            <Button onClick={() => {
              setEditableUser(user);
              setIsEditing(true);
            }}>
              <Edit className="mr-2 h-4 w-4" />
              সম্পাদনা করুন
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
