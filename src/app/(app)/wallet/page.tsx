'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, Building, Award } from 'lucide-react';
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
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const withdrawalMethods = [
    { name: 'বিকাশ', icon: Smartphone, min: 50, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
    { name: 'নগদ', icon: Building, min: 50, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
    { name: 'রকেট', icon: Award, min: 100, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    { name: 'মোবাইল রিচার্জ', icon: Smartphone, min: 10, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
]

export default function WalletPage() {
    const [currentBalance, setCurrentBalance] = useState(0);
    const [selectedMethod, setSelectedMethod] = useState<typeof withdrawalMethods[0] | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { toast } = useToast();

     useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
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

    const handleWithdrawClick = (method: typeof withdrawalMethods[0]) => {
        if(currentBalance < method.min) return;
        setSelectedMethod(method);
        setIsDialogOpen(true);
    };
    
    const handleConfirmWithdrawal = () => {
        setIsDialogOpen(false);
        // TODO: Implement actual withdrawal logic with Firebase
        toast({
            title: "অনুরোধ সফল",
            description: `আপনার ${selectedMethod?.name} উইথড্র অনুরোধ গ্রহণ করা হয়েছে।`,
        });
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
                <div className="grid grid-cols-2 gap-4">
                    {withdrawalMethods.map((method) => {
                         const isDisabled = currentBalance < method.min;
                         return (
                            <motion.div 
                                key={method.name}
                                whileHover={{ scale: isDisabled ? 1 : 1.05 }}
                                whileTap={{ scale: isDisabled ? 1 : 0.95 }}
                            >
                                <Card 
                                    className={cn(
                                        "text-center p-4 transition-all duration-300",
                                        isDisabled ? "opacity-50 bg-slate-50 cursor-not-allowed" : "cursor-pointer hover:shadow-xl hover:border-primary"
                                    )}
                                    onClick={() => handleWithdrawClick(method)}
                                >
                                    <div className={cn("p-4 rounded-full inline-block mb-3", method.bgColor)}>
                                        <method.icon className={cn("w-8 h-8", method.color)} />
                                    </div>
                                    <p className="font-bold text-slate-800">{method.name}</p>
                                    <p className="text-sm text-slate-500">সর্বনিম্ন: ৳{method.min}</p>
                                </Card>
                             </motion.div>
                         )
                    })}
                </div>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <ScrollArea className="max-h-[80vh]">
                        <div className="p-1">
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
                                <Input placeholder="আপনার অ্যাকাউন্ট নম্বর" className="h-12 text-center" />
                                <Input placeholder={`টাকার পরিমাণ (সর্বোচ্চ ৳${currentBalance.toLocaleString('bn-BD')})`} type="number" className="h-12 text-center" />
                            </div>
                             <Separator />
                            <DialogFooter className="pt-4 !flex-col !gap-2 sm:!flex-row">
                                <DialogClose asChild>
                                    <Button variant="outline" className="w-full">বাতিল করুন</Button>
                                </DialogClose>
                                <Button onClick={handleConfirmWithdrawal} className="w-full">নিশ্চিত করুন</Button>
                            </DialogFooter>
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>
        </div>
    );
}
