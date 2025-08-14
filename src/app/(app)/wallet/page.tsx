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
  DialogClose
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';

const withdrawalMethods = [
    { name: 'বিকাশ', icon: Smartphone, min: 50, color: 'text-rose-500' },
    { name: 'নগদ', icon: Building, min: 50, color: 'text-orange-500' },
    { name: 'রকেট', icon: Award, min: 100, color: 'text-purple-500' },
    { name: 'মোবাইল রিচার্জ', icon: Smartphone, min: 10, color: 'text-sky-500' },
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
            
            <Card className="bg-gradient-to-r from-primary to-teal-500 text-primary-foreground">
                <CardContent className="p-6 text-center">
                    <p className="text-lg">বর্তমান ব্যালেন্স</p>
                    <p className="text-5xl font-bold">৳{currentBalance.toLocaleString('bn-BD')}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>টাকা উত্তোলন</CardTitle>
                    <CardDescription>আপনার পছন্দের মাধ্যমে টাকা তুলুন</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {withdrawalMethods.map((method) => (
                        <div key={method.name} className="flex items-center justify-between p-4 rounded-lg bg-slate-100">
                           <div className="flex items-center gap-4">
                               <method.icon className={`w-8 h-8 ${method.color}`} />
                               <div>
                                   <p className="font-bold text-slate-800">{method.name}</p>
                                   <p className="text-sm text-slate-500">সর্বনিম্ন: ৳{method.min}</p>
                               </div>
                           </div>
                           <Button size="sm" onClick={() => handleWithdrawClick(method)} disabled={currentBalance < method.min}>
                               উইথড্র
                               <ArrowRight className="w-4 h-4 ml-2" />
                           </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-center text-2xl mb-2">উইথড্র নিশ্চিত করুন</DialogTitle>
                        <DialogDescription className="text-center">
                           আপনি {selectedMethod?.name} এর মাধ্যমে টাকা তুলতে যাচ্ছেন।
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-6 space-y-4">
                        <Input placeholder="আপনার অ্যাকাউন্ট নম্বর" className="h-12 text-center" />
                        <Input placeholder={`টাকার পরিমাণ (সর্বোচ্চ ৳${currentBalance.toLocaleString('bn-BD')})`} type="number" className="h-12 text-center" />
                    </div>
                     <Separator />
                    <div className="flex justify-between items-center pt-4">
                        <DialogClose asChild>
                            <Button variant="outline" className="w-full mr-2">বাতিল</Button>
                        </DialogClose>
                        <Button onClick={handleConfirmWithdrawal} className="w-full ml-2">নিশ্চিত করুন</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
