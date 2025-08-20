
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Type, ArrowLeft, Star, Loader2, Coins } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push } from "firebase/database";
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAppContext } from '@/contexts/AppContext';
import Image from 'next/image';
import WatchAdDialog from '@/components/app/watch-ad-dialog';
import InterstitialAdDialog from '@/components/app/interstitial-ad-dialog';

interface WordLearningQuestion {
    imageUrl: string;
    answer: string;
}

export default function WordLearningPage() {
    const { settings, loading, userId } = useAppContext();
    const [allQuestions, setAllQuestions] = useState<WordLearningQuestion[]>([]);
    const [currentQuestion, setCurrentQuestion] = useState<WordLearningQuestion | null>(null);
    const [answer, setAnswer] = useState('');
    const [dailyLimit, setDailyLimit] = useState(0);
    const [rewardAmount, setRewardAmount] = useState(0);
    const [questionsLeft, setQuestionsLeft] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const [showAd, setShowAd] = useState(false);
    const [showInterstitialAd, setShowInterstitialAd] = useState(false);
    const { toast } = useToast();

    const adsEnabled = settings?.ads?.enabled !== false;
    const adUnits = settings?.ads?.adUnits;

    const generateQuestion = (questions: WordLearningQuestion[]) => {
        if (questions.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * questions.length);
        return questions[randomIndex];
    };
    
    useEffect(() => {
        if (settings && settings['word-learning']) {
            const wlSettings = settings['word-learning'];
            const questions = wlSettings.questions || [];
            const limit = questions.length;
            
            setDailyLimit(limit);
            setRewardAmount(wlSettings.reward || 200);
            setQuestionsLeft(limit);
            setAllQuestions(questions);
            setCurrentQuestion(generateQuestion(questions));
        }
    }, [settings]);

    const handleSubmit = () => {
        if (!answer || isSubmitting || !userId || pendingReward !== null || !currentQuestion) return;

        setIsSubmitting(true);
        const userAnswer = answer.trim();
        
        if (userAnswer.toLowerCase() === currentQuestion.answer.toLowerCase()) {
            setPendingReward(rewardAmount);
        } else {
            toast({
                variant: "destructive",
                title: "ভুল উত্তর",
                description: "সঠিক উত্তর দিয়ে আবার চেষ্টা করুন।",
            });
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
                description: 'শব্দ শিখি',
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
            setQuestionsLeft(prev => prev - 1);
            setCurrentQuestion(generateQuestion(allQuestions));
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


    const isGameDisabled = isSubmitting || questionsLeft <= 0 || pendingReward !== null || !currentQuestion;
    const noQuestionsAvailable = !loading && allQuestions.length === 0;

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
                    <h1 className="text-xl font-bold text-slate-800">শব্দ শিখি</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <Type className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">শব্দ শিখি চ্যালেঞ্জ</h2>
                                <p className="text-slate-500 mb-6">ছবি দেখে সঠিক ইংরেজি শব্দটি টাইপ করুন এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>প্রতিটি সঠিক শব্দের জন্য {rewardAmount} AB Coin পুরস্কার পাবেন।</span>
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

                                <Button onClick={handleStartGame} className="w-full h-14 text-xl rounded-full" disabled={noQuestionsAvailable}>
                                    {noQuestionsAvailable ? 'এখন কোনো প্রশ্ন নেই' : 'খেলা শুরু করুন'}
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                    <>
                        <Card className="overflow-hidden shadow-lg">
                            <CardContent className="p-6 flex flex-col items-center text-center">
                                {currentQuestion ? (
                                    <>
                                        <div className="w-full h-52 relative mb-4 rounded-lg overflow-hidden shadow-inner bg-slate-200">
                                            <Image
                                                src={currentQuestion.imageUrl}
                                                alt="Guess the word"
                                                layout="fill"
                                                objectFit="cover"
                                            />
                                        </div>
                                        <h2 className="text-2xl font-bold text-slate-800">এই শব্দটি কী?</h2>
                                        <p className="text-slate-500 mt-1">ছবি দেখে সঠিক ইংরেজি শব্দটি লিখুন</p>
                                    </>
                                ) : (
                                    <div className="w-full h-52 flex items-center justify-center">
                                         <p className="text-slate-500">প্রশ্ন লোড হচ্ছে...</p>
                                    </div>
                                )}
                                
                                <Separator className="my-6" />
                                
                                <div className="w-full max-w-sm">
                                    <Input
                                        type="text"
                                        placeholder="আপনার উত্তর লিখুন"
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        className="h-14 text-center text-xl font-bold rounded-full"
                                        disabled={isGameDisabled}
                                        autoCapitalize="none"
                                        autoCorrect="off"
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
                                    {questionsLeft > 0 ? `আজকের জন্য ${questionsLeft}টি প্রশ্ন বাকি আছে` : "আজকের জন্য আপনার খেলা শেষ"}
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
