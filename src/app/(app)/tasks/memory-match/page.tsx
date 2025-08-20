
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, BrainCircuit, CheckCircle, RefreshCw, Star, Loader2, Coins } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, runTransaction, push } from "firebase/database";
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import Confetti from 'react-confetti';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppContext } from '@/contexts/AppContext';
import WatchAdDialog from '@/components/app/watch-ad-dialog';
import InterstitialAdDialog from '@/components/app/interstitial-ad-dialog';

const cardIcons = ['🐱', '🐶', '🐦', '🐠', '🐰', '🐢', '🦁', '🐘'];

const generateCards = () => {
    const icons = [...cardIcons, ...cardIcons];
    const shuffledIcons = icons.sort(() => Math.random() - 0.5);
    return shuffledIcons.map((icon, index) => ({
        id: index,
        icon: icon,
        isFlipped: false,
        isMatched: false,
    }));
};

interface MemoryCardProps {
    card: { id: number; icon: string; isFlipped: boolean; isMatched: boolean; };
    onClick: (id: number) => void;
    isDisabled: boolean;
}

const MemoryCard = ({ card, onClick, isDisabled }: MemoryCardProps) => (
    <div
        className="aspect-square perspective-1000"
        onClick={() => !card.isFlipped && !isDisabled && onClick(card.id)}
    >
        <motion.div
            className={cn("relative w-full h-full rounded-lg shadow-md transition-transform duration-500 preserve-3d", { 'cursor-pointer': !isDisabled })}
            animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className="absolute w-full h-full backface-hidden flex items-center justify-center bg-slate-200 rounded-lg">
                <BrainCircuit className="w-1/2 h-1/2 text-slate-400" />
            </div>
            <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center bg-primary/20 rounded-lg">
                <span className="text-4xl">{card.icon}</span>
            </div>
        </motion.div>
    </div>
);

const DEFAULT_LIMIT = 3;
const DEFAULT_REWARD = 500;

export default function MemoryMatchPage() {
    const { settings, loading, userId } = useAppContext();
    const [cards, setCards] = useState(generateCards());
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [isChecking, setIsChecking] = useState(false);
    const [moves, setMoves] = useState(0);
    const [dailyLimit, setDailyLimit] = useState(DEFAULT_LIMIT);
    const [rewardAmount, setRewardAmount] = useState(DEFAULT_REWARD);
    const [gamesLeft, setGamesLeft] = useState(DEFAULT_LIMIT);
    const [isGameWon, setIsGameWon] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [isGameStarted, setIsGameStarted] = useState(false);
    const [pendingReward, setPendingReward] = useState<number | null>(null);
    const [isCollecting, setIsCollecting] = useState(false);
    const [showAd, setShowAd] = useState(false);
    const [showInterstitialAd, setShowInterstitialAd] = useState(false);
    const { toast } = useToast();

    const adsEnabled = settings?.ads?.enabled !== false;
    const adUnits = settings?.ads?.adUnits;

    useEffect(() => {
        if (settings && settings['memory-match']) {
            const matchSettings = settings['memory-match'];
            setDailyLimit(matchSettings.dailyLimit || DEFAULT_LIMIT);
            setRewardAmount(matchSettings.reward || DEFAULT_REWARD);
            setGamesLeft(matchSettings.dailyLimit || DEFAULT_LIMIT);
        } else {
             setGamesLeft(DEFAULT_LIMIT);
        }
    }, [settings]);

    useEffect(() => {
        if (flippedCards.length === 2) {
            setIsChecking(true);
            setMoves(prev => prev + 1);
            const [firstCardIndex, secondCardIndex] = flippedCards;
            const firstCard = cards[firstCardIndex];
            const secondCard = cards[secondCardIndex];

            if (firstCard.icon === secondCard.icon) {
                setCards(prevCards => prevCards.map(card =>
                    card.icon === firstCard.icon ? { ...card, isMatched: true } : card
                ));
                setFlippedCards([]);
                setIsChecking(false);
            } else {
                setTimeout(() => {
                    setCards(prevCards => prevCards.map((card, index) =>
                        index === firstCardIndex || index === secondCardIndex ? { ...card, isFlipped: false } : card
                    ));
                    setFlippedCards([]);
                    setIsChecking(false);
                }, 1000);
            }
        }
    }, [flippedCards, cards]);

    useEffect(() => {
        if(!isGameStarted) return;
        const allMatched = cards.every(card => card.isMatched);
        if (allMatched && cards.length > 0 && !isGameWon) {
            setIsGameWon(true);
            setPendingReward(rewardAmount);
            setShowConfetti(true);
        }
    }, [cards, isGameStarted, isGameWon, rewardAmount]);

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
                description: 'মেমরি ম্যাচ',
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
        }).catch((error) => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: "কিছু একটা সমস্যা হয়েছে।" });
        }).finally(() => {
            setPendingReward(null);
            setIsCollecting(false);
        });
    };
    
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
            startGame();
        }
    };

    const handleInterstitialAdComplete = () => {
        setShowInterstitialAd(false);
        startGame();
    };

    const handleCardClick = (id: number) => {
        if (flippedCards.length < 2 && !cards[id].isFlipped) {
            setCards(prevCards => prevCards.map(card =>
                card.id === id ? { ...card, isFlipped: true } : card
            ));
            setFlippedCards(prev => [...prev, id]);
        }
    };

    const resetGame = () => {
        if (gamesLeft > 1) {
            setGamesLeft(prev => prev - 1);
            setCards(generateCards());
            setFlippedCards([]);
            setMoves(0);
            setIsGameWon(false);
            setShowConfetti(false);
            setIsGameStarted(true); // Keep the game board visible
        } else {
            toast({
                variant: "destructive",
                title: "শেষ",
                description: "আজকের জন্য আপনার খেলা শেষ।",
            });
            setIsGameStarted(false);
        }
    };
    
    const startGame = () => {
        setGamesLeft(dailyLimit);
        setCards(generateCards());
        setFlippedCards([]);
        setMoves(0);
        setIsGameWon(false);
        setShowConfetti(false);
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
                    <h1 className="text-xl font-bold text-slate-800">মেমরি ম্যাচ</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                {!isGameStarted ? (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Card className="text-center">
                            <CardContent className="p-6">
                                <BrainCircuit className="w-16 h-16 text-primary mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">মেমরি ম্যাচ চ্যালেঞ্জ</h2>
                                <p className="text-slate-500 mb-6">আপনার স্মৃতিশক্তি পরীক্ষা করুন এবং পুরস্কার জিতুন!</p>
                                
                                <div className="text-left bg-slate-100 p-4 rounded-lg mb-6">
                                    <h3 className="font-bold text-lg mb-2 text-slate-800">খেলার নিয়ম</h3>
                                    <ul className="space-y-2 text-slate-600">
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>একই রকম দুটি কার্ড খুঁজে বের করে মেলাতে হবে।</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>সবগুলো জোড়া সফলভাবে মেলালে {rewardAmount} AB Coin পর্যন্ত পুরস্কার পাবেন।</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                                            <span>দৈনিক সর্বোচ্চ {dailyLimit} বার গেম খেলতে পারবেন।</span>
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
                        <Card>
                            <CardContent className="p-4 flex justify-around items-center text-center">
                                <div>
                                    <p className="text-slate-500">চাল</p>
                                    <p className="font-bold text-2xl text-primary">{moves}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">অবশিষ্ট</p>
                                    <p className="font-bold text-2xl text-pink-500">{gamesLeft}</p>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <div className="grid grid-cols-4 gap-4">
                            {cards.map(card => (
                                <MemoryCard key={card.id} card={card} onClick={handleCardClick} isDisabled={isChecking || card.isMatched || isGameWon} />
                            ))}
                        </div>

                        <AnimatePresence>
                            {isGameWon && pendingReward === null && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <Button onClick={resetGame} className="w-full h-14 text-xl rounded-full">
                                        <RefreshCw className="mr-2" />
                                        {gamesLeft > 1 ? 'আবার খেলুন' : 'আজকের জন্য শেষ'}
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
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
                        <DialogDescription className="text-lg">আপনি গেমটি জিতেছেন</DialogDescription>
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
