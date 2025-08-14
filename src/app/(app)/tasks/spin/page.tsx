
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, runTransaction, push } from "firebase/database";

const rewards = [10, 5, 50, 1, 20, 0, 15, 2];
const NUM_SEGMENTS = rewards.length;
const ANGLE_PER_SEGMENT = 360 / NUM_SEGMENTS;

const WheelSVG = ({ rotation }: { rotation: number }) => (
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
                   ৳{reward}
                </text>
            );
        })}
    </motion.svg>
);


export default function SpinWheelPage() {
    const [isSpinning, setIsSpinning] = useState(false);
    const [spinResult, setSpinResult] = useState<number | null>(null);
    const [spinsLeft, setSpinsLeft] = useState(5);
    const [rotation, setRotation] = useState(0);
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
                    const unsubscribe = onValue(userRef, (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.val();
                            setUserBalance(data.balance || 0);
                            // TODO: Add logic for daily spin limit from DB
                        }
                    });
                    return () => unsubscribe();
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
            }
        }
    }, []);

    const handleSpin = () => {
        if (spinsLeft <= 0) {
            toast({
                title: "স্পিন শেষ",
                description: "আপনার আজকের জন্য স্পিন শেষ। আবার চেষ্টা করুন আগামীকাল।",
                variant: "destructive"
            });
            return;
        }
        if (isSpinning || !userId) return;

        setIsSpinning(true);
        setSpinResult(null);
        setSpinsLeft(prev => prev - 1);

        const randomIndex = Math.floor(Math.random() * rewards.length);
        const reward = rewards[randomIndex];
        
        // This angle calculation ensures the pointer always lands in the middle of a segment.
        // Pointer is at the top (-90 degrees or 270 degrees).
        // To align the middle of segment `i` with the pointer, we need to rotate it to 270 degrees.
        const middleOfSegment = ANGLE_PER_SEGMENT / 2;
        const targetAngleForSegment = randomIndex * ANGLE_PER_SEGMENT + middleOfSegment;
        const angleToSet = 270 - targetAngleForSegment;

        const fullSpins = 6;
        // Make rotation cumulative to avoid jerky movements
        const newRotation = rotation + (360 * fullSpins) + angleToSet;
        setRotation(newRotation);

        setTimeout(() => {
            setIsSpinning(false);
            setSpinResult(reward);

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
                        title: "অভিনন্দন!",
                        description: `আপনি ৳${reward} জিতেছেন!`,
                    });
                 });
            } else {
                 toast({
                    title: "দুঃখিত!",
                    description: `আপনি কোনো পুরস্কার পাননি। আবার চেষ্টা করুন!`,
                    variant: "destructive"
                });
            }

        }, 5000); // 5 seconds spin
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
                    <h1 className="text-xl font-bold text-slate-800">স্পিন হুইল</h1>
                    <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
                        ৳{userBalance.toLocaleString('bn-BD')}
                    </Badge>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card className="overflow-hidden shadow-lg">
                    <CardContent className="p-6 flex flex-col items-center text-center">
                         <div className="relative w-64 h-64 md:w-72 md:h-72 mb-8 flex items-center justify-center">
                           <div className="absolute w-full h-full p-2 flex items-center justify-center">
                                <WheelSVG rotation={rotation} />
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
                        </div>

                        <AnimatePresence>
                            {spinResult !== null && !isSpinning && (
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.8, opacity: 0, y: 20 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    className="p-4 bg-gradient-to-br from-green-400 to-teal-500 rounded-xl text-white font-bold text-xl mb-4 shadow-lg w-full max-w-xs"
                                >
                                    আপনি পেয়েছেন: ৳{spinResult}
                                </motion.div>
                            )}
                        </AnimatePresence>
                        
                        <p className="text-slate-500 mt-1">চাকা ঘুরান ও পুরস্কার জিতুন</p>
                        <Separator className="my-6" />
                        <div className="flex justify-around w-full">
                            <div className="text-center">
                                <p className="text-slate-500">পুরস্কার</p>
                                <p className="font-bold text-lg text-primary">৳0-50</p>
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
                                <span>দৈনিক সর্বোচ্চ ৫ বার স্পিন করতে পারবেন।</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>স্পিন করে প্রাপ্ত পয়েন্ট আপনার ব্যালেন্সে যোগ হবে।</span>
                            </li>
                             <li className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>প্রতিটি স্পিনের জন্য কোনো পয়েন্ট কাটা হবে না।</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}


    