
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, Building, Award, Info } from 'lucide-react';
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
import { ref, onValue, runTransaction, push } from 'firebase/database';
import { db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

const withdrawalMethods = [
    { name: 'বিকাশ', icon: Smartphone, min: 50, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
    { name: 'নগদ', icon: Building, min: 50, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
    { name: 'রকেট', icon: Award, min: 100, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    { name: 'মোবাইল রিচার্জ', icon: Smartphone, min: 10, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
]

type WithdrawalMethod = typeof withdrawalMethods[0];

export default function WalletPage() {
    const [currentBalance, setCurrentBalance] = useState(0);
    const [selectedMethod, setSelectedMethod] = useState<WithdrawalMethod | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [accountNumber, setAccountNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [userId, setUserId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

     useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
                    setUserId(user.uid);
                    const userRef = ref(db, 'users/' + user.uid + '/balance');
                    const unsubscribe = onValue(userRef, (snapshot) => {
                        const balance = snapshot.val() || 0;
                        setCurrentBalance(balance);
                    });
                    return () => unsubscribe();
                }
            } catch (e) {
                console.error("Failed to fetch balance from Firebase", e);
            }
        }
    }, []);

    const handleWithdrawClick = (method: WithdrawalMethod) => {
        if(currentBalance < method.min) return;
        setSelectedMethod(method);
        setIsDialogOpen(true);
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

        const transactionData = {
            type: 'উত্তোলন',
            description: `${selectedMethod.name} উইথড্র`,
            amount: -withdrawalAmount, // Negative amount for withdrawal
            accountNumber: accountNumber,
            date: new Date().toISOString(),
            status: 'অপেক্ষমান'
        };

        try {
            const userRef = ref(db, 'users/' + userId);
            await runTransaction(userRef, (currentData) => {
                if (currentData) {
                    if ((currentData.balance || 0) >= withdrawalAmount) {
                         currentData.balance -= withdrawalAmount;
                         return currentData;
                    }
                }
                return; // Abort transaction
            });

            const transactionsRef = ref(db, `users/${userId}/transactions`);
            await push(transactionsRef, transactionData);
            
            toast({
                title: "অনুরোধ সফল",
                description: `আপনার ${selectedMethod.name} উইথড্র অনুরোধ গ্রহণ করা হয়েছে।`,
            });
            setIsDialogOpen(false);
            setAmount('');
            setAccountNumber('');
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
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <ScrollArea className="max-h-[80vh]">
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
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSubmitting}>বাতিল করুন</Button>
                                <Button onClick={handleConfirmWithdrawal} disabled={isSubmitting}>
                                    {isSubmitting ? 'প্রসেসিং...' : 'নিশ্চিত করুন'}
                                </Button>
                            </DialogFooter>
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>
        </div>
    );
}
