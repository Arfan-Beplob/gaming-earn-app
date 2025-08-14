
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Puzzle, ArrowLeft, Star, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, runTransaction, push } from "firebase/database";
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type Operator = '+' | '-' | '*';

const generateQuestion = () => {
    const operators: Operator[] = ['+', '-', '*'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let num1, num2, answer;

    switch (operator) {
        case '+':
            num1 = Math.floor(Math.random() * 20) + 1;
            num2 = Math.floor(Math.random() * 20) + 1;
            answer = num1 + num2;
            break;
        case '-':
            num1 = Math.floor(Math.random() * 20) + 10;
            num2 = Math.floor(Math.random() * num1) + 1;
            answer = num1 - num2;
            break;
        case '*':
            num1 = Math.floor(Math.random() * 10) + 1;
            num2 = Math.floor(Math.random() * 10) + 1;
            answer = num1 * num2;
            break;
    }

    return {
        text: `${num1} ${operator} ${num2} = ?`,
        answer: answer,
    };
};

const DEFAULT_LIMIT = 10;
const DEFAULT_REWARD = 5;

export default function MathQuizPage() {
    const [question, setQuestion] = useState(generateQuestion());
    const [answer, setAnswer] = useState('');
    const [dailyLimit, setDailyLimit] = useState(DEFAULT_LIMIT);
    const [rewardAmount, setRewardAmount] = useState(DEFAULT_REWARD);
    const [isLoading, setIsLoading] = useState(true);
    const [quizzesLeft, setQuizzesLeft] = useState(DEFAULT_LIMIT);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setUserId(user.uid);
            } catch (e) { console.error("Failed to parse user", e); }
        }

        const settingsRef = ref(db, 'settings/math');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                const settings = snapshot.val();
                setDailyLimit(settings.dailyLimit || DEFAULT_LIMIT);
                setRewardAmount(settings.reward || DEFAULT_REWARD);
                setQuizzesLeft(settings.dailyLimit || DEFAULT_LIMIT);
            } else {
                setQuizzesLeft(DEFAULT_LIMIT);
            }
            setIsLoading(false);
        });
        
        return () => unsubscribe();
    }, []);

    const handleSubmit = () => {
        if (!answer || isSubmitting || !userId || pendingReward !== null) return;

        setIsSubmitting(true);
        const userAnswer = parseInt(answer, 10);
        
        if (userAnswer === question.answer) {
            setPendingReward(rewardAmount); // Set the reward to be collected
        } else {
            toast({
                variant: "destructive",
                title: "ভুল উত্তর",
                description: "সঠিক উত্তর দিয়ে আবার চেষ্টা করুন।",
            });
        }
        setIsSubmitting(false);
    };

    const handleCollectReward = () => {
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
                description: 'ম্যাথ কুইজ',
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
            setQuizzesLeft(prev => prev - 1);
            setQuestion(generateQuestion());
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

    const isQuizDisabled = isSubmitting || quizzesLeft <= 0 || pendingReward !== null;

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
                    <h1 className="text-xl font-bold text-slate-800">ম্যাথ কুইজ</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <Puzzle className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">ম্যাথ কুইজ চ্যালেঞ্জ</h2>
                                <p className="text-slate-500 mb-6">গণিতের সমাধান করে আপনার জ্ঞান পরীক্ষা করুন এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>প্রতিটি সঠিক উত্তরের জন্য ৳{rewardAmount} পুরস্কার পাবেন।</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>ভুল উত্তর দিলে কোনো পয়েন্ট কাটা যাবে না।</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>দৈনিক সর্বোচ্চ {dailyLimit} বার কুইজ খেলতে পারবেন।</span>
                                        </li>
                                    </ul>
                                </div>

                                <Button onClick={() => setIsGameStarted(true)} className="w-full h-14 text-xl rounded-full">
                                    খেলা শুরু করুন
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                    <>
                        <Card className="overflow-hidden shadow-lg">
                            <CardContent className="p-6 flex flex-col items-center text-center">
                                <div className="p-5 bg-blue-500/10 rounded-2xl mb-4">
                                    <Puzzle className="w-16 h-16 text-blue-500" />
                                </div>
                                <h2 className="text-3xl font-bold text-slate-800 tracking-widest">{question.text}</h2>
                                <p className="text-slate-500 mt-1">সঠিক উত্তর দিয়ে পুরস্কার জিতুন</p>
                                <Separator className="my-6" />
                                <div className="w-full max-w-sm">
                                    <Input
                                        type="number"
                                        placeholder="আপনার উত্তর লিখুন"
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        className="h-14 text-center text-2xl font-bold rounded-full"
                                        disabled={isQuizDisabled}
                                    />
                                    <Button
                                        className="w-full mt-4 h-14 text-xl rounded-full"
                                        onClick={handleSubmit}
                                        disabled={isQuizDisabled}
                                    >
                                        {isSubmitting ? 'প্রসেসিং...' : 'জমা দিন'}
                                    </Button>
                                </div>
                                <p className="text-sm text-slate-500 mt-4">
                                    {quizzesLeft > 0 ? `আজকের জন্য ${quizzesLeft}টি কুইজ বাকি আছে` : "আজকের জন্য আপনার কুইজ শেষ"}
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
                        <DialogTitle className="text-3xl font-bold">সঠিক উত্তর!</DialogTitle>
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

    