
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

const Wheel = ({ rotation, rewards }: { rotation: number, rewards: number[] }) => {
    const numSegments = rewards.length;
    const anglePerSegment = 360 / numSegments;
    const colors = ["#FFC107", "#FF9800", "#FF5722", "#F44336", "#E91E63", "#9C27B0", "#673AB7", "#3F51B5"];

    return (
        <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 4, ease: "easeOut" }}
            className="relative w-full h-full rounded-full border-8 border-yellow-300 shadow-2xl"
            style={{ background: `conic-gradient(from 0deg, ${rewards.map((_, i) => `${colors[i % colors.length]} ${i * anglePerSegment}deg ${(i + 1) * anglePerSegment}deg`).join(', ')})` }}
        >
            {rewards.map((reward, i) => (
                <div
                    key={i}
                    className="absolute w-1/2 h-1/2 origin-bottom-right flex items-center justify-center"
                    style={{
                        transform: `rotate(${i * anglePerSegment + anglePerSegment / 2}deg) translateY(-25%)`,
                        clipPath: `polygon(50% 100%, 0 0, 100% 0)`,
                    }}
                >
                    <span
                        className="text-2xl font-bold text-white"
                        style={{ transform: 'rotate(90deg)' }}
                    >
                       ৳{reward}
                    </span>
                </div>
            ))}
        </motion.div>
    );
};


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
        const angle = randomIndex * (360 / rewards.length);
        
        // Add multiple rotations and center the pointer on the segment
        const newRotation = rotation + 360 * 5 - angle - (360 / rewards.length / 2);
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
                           <div className="absolute w-[95%] h-[95%] flex items-center justify-center">
                                <Wheel rotation={rotation} rewards={rewards} />
                           </div>
                           <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10">
                                <div className="w-0 h-0 
                                  border-l-[20px] border-l-transparent
                                  border-r-[20px] border-r-transparent
                                  border-t-[30px] border-t-rose-500 shadow-lg">
                                </div>
                            </div>
                           <div 
                                className="absolute w-24 h-24 rounded-full bg-white border-8 border-yellow-300 flex items-center justify-center cursor-pointer select-none shadow-inner"
                                onClick={handleSpin}
                            >
                                <span className="font-bold text-rose-500 text-2xl">স্পিন</span>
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
