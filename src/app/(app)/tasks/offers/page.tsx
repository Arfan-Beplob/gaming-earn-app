
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, CheckCircle, ShoppingCart, Loader2, Coins } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push, get } from "firebase/database";
import { useAppContext } from '@/contexts/AppContext';

interface Offer {
    id: string;
    title: string;
    description: string;
    reward: number;
    actionText: string;
}

const defaultOffers: Offer[] = [
    { id: 'offer1', title: 'অ্যাপ ডাউনলোড', description: 'আমাদের পার্টনার অ্যাপ ডাউনলোড করুন।', reward: 2500, actionText: 'শুরু করুন' },
    { id: 'offer2', title: 'ছোট সার্ভে', description: 'আপনার মতামত দিয়ে একটি ছোট সার্ভে সম্পন্ন করুন।', reward: 1500, actionText: 'সার্ভে করুন' },
    { id: 'offer3', title: 'গেম খেলুন', description: 'পার্টনার গেমে লেভেল ৫ পর্যন্ত খেলুন।', reward: 5000, actionText: 'খেলুন' },
];

export default function OffersPage() {
    const { settings, loading, userId, userData } = useAppContext();
    const [availableOffers, setAvailableOffers] = useState<Offer[]>([]);
    const [completedOffers, setCompletedOffers] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState('');
    const { toast } = useToast();

    useEffect(() => {
        if(userData?.completedOffers) {
            setCompletedOffers(Object.keys(userData.completedOffers));
        }
        if (settings?.offers) {
            const updatedOffers = defaultOffers.map(offer => ({
                ...offer,
                reward: settings.offers[offer.id]?.reward || offer.reward
            }));
            setAvailableOffers(updatedOffers);
        } else {
            setAvailableOffers(defaultOffers);
        }
    }, [settings, userData]);

    const handleCompleteOffer = (offer: Offer) => {
        if (!userId || isSubmitting || completedOffers.includes(offer.id)) return;

        setIsSubmitting(offer.id);
        const userRef = ref(db, 'users/' + userId);

        runTransaction(userRef, (currentData) => {
            if (currentData) {
                currentData.balance = (currentData.balance || 0) + offer.reward;
                currentData.daily_earnings = (currentData.daily_earnings || 0) + offer.reward;
                 if (!currentData.completedOffers) {
                    currentData.completedOffers = {};
                }
                currentData.completedOffers[offer.id] = true;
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
            
            toast({
                title: (
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-bold">অফার সম্পন্ন!</span>
                    </div>
                ),
                description: `আপনি ${offer.reward} AB Coin জিতেছেন!`,
                className: "bg-green-50 border-green-200 text-slate-800"
            });
        }).catch((error) => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: "কিছু একটা সমস্যা হয়েছে।" });
        }).finally(() => {
            setIsSubmitting('');
        });
    };
    
    if (loading) {
         return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
            </div>
        );
    }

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
                    <div className="w-10"></div>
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
                                        <Badge variant="outline" className="mt-2 text-primary border-primary/50 flex items-center gap-1 w-fit">
                                            <Coins className="w-4 h-4 text-yellow-500"/>
                                            <span>পুরস্কার: {offer.reward.toLocaleString('en-US')} AB Coin</span>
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
