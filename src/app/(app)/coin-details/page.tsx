
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Coins, Gamepad2, Gift, HandCoins, HelpCircle, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAppContext } from "@/contexts/AppContext";
import { useMemo } from "react";

const earningMethods = [
    { title: "গেম খেলে", description: "ম্যাথ কুইজ, মেমরি ম্যাচ, স্পিন হুইল এবং অন্যান্য মজাদার গেম খেলে AB Coin উপার্জন করুন।", icon: Gamepad2 },
    { title: "দৈনিক বোনাস", description: "প্রতিদিন অ্যাপে লগইন করে আপনার দৈনিক বোনাস সংগ্রহ করুন।", icon: Gift },
    { title: "রেফার করে", description: "আপনার বন্ধুদের অ্যাপে আমন্ত্রণ জানিয়ে আকর্ষণীয় রেফারেল বোনাস জিতুন।", icon: HandCoins },
    { title: "বিশেষ অফার", description: "অ্যাপের মধ্যে থাকা বিভিন্ন অফার এবং সার্ভে সম্পন্ন করে অতিরিক্ত AB Coin আয় করুন।", icon: Wallet },
];

export default function CoinDetailsPage() {
    const { settings } = useAppContext();
    const coinValue = useMemo(() => settings?.coinValue || 100, [settings]);

    return (
        <div className="bg-slate-50 min-h-screen">
             <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/wallet">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">AB Coin পরিচিতি</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card className="text-center shadow-lg">
                    <CardHeader>
                         <div className="mx-auto bg-yellow-100 p-4 rounded-full w-fit mb-4">
                            <Coins className="w-12 h-12 text-yellow-500" />
                        </div>
                        <CardTitle className="text-3xl font-bold text-primary">AB Coin কী?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                            AB Coin হলো আমাদের অ্যাপের ভার্চুয়াল মুদ্রা, যা আপনি বিভিন্ন মজাদার কাজ এবং গেম খেলে উপার্জন করতে পারেন। এটি আপনার প্রতিটি অ্যাক্টিভিটির জন্য একটি পুরস্কার, যা আপনি পরে টাকায় রূপান্তর করে তুলতে পারবেন।
                        </p>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><HelpCircle className="text-primary"/> AB Coin-এর মূল্য</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-center gap-4 p-4 rounded-lg bg-primary/10 text-center">
                            <div className="flex items-center gap-2">
                                <Coins className="w-8 h-8 text-yellow-500"/>
                                <p className="text-2xl font-bold text-slate-800">{coinValue.toLocaleString('bn-BD')}</p>
                            </div>
                            <p className="text-2xl font-bold text-slate-600">=</p>
                            <p className="text-2xl font-bold text-teal-600">৳1</p>
                        </div>
                         <p className="text-center mt-2 text-muted-foreground">অর্থাৎ, প্রতি {coinValue.toLocaleString('bn-BD')} AB Coin-এর মূল্য ১ টাকা।</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>কিভাবে AB Coin উপার্জন করবেন?</CardTitle>
                        <CardDescription>নিচে কিছু উপায় দেওয়া হলো যার মাধ্যমে আপনি সহজেই AB Coin আয় করতে পারবেন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {earningMethods.map((method, index) => (
                            <div key={index} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-100/50">
                                <div className="p-3 bg-primary/10 rounded-full">
                                    <method.icon className="w-6 h-6 text-primary"/>
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800">{method.title}</h3>
                                    <p className="text-slate-600">{method.description}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
                
                 <Card>
                    <CardHeader>
                        <CardTitle>কিভাবে AB Coin ব্যবহার করবেন?</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div className="space-y-4 text-slate-700">
                         <p>
                            আপনার উপার্জিত AB Coin আপনি সহজেই টাকায় রূপান্তর করে আপনার পছন্দের পেমেন্ট গেটওয়ের (যেমন: বিকাশ, নগদ, রকেট) মাধ্যমে তুলতে পারবেন।
                        </p>
                        <p>
                            ওয়ালেট পৃষ্ঠা থেকে আপনি আপনার মোট AB Coin এবং তার সমপরিমাণ টাকার পরিমাণ দেখতে পারবেন। যখন আপনার অ্যাকাউন্টে সর্বনিম্ন উইথড্র পরিমাণ টাকা জমা হবে, আপনি টাকা তোলার জন্য অনুরোধ করতে পারবেন।
                        </p>
                         <Button asChild className="mt-4">
                            <Link href="/wallet">ওয়ালেটে যান</Link>
                         </Button>
                       </div>
                    </CardContent>
                </Card>

            </main>
        </div>
    );
}
