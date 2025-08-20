
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, ArrowLeft, Star, Loader2, Coins } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push } from "firebase/database";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import Confetti from 'react-confetti';
import { useAppContext } from "@/contexts/AppContext";
import WatchAdDialog from "@/components/app/watch-ad-dialog";
import InterstitialAdDialog from "@/components/app/interstitial-ad-dialog";

const WheelSVG = ({ rotation, rewards }: { rotation: number, rewards: number[] }) => {
    const NUM_SEGMENTS = rewards.length;
    const ANGLE_PER_SEGMENT = 360 / NUM_SEGMENTS;

    return (
        <motion.svg
            viewBox="0 0 300 300"
            className="w-full h-full"
            animate={{ rotate: rotation }}
            transition={{ duration: 5, ease: 'circOut' }}
        >
            <defs>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000000" floodOpacity="0.2"/>
                </filter>
            </defs>
            <g filter="url(#shadow)">
                {rewards.map((reward, i) => {
                    const startAngle = i * ANGLE_PER_SEGMENT;
                    const endAngle = (i + 1) * ANGLE_PER_SEGMENT;
                    const largeArcFlag = ANGLE_PER_SEGMENT <= 180 ? '0' : '1';
                    
                    const x1 = 150 + 140 * Math.cos(Math.PI * startAngle / 180);
                    const y1 = 150 + 140 * Math.sin(Math.PI * startAngle / 180);
                    const x2 = 150 + 140 * Math.cos(Math.PI * endAngle / 180);
                    const y2 = 150 + 140 * Math.sin(Math.PI * endAngle / 180);
                    
                    const colors = ["#fde68a", "#fca5a5", "#a7f3d0", "#a5f3fc", "#d8b4fe", "#f9a8d4", "#fcd34d", "#fdba74"];
                    
                    return (
                        <path
                            key={i}
                            d={`M150,150 L${x1},${y1} A140,140 0 ${largeArcFlag},1 ${x2},${y2} Z`}
                            fill={colors[i % colors.length]}
                            stroke="#ffffff"
                            strokeWidth="2"
                        />
                    );
                })}
            </g>
            {rewards.map((reward, i) => {
                const angle = (i * ANGLE_PER_SEGMENT) + (ANGLE_PER_SEGMENT / 2);
                const textX = 150 + 100 * Math.cos(Math.PI * angle / 180);
                const textY = 150 + 100 * Math.sin(Math.PI * angle / 180);

                return (
                     <text
                        key={i}
                        x={textX}
                        y={textY}
                        dy="8"
                        transform={`rotate(${angle + 90}, ${textX}, ${textY})`}
                        fill="#44403c"
                        fontSize="24"
                        fontWeight="bold"
                        textAnchor="middle"
                    >
                       {reward}
                    </text>
                );
            })}
        </motion.svg>
    )
};


export default function SpinWheelPage() {
    const { settings, loading, userId } = useAppContext();
    const [rewards, setRewards] = useState<number[]>([]);
    const [dailyLimit, setDailyLimit] = useState(5);
    const [isSpinning, setIsSpinning] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [spinsLeft, setSpinsLeft] = useState(dailyLimit);
    const [rotation, setRotation] = useState(0);
    const [isCollecting, setIsCollecting] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [showAd, setShowAd] = useState(false);
    const [showInterstitialAd, setShowInterstitialAd] = useState(false);
    const { toast } = useToast();
    
    const adsEnabled = settings?.ads?.enabled !== false;
    const adUnits = settings?.ads?.adUnits;

    useEffect(() => {
        if (settings && settings.spinWheel) {
            const spinSettings = settings.spinWheel;
            setRewards(spinSettings.rewards || [100, 50, 500, 10, 200, 0, 150, 20]); // Fallback rewards
            const limit = spinSettings.dailyLimit || 5; // Fallback limit
            setDailyLimit(limit);
            setSpinsLeft(limit);
        } else {
            // Fallback settings if nothing in DB
            setRewards([100, 50, 500, 10, 200, 0, 150, 20]);
            setDailyLimit(5);
            setSpinsLeft(5);
        }
    }, [settings]);

    const handleSpin = () => {
        if (spinsLeft <= 0) {
            toast({
                title: "স্পিন শেষ",
                description: `আপনার আজকের জন্য ${dailyLimit}টি স্পিন শেষ। আবার চেষ্টা করুন আগামীকাল।`,
                variant: "destructive"
            });
            return;
        }
        if (isSpinning || pendingReward !== null || !userId || rewards.length === 0) return;

        setIsSpinning(true);
        setSpinsLeft(prev => prev - 1);

        const randomIndex = Math.floor(Math.random() * rewards.length);
        const reward = rewards[randomIndex];
        
        const ANGLE_PER_SEGMENT = 360 / rewards.length;
        const segmentCenterAngle = ANGLE_PER_SEGMENT * randomIndex + ANGLE_PER_SEGMENT / 2;
        const rotationToTarget = 270 - segmentCenterAngle;
        
        const fullSpins = 6;
        const newRotation = rotation - (rotation % 360) + (360 * fullSpins) + rotationToTarget;

        setRotation(newRotation);

        setTimeout(() => {
            setIsSpinning(false);
            setPendingReward(reward);
            if(reward > 0) {
                setShowConfetti(true);
            }
        }, 5000); // 5 seconds spin
    };
    
    const handleRewardCollection = () => {
        if (pendingReward === null || isCollecting || !userId) return;

        setIsCollecting(true);
        const reward = pendingReward;

        if (reward > 0) {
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
                    description: 'স্পিন হুইল',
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
                            <span className="font-bold">সফল!</span>
                        </div>
                    ),
                    description: `আপনার একাউন্টে ${reward} কয়েন যোগ করা হয়েছে।`,
                    className: "bg-green-50 border-green-200 text-slate-800"
                });
             }).catch((err) => {
                 toast({ variant: 'destructive', title: 'ব্যর্থ', description: 'কিছু একটা সমস্যা হয়েছে।'});
             }).finally(() => {
                setPendingReward(null);
                setIsCollecting(false);
             })
        } else {
             toast({
                title: "দুঃখিত!",
                description: `আপনি কোনো পুরস্কার পাননি। আবার চেষ্টা করুন!`,
                variant: "destructive"
            });
            setPendingReward(null);
            setIsCollecting(false);
        }
    }

    const handleCollectReward = () => {
        if (adsEnabled && pendingReward > 0) {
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


    if (loading) {
         return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
            </div>
        );
    }


    return (
        <div className="bg-slate-50 min-h-screen">
            {showConfetti && <Confetti recycle={false} onConfettiComplete={() => setShowConfetti(false)} />}
             <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">স্পিন হুইল</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <Star className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">স্পিন হুইল চ্যালেঞ্জ</h2>
                                <p className="text-slate-500 mb-6">চাকা ঘুরিয়ে আপনার ভাগ্য পরীক্ষা করুন এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                         <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>দৈনিক সর্বোচ্চ {dailyLimit} বার স্পিন করতে পারবেন।</span>
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>পুরস্কার সংগ্রহ করার পর তা আপনার ব্যালেন্সে যোগ হবে।</span>
                                        </li>
                                         <li className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary" />
                                            <span>প্রতিটি স্পিনের জন্য কোনো পয়েন্ট কাটা হবে না।</span>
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
                             <div className="relative w-64 h-64 md:w-72 md:h-72 mb-8 flex items-center justify-center">
                               {loading ? (
                                    <Loader2 className="w-16 h-16 animate-spin text-primary" />
                               ) : (
                                <>
                                   <div className="absolute w-full h-full p-2 flex items-center justify-center">
                                        <WheelSVG rotation={rotation} rewards={rewards} />
                                   </div>
                                   <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10">
                                        <div className="w-0 h-0 
                                          border-l-[20px] border-l-transparent
                                          border-r-[20px] border-r-transparent
                                          border-t-[30px] border-t-rose-500 shadow-lg"
                                          style={{filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))'}}
                                          >
                                        </div>
                                    </div>
                                   <div 
                                        className="absolute w-20 h-20 rounded-full bg-white border-8 border-yellow-300 flex items-center justify-center cursor-pointer select-none shadow-inner"
                                        onClick={handleSpin}
                                    >
                                        <span className="font-bold text-rose-500 text-xl">স্পিন</span>
                                   </div>
                                </>
                               )}
                            </div>
                            
                            <p className="text-slate-500 mt-1">চাকা ঘুরান ও পুরস্কার জিতুন</p>
                            <Separator className="my-6" />
                            <div className="flex justify-around w-full">
                                <div className="text-center">
                                    <p className="text-slate-500">পুরস্কার (AB Coin)</p>
                                    <p className="font-bold text-lg text-primary">{rewards.length > 0 ? `${Math.min(...rewards)}-${Math.max(...rewards)}` : '0'}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-500">অবশিষ্ট</p>
                                    <p className="font-bold text-lg text-teal-500">{spinsLeft} বার</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <h3 className="font-bold text-lg mb-4 text-slate-800">খেলার নিয়ম</h3>
                            <ul className="space-y-3 text-slate-600">
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>দৈনিক সর্বোচ্চ {dailyLimit} বার স্পিন করতে পারবেন।</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>পুরস্কার সংগ্রহ করার পর তা আপনার ব্যালেন্সে যোগ হবে।</span>
                                </li>
                                 <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>প্রতিটি স্পিনের জন্য কোনো পয়েন্ট কাটা হবে না।</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </>
                )}
            </main>

            <Dialog open={pendingReward !== null && !showAd} onOpenChange={(isOpen) => { if(!isOpen) setPendingReward(null) }}>
                <DialogContent className="w-[calc(100%-2rem)]">
                    <DialogHeader className="items-center text-center">
                         <div className="p-3 bg-yellow-400/20 rounded-full mb-2 border-4 border-yellow-400/50">
                             <Star className="h-10 w-10 text-yellow-500" />
                         </div>
                        <DialogTitle className="text-3xl font-bold">অভিনন্দন!</DialogTitle>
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
    )
}
