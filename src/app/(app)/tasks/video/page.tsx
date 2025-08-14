
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, ArrowLeft, PlayCircle, Clock, Star, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, runTransaction, push } from "firebase/database";
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion } from 'framer-motion';

const DEFAULT_VIDEO_DURATION = 30; // 30 seconds
const DEFAULT_REWARD = 8;
const DEFAULT_LIMIT = 5;

export default function VideoTaskPage() {
    const [rewardAmount, setRewardAmount] = useState(DEFAULT_REWARD);
    const [videoDuration, setVideoDuration] = useState(DEFAULT_VIDEO_DURATION);
    const [dailyLimit, setDailyLimit] = useState(DEFAULT_LIMIT);
    const [isLoading, setIsLoading] = useState(true);
    const [videosLeft, setVideosLeft] = useState(DEFAULT_LIMIT);
    const [isWatching, setIsWatching] = useState(false);
    const [countdown, setCountdown] = useState(DEFAULT_VIDEO_DURATION);
    const [canClaim, setCanClaim] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);

    const [userId, setUserId] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setUserId(user.uid);
            } catch (e) { console.error("Failed to parse user from localStorage", e); }
        }

        const settingsRef = ref(db, 'settings/video');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                const settings = snapshot.val();
                setDailyLimit(settings.dailyLimit || DEFAULT_LIMIT);
                setRewardAmount(settings.reward || DEFAULT_REWARD);
                const duration = settings.duration || DEFAULT_VIDEO_DURATION;
                setVideoDuration(duration);
                setCountdown(duration);
                setVideosLeft(settings.dailyLimit || DEFAULT_LIMIT);
            } else {
                 setVideosLeft(DEFAULT_LIMIT);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isWatching && countdown > 0) {
            timer = setTimeout(() => {
                setCountdown(prev => prev - 1);
            }, 1000);
        } else if (isWatching && countdown === 0) {
            setIsWatching(false);
            setCanClaim(true);
        }
        return () => clearTimeout(timer);
    }, [isWatching, countdown]);

    const handleWatchVideo = () => {
        if (videosLeft <= 0 || isWatching || pendingReward !== null) {
            toast({ variant: "destructive", title: "শেষ", description: "আজকের জন্য আপনার ভিডিও দেখা শেষ।" });
            return;
        }
        setIsWatching(true);
        setCountdown(videoDuration);
        setCanClaim(false);
    };
    
    const handleClaimClick = () => {
        if (!canClaim) return;
        setPendingReward(rewardAmount);
    }

    const handleCollectReward = () => {
        if (!userId || pendingReward === null || isCollecting) return;

        setIsCollecting(true);
        const reward = pendingReward;
        const userRef = ref(db, 'users/' + userId);
        
        runTransaction(userRef, (currentData) => {
            if (currentData) {
                currentData.balance = (currentData.balance || 0) + reward;
                currentData.daily_earnings = (currentData.daily_earnings || 0) + reward;
            }
            return currentData;
        }).then(() => {
            const transactionData = {
                type: 'উপার্জন',
                description: 'ভিডিও দেখুন',
                amount: reward,
                date: new Date().toISOString(),
                status: 'সম্পন্ন'
            };
            const transactionsRef = ref(db, `users/${userId}/transactions`);
            push(transactionsRef, transactionData);

            toast({
                title: (
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-bold">অভিনন্দন!</span>
                    </div>
                ),
                description: `আপনি ৳${reward} জিতেছেন!`,
                className: "bg-green-50 border-green-200 text-slate-800"
            });
            setVideosLeft(prev => prev - 1);
            setCanClaim(false);
        }).catch((error) => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: "কিছু একটা সমস্যা হয়েছে।" });
        }).finally(() => {
            setIsCollecting(false);
            setPendingReward(null);
        });
    };

    const progressValue = ((videoDuration - countdown) / videoDuration) * 100;
    
     if (isLoading) {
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
                    <h1 className="text-xl font-bold text-slate-800">ভিডিও দেখুন</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                 {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <PlayCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">ভিডিও দেখে আয় করুন</h2>
                                <p className="text-slate-500 mb-6">ছোট ভিডিও দেখে আপনার জ্ঞান বাড়ান এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>পুরো ভিডিওটি দেখলে ৳{rewardAmount} পুরস্কার পাবেন।</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>পুরস্কার আপনার মূল ব্যালেন্সে যোগ হবে।</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>দৈনিক সর্বোচ্চ {dailyLimit} বার ভিডিও দেখতে পারবেন।</span>
                                        </li>
                                    </ul>
                                </div>

                                <Button onClick={() => setIsGameStarted(true)} className="w-full h-14 text-xl rounded-full">
                                    ভিডিও দেখুন
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                <>
                    <Card className="overflow-hidden shadow-lg">
                        <CardContent className="p-6 flex flex-col items-center text-center">
                            <div className="w-full aspect-video bg-slate-900 rounded-lg flex flex-col items-center justify-center text-white relative mb-6">
                                {!isWatching && !canClaim && (
                                    <>
                                        <PlayCircle className="w-20 h-20 text-slate-500 mb-4" />
                                        <h3 className="text-xl font-bold">ভিডিও দেখে আয় করুন</h3>
                                    </>
                                )}
                                {isWatching && (
                                    <>
                                        <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-lg font-bold flex items-center gap-2">
                                            <Clock className="w-5 h-5" />
                                            <span>{countdown}s</span>
                                        </div>
                                        <div className="absolute bottom-0 left-0 w-full h-2">
                                            <Progress value={progressValue} className="h-2 rounded-none" />
                                        </div>
                                        <p className="text-2xl font-bold">ভিডিওটি দেখুন...</p>
                                    </>
                                )}
                                {canClaim && (
                                    <div className="flex flex-col items-center justify-center">
                                        <CheckCircle className="w-20 h-20 text-primary mb-4" />
                                        <h3 className="text-2xl font-bold text-slate-800">পুরস্কার সংগ্রহ করুন</h3>
                                    </div>
                                )}
                            </div>

                            {!isWatching && !canClaim && (
                                <Button className="w-full max-w-sm h-14 text-xl rounded-full" onClick={handleWatchVideo} disabled={videosLeft <= 0}>
                                    <PlayCircle className="mr-2" />
                                    পরবর্তী ভিডিও দেখুন
                                </Button>
                            )}
                            {canClaim && (
                                <Button className="w-full max-w-sm h-14 text-xl rounded-full" onClick={handleClaimClick} disabled={isSubmitting}>
                                    {isSubmitting ? 'প্রসেসিং...' : 'পুরস্কার সংগ্রহ করুন'}
                                </Button>
                            )}
                            {isWatching && (
                                <Button className="w-full max-w-sm h-14 text-xl rounded-full" disabled>
                                    <Clock className="mr-2 animate-spin" />
                                    অপেক্ষা করুন...
                                </Button>
                            )}

                            <p className="text-sm text-slate-500 mt-4">
                                {videosLeft > 0 ? `আজকের জন্য ${videosLeft}টি ভিডিও বাকি আছে` : "আজকের জন্য আপনার ভিডিও দেখার সুযোগ শেষ"}
                            </p>
                        </CardContent>
                    </Card>
                </>
                )}
            </main>

             <Dialog open={pendingReward !== null} onOpenChange={(isOpen) => { if(!isOpen) setPendingReward(null) }}>
                <DialogContent>
                    <DialogHeader className="items-center text-center">
                         <div className="p-3 bg-yellow-400/20 rounded-full mb-2 border-4 border-yellow-400/50">
                             <Star className="h-10 w-10 text-yellow-500" />
                         </div>
                        <DialogTitle className="text-3xl font-bold">অভিনন্দন!</DialogTitle>
                        <DialogDescription className="text-lg">আপনি জিতেছেন</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <p className="text-6xl font-bold text-primary tracking-tight">৳{pendingReward}</p>
                    </div>
                    <DialogFooter>
                        <Button className="w-full h-12 text-lg" onClick={handleCollectReward} disabled={isCollecting}>
                           {isCollecting ? 'সংগ্রহ হচ্ছে...' : 'পুরস্কার সংগ্রহ করুন'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}

    
