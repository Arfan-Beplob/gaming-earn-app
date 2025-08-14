'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, BrainCircuit, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function MemoryMatchPage() {
    return (
        <div className="bg-slate-50 min-h-screen">
            <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">মেমরি ম্যাচ</h1>
                    <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
                        ৳80
                    </Badge>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card className="overflow-hidden shadow-lg">
                    <CardContent className="p-6 flex flex-col items-center text-center">
                        <div className="p-5 bg-pink-500/10 rounded-2xl mb-4">
                            <BrainCircuit className="w-16 h-16 text-pink-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">মেমরি ম্যাচ</h2>
                        <p className="text-slate-500 mt-1">কার্ড মিলান করুন ও পুরস্কার জিতুন</p>
                        <Separator className="my-6" />
                        <div className="flex justify-around w-full">
                            <div className="text-center">
                                <p className="text-slate-500">পুরস্কার</p>
                                <p className="font-bold text-lg text-primary">৳10-50</p>
                            </div>
                            <div className="text-center">
                                <p className="text-slate-500">অবশিষ্ট</p>
                                <p className="font-bold text-lg text-pink-500">2 বার</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <h3 className="font-bold text-lg mb-4 text-slate-800">গেমের নিয়ম</h3>
                        <ul className="space-y-3 text-slate-600">
                            <li className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>কার্ড জোড়া মিলান করুন</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>দ্রুত সম্পন্ন করলে বেশি পয়েন্ট</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-primary" />
                                <span>দৈনিক সর্বোচ্চ 3 বার খেলা যাবে</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </main>
            
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-sm border-t">
                <Button className="w-full h-14 text-xl rounded-full">
                    গেম শুরু করুন
                </Button>
            </div>
        </div>
    );
}
