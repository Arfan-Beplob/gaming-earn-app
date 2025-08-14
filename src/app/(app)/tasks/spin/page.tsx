
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, RotateCw, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';

export default function SpinWheelPage() {
    const [isSpinning, setIsSpinning] = useState(false);
    const [spinResult, setSpinResult] = useState<number | null>(null);
    const [spinsLeft, setSpinsLeft] = useState(5);
    const [rotation, setRotation] = useState(0);
    const { toast } = useToast();

    const rewards = [10, 5, 20, 0, 15, 2, 50, 1];
    const spinDuration = 4; // seconds

    const handleSpin = () => {
        if (spinsLeft <= 0) {
            toast({
                title: "স্পিন শেষ",
                description: "আপনার আজকের জন্য স্পিন শেষ। আবার চেষ্টা করুন আগামীকাল।",
                variant: "destructive"
            });
            return;
        }
        if (isSpinning) return;

        setIsSpinning(true);
        setSpinResult(null);
        setSpinsLeft(prev => prev - 1);

        const randomIndex = Math.floor(Math.random() * rewards.length);
        const reward = rewards[randomIndex];
        // Each segment is 360 / 8 = 45 degrees.
        // We add a random offset within the segment to make it look more natural.
        const angle = randomIndex * 45 + Math.random() * 30 - 15;
        const newRotation = rotation + 360 * 5 + angle;
        setRotation(newRotation);

        setTimeout(() => {
            setIsSpinning(false);
            setSpinResult(reward);
            toast({
                title: "অভিনন্দন!",
                description: `আপনি ৳${reward} জিতেছেন!`,
            });
        }, spinDuration * 1000);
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
                        ৳80
                    </Badge>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card className="overflow-hidden shadow-lg">
                    <CardContent className="p-6 flex flex-col items-center text-center">
                        <div className="relative w-80 h-80 md:w-96 md:h-96 mb-8 flex items-center justify-center">
                           <div className="absolute w-full h-full flex items-center justify-center">
                             <motion.div
                               animate={{ rotate: rotation }}
                               transition={{ duration: spinDuration, ease: "easeOut" }}
                               className="relative w-[95%] h-[95%]"
                             >
                                <Image 
                                    src="https://placehold.co/400x400.png" 
                                    alt="Spin Wheel" 
                                    width={400} 
                                    height={400}
                                    data-ai-hint="spin wheel"
                                    className="object-contain"
                                />
                             </motion.div>
                           </div>
                           <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
                                <div className="w-0 h-0 
                                  border-l-[15px] border-l-transparent
                                  border-r-[15px] border-r-transparent
                                  border-t-[25px] border-t-rose-500">
                                </div>
                            </div>
                           <div 
                                className="absolute w-20 h-20 rounded-full bg-white border-4 border-rose-500 flex items-center justify-center cursor-pointer select-none"
                                onClick={handleSpin}
                            >
                                <span className="font-bold text-rose-500 text-lg">স্পিন</span>
                           </div>
                        </div>

                        <AnimatePresence>
                            {spinResult !== null && !isSpinning && (
                                <motion.div
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    className="p-4 bg-green-100 rounded-lg text-green-700 font-bold text-xl mb-4"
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
            
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-sm border-t">
                <Button 
                    className="w-full h-14 text-xl rounded-full" 
                    onClick={handleSpin}
                    disabled={isSpinning || spinsLeft <= 0}
                >
                    {isSpinning ? 'ঘুরছে...' : 'স্পিন করুন'}
                </Button>
            </div>
        </div>
    );
}

