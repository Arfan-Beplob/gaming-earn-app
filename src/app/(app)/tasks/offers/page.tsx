
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, CheckCircle, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, runTransaction, push, get, child } from "firebase/database";
import { Separator } from '@/components/ui/separator';

interface Offer {
    id: string;
    title: string;
    description: string;
    reward: number;
    actionText: string;
}

const availableOffers: Offer[] = [
    { id: 'offer1', title: 'অ্যাপ ডাউনলোড করুন', description: 'আমাদের পার্টনার অ্যাপ ডাউনলোড করে রেজিস্টার করুন।', reward: 25, actionText: 'শুরু করুন' },
    { id: 'offer2', title: 'ছোট সার্ভে', description: 'আপনার মতামত দিয়ে একটি ছোট সার্ভে সম্পন্ন করুন।', reward: 15, actionText: 'সার্ভে করুন' },
    { id: 'offer3', title: 'গেম খেলুন', description: 'পার্টনার গেমে লেভেল ৫ পর্যন্ত খেলুন।', reward: 50, actionText: 'খেলুন' },
];

export default function OffersPage() {
    const [completedOffers, setCompletedOffers] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState('');
    const [userBalance, setUserBalance] = useState(0);
    const [userId, setUserId] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setUserId(user.uid);
                if (user.uid) {
                    const userRef = ref(db, 'users/' + user.uid);
                    onValue(userRef, (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.val();
                            setUserBalance(data.balance || 0);
                        }
                    });
                    
                    const completedOffersRef = ref(db, `users/${user.uid}/completedOffers`);
                    get(completedOffersRef).then((snapshot) => {
                        if(snapshot.exists()) {
                            setCompletedOffers(Object.keys(snapshot.val()));
                        }
                    });
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
            }
        }
    }, []);

    const handleCompleteOffer = (offer: Offer) => {
        if (!userId || isSubmitting || completedOffers.includes(offer.id)) return;

        setIsSubmitting(offer.id);
        const userRef = ref(db, 'users/' + userId);

        runTransaction(userRef, (currentData) => {
            if (currentData) {
                currentData.balance = (currentData.balance || 0) + offer.reward;
                currentData.daily_earnings = (currentData.daily_earnings || 0) + offer.reward;
            }
            return currentData;
        }).then(() => {
            const transactionData = {
                type: 'উপার্জন',
                description: offer.title,
                amount: offer.reward,
                date: new Date().toISOString(),
                status: 'সম্পন্ন'
            };
            const transactionsRef = ref(db, `users/${userId}/transactions`);
            push(transactionsRef, transactionData);
            
            const completedOfferRef = ref(db, `users/${userId}/completedOffers/${offer.id}`);
            push(completedOfferRef, true); // Mark offer as completed

            toast({
                title: "অফার সম্পন্ন!",
                description: `আপনি ৳${offer.reward} জিতেছেন!`,
                className: "bg-green-100 text-green-700 border-green-300"
            });
            setCompletedOffers(prev => [...prev, offer.id]);
        }).catch((error) => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: "কিছু একটা সমস্যা হয়েছে।" });
        }).finally(() => {
            setIsSubmitting('');
        });
    };

    return (
        <div className="bg-slate-50 min-h-screen">
            <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">অফার এবং সার্ভে</h1>
                    <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
                         ৳{userBalance.toLocaleString('bn-BD')}
                    </Badge>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card className="text-center shadow-lg">
                    <CardHeader>
                        <div className="mx-auto bg-amber-100 p-4 rounded-full w-fit mb-4">
                            <ShoppingCart className="w-10 h-10 text-amber-500" />
                        </div>
                        <CardTitle className="text-2xl">বিশেষ অফারসমূহ</CardTitle>
                        <CardDescription>নিচের অফারগুলো সম্পন্ন করে আকর্ষণীয় পুরস্কার জিতুন।</CardDescription>
                    </CardHeader>
                </Card>

                <div className="space-y-4">
                    {availableOffers.map(offer => {
                        const isCompleted = completedOffers.includes(offer.id);
                        return (
                            <Card key={offer.id}>
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-800">{offer.title}</h3>
                                        <p className="text-sm text-slate-500">{offer.description}</p>
                                        <Badge variant="outline" className="mt-2 text-primary border-primary/50">
                                            পুরস্কার: ৳{offer.reward}
                                        </Badge>
                                    </div>
                                    <Button onClick={() => handleCompleteOffer(offer)} disabled={isSubmitting === offer.id || isCompleted}>
                                        {isCompleted ? (
                                            <>
                                                সম্পন্ন
                                                <CheckCircle className="ml-2 h-4 w-4" />
                                            </>
                                        ) : isSubmitting === offer.id ? (
                                            'প্রসেসিং...'
                                        ) : (
                                            <>
                                                {offer.actionText}
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </main>
        </div>
    );
}
