
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Keyboard, ArrowLeft, Star, Loader2, RefreshCw, Coins } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push } from "firebase/database";
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAppContext } from '@/contexts/AppContext';
import WatchAdDialog from '@/components/app/watch-ad-dialog';
import InterstitialAdDialog from '@/components/app/interstitial-ad-dialog';

const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';
    for (let i = 0; i < 6; i++) {
        captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captcha;
};

const DEFAULT_LIMIT = 15;
const DEFAULT_REWARD = 200;

export default function CaptchaPage() {
    const { settings, loading, userId } = useAppContext();
    const [currentCaptcha, setCurrentCaptcha] = useState('');
    const [answer, setAnswer] = useState('');
    const [dailyLimit, setDailyLimit] = useState(DEFAULT_LIMIT);
    const [rewardAmount, setRewardAmount] = useState(DEFAULT_REWARD);
    const [captchasLeft, setCaptchasLeft] = useState(DEFAULT_LIMIT);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const [showAd, setShowAd] = useState(false);
    const [showInterstitialAd, setShowInterstitialAd] = useState(false);
    const { toast } = useToast();
    
    const adsEnabled = settings?.ads?.enabled !== false;
    const adUnits = settings?.ads?.adUnits;

    useEffect(() => {
        if (settings && settings.captcha) {
            const captchaSettings = settings.captcha;
            const limit = captchaSettings.dailyLimit || DEFAULT_LIMIT;
            setDailyLimit(limit);
            setRewardAmount(captchaSettings.reward || DEFAULT_REWARD);
            setCaptchasLeft(limit);
        } else {
             setCaptchasLeft(DEFAULT_LIMIT);
        }
        setCurrentCaptcha(generateCaptcha());
    }, [settings]);

    const handleSubmit = () => {
        if (!answer || isSubmitting || !userId || pendingReward !== null) return;

        setIsSubmitting(true);
        const userAnswer = answer.trim();
        
        if (userAnswer === currentCaptcha) {
            setPendingReward(rewardAmount);
        } else {
            toast({
                variant: "destructive",
                title: "ভুল ক্যাপচা",
                description: "সঠিক ক্যাপচা লিখে আবার চেষ্টা করুন।",
            });
            setCurrentCaptcha(generateCaptcha());
        }
        setIsSubmitting(false);
    };
    
    const handleRewardCollection = () => {
         if (pendingReward === null || isCollecting || !userId) return;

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
                description: 'ক্যাপচা পূরণ',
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
                description: `আপনি ${reward} কয়েন জিতেছেন!`,
                className: "bg-green-50 border-green-200 text-slate-800"
            });
            setCaptchasLeft(prev => prev - 1);
            setCurrentCaptcha(generateCaptcha());
            setAnswer('');
        }).catch((error) => {
            toast({
                variant: "destructive",
                title: "ব্যর্থ",
                description: "কিছু একটা সমস্যা হয়েছে।",
            });
        }).finally(() => {
            setIsCollecting(false);
            setPendingReward(null);
        });
    }

    const handleCollectReward = () => {
        if (adsEnabled) {
            setShowAd(true);
        } else {
            handleRewardCollection();
        }
    };

    const handleAdComplete = () => {
        setShowAd(false);
        handleRewardCollection();
    }
    
    const handleStartGame = () => {
        if (adsEnabled) {
            setShowInterstitialAd(true);
        } else {
            setIsGameStarted(true);
        }
    };

    const handleInterstitialAdComplete = () => {
        setShowInterstitialAd(false);
        setIsGameStarted(true);
    };


    const isGameDisabled = isSubmitting || captchasLeft <= 0 || pendingReward !== null;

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
                    <h1 className="text-xl font-bold text-slate-800">ক্যাপচা পূরণ</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <Keyboard className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">ক্যাপচা পূরণ চ্যালেঞ্জ</h2>
                                <p className="text-slate-500 mb-6">সঠিকভাবে ক্যাপচা পূরণ করে পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>প্রতিটি সঠিক ক্যাপচার জন্য {rewardAmount} AB Coin পুরস্কার পাবেন।</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>ভুল উত্তর দিলে কোনো পয়েন্ট কাটা যাবে না।</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>দৈনিক সর্বোচ্চ {dailyLimit} বার খেলতে পারবেন।</span>
                                        </li>
                                    </ul>
                                </div>

                                <Button onClick={handleStartGame} className="w-full h-14 text-xl rounded-full">
                                    খেলা শুরু করুন
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                    <>
                        <Card className="overflow-hidden shadow-lg">
                            <CardContent className="p-6 flex flex-col items-center text-center">
                                <div className="p-5 bg-slate-500/10 rounded-2xl mb-4">
                                    <Keyboard className="w-16 h-16 text-slate-500" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800">ক্যাপচাটি পূরণ করুন</h2>
                                <p className="text-slate-500 mt-1">সঠিক উত্তর দিয়ে পুরস্কার জিতুন</p>
                                <Separator className="my-6" />

                                <div className="flex items-center justify-center gap-4 mb-4">
                                     <div className="px-6 py-3 bg-slate-200 rounded-lg shadow-inner">
                                        <p className="text-4xl font-bold tracking-[.25em] font-mono text-slate-700 select-none" style={{ backgroundImage: 'url(/noise.png)', backgroundSize: 'cover' }}>
                                            {currentCaptcha}
                                        </p>
                                     </div>
                                      <Button variant="ghost" size="icon" onClick={() => setCurrentCaptcha(generateCaptcha())} disabled={isGameDisabled}>
                                        <RefreshCw className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="w-full max-w-sm">
                                    <Input
                                        type="text"
                                        placeholder="ক্যাপচা এখানে লিখুন"
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        className="h-14 text-center text-xl font-bold rounded-full"
                                        disabled={isGameDisabled}
                                        autoComplete="off"
                                        autoCorrect="off"
                                        autoCapitalize="off"
                                    />
                                    <Button
                                        className="w-full mt-4 h-14 text-xl rounded-full"
                                        onClick={handleSubmit}
                                        disabled={isGameDisabled}
                                    >
                                        {isSubmitting ? 'প্রসেসিং...' : 'জমা দিন'}
                                    </Button>
                                </div>
                                <p className="text-sm text-slate-500 mt-4">
                                    {captchasLeft > 0 ? `আজকের জন্য ${captchasLeft}টি ক্যাপচা বাকি আছে` : "আজকের জন্য আপনার ক্যাপচা শেষ"}
                                </p>
                            </CardContent>
                        </Card>
                    </>
                )}
            </main>

            <Dialog open={pendingReward !== null && !showAd} onOpenChange={(isOpen) => { if(!isOpen) setPendingReward(null) }}>
                <DialogContent>
                    <DialogHeader className="items-center text-center">
                         <div className="p-3 bg-yellow-400/20 rounded-full mb-2 border-4 border-yellow-400/50">
                             <Star className="h-10 w-10 text-yellow-500" />
                         </div>
                        <DialogTitle className="text-3xl font-bold">সঠিক উত্তর!</DialogTitle>
                        <DialogDescription className="text-lg">আপনি জিতেছেন</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-center flex items-center justify-center gap-2">
                        <Coins className="h-12 w-12 text-yellow-500"/>
                        <p className="text-6xl font-bold text-primary tracking-tight">{pendingReward}</p>
                    </div>
                    <DialogFooter>
                        <Button className="w-full h-12 text-lg" onClick={handleCollectReward} disabled={isCollecting}>
                           {isCollecting ? 'সংগ্রহ হচ্ছে...' : 'পুরস্কার সংগ্রহ করুন'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <WatchAdDialog
                isOpen={showAd}
                onAdComplete={handleAdComplete}
                duration={settings?.ads?.duration || 5}
                adUnitId={adUnits?.rewarded}
            />
            
            <InterstitialAdDialog
                isOpen={showInterstitialAd}
                onAdComplete={handleInterstitialAdComplete}
                adUnitId={adUnits?.interstitial}
            />

        </div>
    );
}
