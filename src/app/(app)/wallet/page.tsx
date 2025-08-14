
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, Building, Award, Info, Clock, CheckCircle, XCircle, Copy, MessageSquareWarning } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ref, onValue, runTransaction, push, query, orderByChild, equalTo, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const withdrawalMethods = [
    { name: 'বিকাশ', icon: Smartphone, min: 50, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
    { name: 'নগদ', icon: Building, min: 50, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
    { name: 'রকেট', icon: Award, min: 100, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    { name: 'মোবাইল রিচার্জ', icon: Smartphone, min: 10, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
]

type WithdrawalMethod = typeof withdrawalMethods[0];

interface Transaction {
    id: string;
    type: 'উপার্জন' | 'উত্তোলন';
    description: string;
    amount: number;
    date: string;
    status: 'সম্পন্ন' | 'অপেক্ষমান' | 'ব্যর্থ';
    accountNumber?: string;
    failureReason?: string;
}

export default function WalletPage() {
    const [currentBalance, setCurrentBalance] = useState(0);
    const [userName, setUserName] = useState('');
    const [selectedMethod, setSelectedMethod] = useState<WithdrawalMethod | null>(null);
    const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
    const [accountNumber, setAccountNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [userId, setUserId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [withdrawals, setWithdrawals] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const { toast } = useToast();

     useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
                    setUserId(user.uid);
                    const userRef = ref(db, 'users/' + user.uid);
                    
                    const userUnsubscribe = onValue(userRef, (snapshot) => {
                        if(snapshot.exists()) {
                            const userData = snapshot.val();
                            setCurrentBalance(userData.balance || 0);
                            setUserName(userData.name || '');
                        }
                    });

                    const transactionsRef = ref(db, `users/${user.uid}/transactions`);
                    const withdrawalsQuery = query(transactionsRef, orderByChild('type'), equalTo('উত্তোলন'));

                    const withdrawalsUnsubscribe = onValue(withdrawalsQuery, (snapshot) => {
                         if (snapshot.exists()) {
                            const data = snapshot.val();
                            const transactionsList: Transaction[] = Object.keys(data).map(key => ({
                                id: key,
                                ...data[key]
                            })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                            setWithdrawals(transactionsList);
                        } else {
                            setWithdrawals([]);
                        }
                        setLoading(false);
                    });
                    
                    return () => {
                        userUnsubscribe();
                        withdrawalsUnsubscribe();
                    };
                }
            } catch (e) {
                console.error("Failed to fetch data from Firebase", e);
                setLoading(false);
            }
        }
    }, []);

    const handleWithdrawClick = (method: WithdrawalMethod) => {
        if(currentBalance < method.min) return;
        setSelectedMethod(method);
        setIsWithdrawDialogOpen(true);
    };
    
    const handleConfirmWithdrawal = async () => {
        if (!selectedMethod || !userId || isSubmitting) return;

        const withdrawalAmount = parseFloat(amount);
        if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'সঠিক পরিমাণ লিখুন।' });
            return;
        }
        if (withdrawalAmount < selectedMethod.min) {
            toast({ variant: 'destructive', title: 'ভুল', description: `সর্বনিম্ন উইথড্র পরিমাণ ৳${selectedMethod.min}` });
            return;
        }
        if (withdrawalAmount > currentBalance) {
            toast({ variant: 'destructive', title: 'ব্যালেন্স নেই', description: 'আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।' });
            return;
        }
        if (accountNumber.length < 11) { // Basic validation
             toast({ variant: 'destructive', title: 'ভুল নম্বর', description: 'সঠিক অ্যাকাউন্ট নম্বর লিখুন।' });
            return;
        }

        setIsSubmitting(true);
        
        const newTransactionRef = push(ref(db, `users/${userId}/transactions`));
        const transactionId = newTransactionRef.key;

        if(!transactionId) {
            toast({ variant: "destructive", title: "ব্যর্থ", description: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।" });
            setIsSubmitting(false);
            return;
        }

        const transactionData = {
            id: transactionId,
            userId: userId,
            userName: userName,
            type: 'উত্তোলন' as 'উত্তোলন',
            description: `${selectedMethod.name} উইথড্র`,
            amount: -withdrawalAmount, // Negative amount for withdrawal
            method: selectedMethod.name,
            accountNumber: accountNumber,
            date: new Date().toISOString(),
            status: 'অপেক্ষমান' as 'অপেক্ষমান'
        };

        try {
            const userRef = ref(db, 'users/' + userId);
            const newBalanceState = await runTransaction(userRef, (currentData) => {
                if (currentData && (currentData.balance || 0) >= withdrawalAmount) {
                    currentData.balance -= withdrawalAmount;
                    return currentData;
                }
                return; // Abort transaction
            });
            
            if(newBalanceState.committed){
                const updates: { [key: string]: any } = {};
                updates[`/users/${userId}/transactions/${transactionId}`] = transactionData;
                updates[`/withdrawalRequests/${transactionId}`] = transactionData;

                await update(ref(db), updates);
                
                toast({
                    title: (
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="font-bold">অনুরোধ সফল</span>
                        </div>
                    ),
                    description: `আপনার ${selectedMethod.name} উইথড্র অনুরোধ গ্রহণ করা হয়েছে।`,
                    className: "bg-green-50 border-green-200 text-slate-800"
                });
                setIsWithdrawDialogOpen(false);
                setAmount('');
                setAccountNumber('');
            } else {
                 toast({ variant: 'destructive', title: 'ব্যালেন্স নেই', description: 'আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।' });
            }

        } catch (error) {
             console.error("Withdrawal failed: ", error);
             toast({
                variant: "destructive",
                title: "ব্যর্থ",
                description: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    const openDetailsDialog = (tx: Transaction) => {
        setSelectedTransaction(tx);
        setIsDetailsDialogOpen(true);
    }
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'কপি করা হয়েছে', description: 'লেনদেন আইডি কপি করা হয়েছে।' });
    };

    const pendingWithdrawals = withdrawals.filter(tx => tx.status === 'অপেক্ষমান');
    const pastWithdrawals = withdrawals.filter(tx => tx.status !== 'অপেক্ষমান');

    const WithdrawalItem = ({ tx }: { tx: Transaction }) => (
        <div className="flex justify-between items-center py-3 cursor-pointer hover:bg-slate-50 -mx-2 px-2 rounded-lg" onClick={() => openDetailsDialog(tx)}>
            <div className="flex items-center gap-3">
                {tx.status === 'অপেক্ষমান' && <Clock className="w-5 h-5 text-amber-500" />}
                {tx.status === 'সম্পন্ন' && <CheckCircle className="w-5 h-5 text-green-500" />}
                {tx.status === 'ব্যর্থ' && <XCircle className="w-5 h-5 text-red-500" />}
                <div>
                    <p className="font-bold text-slate-700">{tx.description}</p>
                    <p className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric'})}</p>
                </div>
            </div>
             <div className="text-right">
                <p className="font-bold text-lg text-red-600">৳{Math.abs(tx.amount).toLocaleString('bn-BD')}</p>
                 <Badge variant={tx.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                    className={`${
                        tx.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                        : tx.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                        : 'bg-red-100 text-red-700'
                    }`}
                >
                    {tx.status}
                </Badge>
            </div>
        </div>
    )

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">ওয়ালেট</h1>
            
            <Card className="bg-gradient-to-r from-primary to-teal-500 text-primary-foreground shadow-lg">
                <CardContent className="p-6 text-center">
                    <p className="text-lg opacity-80">বর্তমান ব্যালেন্স</p>
                    <p className="text-5xl font-bold tracking-tight">৳{currentBalance.toLocaleString('bn-BD')}</p>
                </CardContent>
            </Card>

            <div className="pt-4">
                <h2 className="text-xl font-bold text-slate-800 mb-4">টাকা উত্তোলন করুন</h2>
                
                <Alert className="mb-4 bg-sky-100 border-sky-200 text-sky-800 [&>svg]:text-sky-600">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                       যেকোনো পদ্ধতির জন্য আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স থাকলে, সেই কার্ডটি স্বয়ংক্রিয়ভাবে সক্রিয় হয়ে যাবে।
                    </AlertDescription>
                </Alert>
                
                <div className="grid grid-cols-2 gap-4">
                    {withdrawalMethods.map((method) => {
                        const isDisabled = currentBalance < method.min;
                        const progress = Math.min((currentBalance / method.min) * 100, 100);
                        return (
                            <motion.div
                                key={method.name}
                                whileHover={{ scale: isDisabled ? 1 : 1.05 }}
                                whileTap={{ scale: isDisabled ? 1 : 0.95 }}
                            >
                                <Card
                                    className={cn(
                                        "text-center p-4 transition-all duration-300 flex flex-col justify-between h-full",
                                        isDisabled ? "opacity-60 bg-slate-50 cursor-not-allowed" : "cursor-pointer hover:shadow-xl hover:border-primary"
                                    )}
                                    onClick={() => !isDisabled && handleWithdrawClick(method)}
                                >
                                    <div>
                                        <div className={cn("p-4 rounded-full inline-block mb-3", method.bgColor)}>
                                            <method.icon className={cn("w-8 h-8", method.color)} />
                                        </div>
                                        <p className="font-bold text-slate-800">{method.name}</p>
                                        <p className="text-sm text-slate-500">সর্বনিম্ন: ৳{method.min}</p>
                                    </div>
                                    <div className="mt-4">
                                        <Progress value={progress} className="h-2" />
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            <div className="pt-4">
                 <h2 className="text-xl font-bold text-slate-800 mb-4">উইথড্র ইতিহাস</h2>
                 <Card>
                    <CardContent className="p-0">
                         <Tabs defaultValue="pending" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 rounded-t-lg rounded-b-none h-14">
                                <TabsTrigger value="pending" className="h-full rounded-b-none text-md">অপেক্ষমান</TabsTrigger>
                                <TabsTrigger value="history" className="h-full rounded-b-none text-md">ইতিহাস</TabsTrigger>
                            </TabsList>
                            <div className="p-4">
                                <TabsContent value="pending">
                                    {loading ? <p className="text-center py-4">লোড হচ্ছে...</p> :
                                    pendingWithdrawals.length > 0 ? (
                                        <div className="divide-y">
                                            {pendingWithdrawals.map(tx => <WithdrawalItem key={tx.id} tx={tx} />)}
                                        </div>
                                    ) : (
                                        <p className="text-center text-slate-500 py-4">কোনো অপেক্ষমান উইথড্র নেই।</p>
                                    )}
                                </TabsContent>
                                <TabsContent value="history">
                                    {loading ? <p className="text-center py-4">লোড হচ্ছে...</p> :
                                    pastWithdrawals.length > 0 ? (
                                         <div className="divide-y">
                                            {pastWithdrawals.map(tx => <WithdrawalItem key={tx.id} tx={tx} />)}
                                        </div>
                                    ) : (
                                        <p className="text-center text-slate-500 py-4">কোনো পুরনো উইথড্র নেই।</p>
                                    )}
                                </TabsContent>
                            </div>
                        </Tabs>
                    </CardContent>
                 </Card>
            </div>
            
            <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
                <DialogContent>
                    <ScrollArea className="max-h-[80vh] overflow-y-auto">
                        <div className="p-1 pr-4">
                            <DialogHeader>
                                {selectedMethod && (
                                    <div className="flex justify-center items-center gap-3">
                                        <div className={cn("p-2 rounded-full", selectedMethod.bgColor)}>
                                            <selectedMethod.icon className={cn("w-6 h-6", selectedMethod.color)} />
                                        </div>
                                        <DialogTitle className="text-2xl">উইথড্র নিশ্চিত করুন</DialogTitle>
                                    </div>
                                )}
                                <DialogDescription className="text-center pt-2">
                                   আপনি {selectedMethod?.name} এর মাধ্যমে টাকা তুলতে যাচ্ছেন।
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6 space-y-4">
                                <Input 
                                    placeholder="আপনার অ্যাকাউন্ট নম্বর" 
                                    className="h-12 text-center" 
                                    value={accountNumber} 
                                    onChange={(e) => setAccountNumber(e.target.value)}
                                    type="number"
                                    inputMode="numeric" 
                                />
                                <Input 
                                    placeholder={`টাকার পরিমাণ (সর্বনিম্ন ৳${selectedMethod?.min})`} 
                                    type="number"
                                    inputMode="numeric" 
                                    className="h-12 text-center" 
                                    value={amount} 
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                             <Separator />
                            <DialogFooter className="pt-4">
                                <Button variant="outline" onClick={() => setIsWithdrawDialogOpen(false)} disabled={isSubmitting}>বাতিল করুন</Button>
                                <Button onClick={handleConfirmWithdrawal} disabled={isSubmitting}>
                                    {isSubmitting ? 'প্রসেসিং...' : 'নিশ্চিত করুন'}
                                </Button>
                            </DialogFooter>
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>লেনদেনের বিবরণ</DialogTitle>
                        <DialogDescription>আপনার উইথড্র অনুরোধের বিস্তারিত তথ্য।</DialogDescription>
                    </DialogHeader>
                    {selectedTransaction && (
                        <div className="space-y-4 pt-4">
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                                <span className="text-sm text-slate-500">লেনদেন আইডি</span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm text-slate-700">{selectedTransaction.id}</span>
                                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyToClipboard(selectedTransaction.id)}>
                                        <Copy className="h-4 w-4"/>
                                    </Button>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">বিবরণ</span>
                                <span className="font-semibold text-slate-800">{selectedTransaction.description}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">অ্যাকাউন্ট নম্বর</span>
                                <span className="font-semibold text-slate-800">{selectedTransaction.accountNumber}</span>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">পরিমাণ</span>
                                <span className="font-bold text-lg text-red-600">৳{Math.abs(selectedTransaction.amount).toLocaleString('bn-BD')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">তারিখ ও সময়</span>
                                <span className="font-semibold text-slate-800 text-sm">
                                    {new Date(selectedTransaction.date).toLocaleString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                                </span>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">স্ট্যাটাস</span>
                                <Badge variant={selectedTransaction.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                                    className={`${
                                        selectedTransaction.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                                        : selectedTransaction.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                                        : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                    {selectedTransaction.status}
                                </Badge>
                            </div>
                            {selectedTransaction.status === 'ব্যর্থ' && selectedTransaction.failureReason && (
                                <div className="pt-2">
                                    <h4 className="text-sm text-slate-500 flex items-center gap-2 mb-1">
                                        <MessageSquareWarning className="w-4 h-4"/> ব্যর্থতার কারণ
                                    </h4>
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                                        {selectedTransaction.failureReason}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter className="pt-6">
                        <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>বন্ধ করুন</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}
