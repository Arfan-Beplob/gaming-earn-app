
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Gift, ArrowLeft, Star, Loader2, Coins } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push } from "firebase/database";
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppContext } from '@/contexts/AppContext';
import WatchAdDialog from '@/components/app/watch-ad-dialog';
import InterstitialAdDialog from '@/components/app/interstitial-ad-dialog';

const ConfettiEffect = dynamic(() => import('react-confetti'), { ssr: false });

function ScratchCardComponent({ onComplete, reward, isScratched }: { onComplete: (scratchedPercent: number) => void, reward: number, isScratched: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const container = canvas.parentElement;
        if (container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }
        
        if (isScratched) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#bdc3c7');
        gradient.addColorStop(1, '#2c3e50');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.globalCompositeOperation = 'destination-out';
    }, [isScratched]);

    const getPosition = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        if ('touches' in e) {
            return { x: (e.touches[0].clientX - rect.left) * scaleX, y: (e.touches[0].clientY - rect.top) * scaleY };
        }
        return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    }

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        if(isScratched) return;
        setIsDrawing(true);
        draw(e);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        if (!isDrawing || isScratched) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { x, y } = getPosition(e);
        ctx.beginPath();
        ctx.arc(x, y, 25, 0, 2 * Math.PI);
        ctx.fill();
    };

    const stopDrawing = () => {
        if (!isDrawing || isScratched) return;
        setIsDrawing(false);
        
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let transparentPixels = 0;
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 128) {
                transparentPixels++;
            }
        }
        const scratchedPercent = (transparentPixels / (canvas.width * canvas.height)) * 100;
        onComplete(scratchedPercent);
    };

    return (
        <div className="relative w-full aspect-[1.618] max-w-sm rounded-2xl shadow-2xl overflow-hidden bg-gradient-to-br from-amber-300 to-yellow-500 flex items-center justify-center">
            <div className="text-center p-4 flex flex-col items-center justify-center">
                <p className="text-xl font-semibold text-yellow-900">অভিনন্দন!</p>
                <div className="flex items-center gap-2 my-2">
                    <Coins className="w-12 h-12 text-white drop-shadow-lg"/>
                    <p className="text-6xl font-bold text-white tracking-tight drop-shadow-lg">{reward}</p>
                </div>
                 <p className="text-lg font-medium text-yellow-800">আপনি জিতেছেন</p>
            </div>
            <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full cursor-crosshair rounded-2xl touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
            />
        </div>
    );
};

const ScratchCardCanvas = dynamic(() => Promise.resolve(ScratchCardComponent), { 
    ssr: false,
    loading: () =>  <div className="w-full aspect-[1.618] max-w-sm rounded-2xl bg-slate-200 flex items-center justify-center">
        <p className="text-slate-600 text-xl font-bold">লোড হচ্ছে...</p>
    </div>
});

const DEFAULT_LIMIT = 10;
const DEFAULT_REWARD = 100;

export default function ScratchCardPage() {
    const { settings, loading, userId } = useAppContext();
    const [dailyLimit, setDailyLimit] = useState(DEFAULT_LIMIT);
    const [rewardAmount, setRewardAmount] = useState(DEFAULT_REWARD);
    const [scratchesLeft, setScratchesLeft] = useState(DEFAULT_LIMIT);
    const [showConfetti, setShowConfetti] = useState(false);
    const [currentReward, setCurrentReward] = useState(0);
    const [isCardScratched, setIsCardScratched] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const [showAd, setShowAd] = useState(false);
    const [showInterstitialAd, setShowInterstitialAd] = useState(false);
    const { toast } = useToast();

    const adsEnabled = settings?.ads?.enabled !== false;
    const adUnits = settings?.ads?.adUnits;

    useEffect(() => {
        if (settings && settings.scratch) {
            const scratchSettings = settings.scratch;
            setDailyLimit(scratchSettings.dailyLimit || DEFAULT_LIMIT);
            setRewardAmount(scratchSettings.reward || DEFAULT_REWARD);
            setScratchesLeft(scratchSettings.dailyLimit || DEFAULT_LIMIT);
        } else {
             setScratchesLeft(DEFAULT_LIMIT);
        }
    }, [settings]);
    
    useEffect(() => {
        if(isGameStarted) {
            generateNewCard();
        }
    }, [isGameStarted, rewardAmount])

    const generateNewCard = () => {
        if(scratchesLeft > 0) {
            const randomReward = Math.floor(Math.random() * rewardAmount) + 1;
            setCurrentReward(randomReward);
            setIsCardScratched(false);
            setShowConfetti(false);
            setScratchesLeft(prev => prev - 1);
        } else {
             toast({
                variant: "destructive",
                title: "শেষ",
                description: "আজকের জন্য আপনার স্ক্র্যাচ কার্ড শেষ।",
            });
        }
    }

    const handleScratchComplete = (scratchedPercent: number) => {
        if (isCardScratched || scratchedPercent < 50 || pendingReward !== null) return;
        
        setIsCardScratched(true);
        setPendingReward(currentReward);
        setShowConfetti(true);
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
                description: 'স্ক্র্যাচ কার্ড',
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
                description: `আপনি ${reward} AB Coin জিতেছেন!`,
                className: "bg-green-50 border-green-200 text-slate-800"
            });
        }).catch(() => {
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

     if (loading) {
         return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="bg-slate-50 min-h-screen">
            <AnimatePresence>
                {showConfetti && <ConfettiEffect recycle={false} numberOfPieces={300} onConfettiComplete={() => setShowConfetti(false)} />}
            </AnimatePresence>
            <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">স্ক্র্যাচ কার্ড</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                     <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <Gift className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">স্ক্র্যাচ এবং জিতুন</h2>
                                <p className="text-slate-500 mb-6">কার্ড ঘষে আপনার ভাগ্য পরীক্ষা করুন এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-3 text-slate-600">
                                         <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>প্রতিটি কার্ডে সর্বোচ্চ {rewardAmount} AB Coin পর্যন্ত পুরস্কার জিততে পারেন।</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>পুরস্কার আপনার মূল ব্যালেন্সে যোগ হবে।</span>
                                        </li>
                                         <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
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
                            <div className="p-5 bg-rose-500/10 rounded-2xl mb-4">
                                <Gift className="w-16 h-16 text-rose-500" />
                            </div>
                            <p className="text-slate-500 mt-1 mb-6">কার্ডটি ঘষে আপনার পুরস্কার জিতুন</p>
                            
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentReward}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full flex justify-center"
                                >
                                    {scratchesLeft >= 0 ? (
                                        <ScratchCardCanvas onComplete={handleScratchComplete} reward={currentReward} isScratched={isCardScratched} />
                                    ) : (
                                        <div className="w-full aspect-[1.618] max-w-sm rounded-2xl bg-slate-200 flex items-center justify-center">
                                            <p className="text-slate-600 text-xl font-bold">আজকের জন্য শেষ</p>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            <Separator className="my-6" />
                            <div className="flex justify-around w-full">
                                <div className="text-center">
                                    <p className="text-slate-500">পুরস্কার</p>
                                    <p className="font-bold text-lg text-primary">১ - {rewardAmount} AB Coin</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-500">অবশিষ্ট</p>
                                    <p className="font-bold text-lg text-rose-500">{scratchesLeft + 1} বার</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {isCardScratched && pendingReward === null && (
                        <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}>
                            <Button onClick={generateNewCard} className="w-full h-12 text-lg" disabled={scratchesLeft < 0}>
                            {scratchesLeft >= 0 ? 'পরবর্তী কার্ড' : 'আজকের জন্য শেষ'}
                            </Button>
                        </motion.div>
                    )}
                </>
                )}
            </main>

            <Dialog open={pendingReward !== null && !showAd} onOpenChange={(isOpen) => { if(!isOpen) setPendingReward(null) }}>
                <DialogContent>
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
    );
}
