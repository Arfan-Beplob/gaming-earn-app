'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Copy, Gift, Share2, Users } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

interface UserData {
    referralCode: string;
    referrals: number;
}

export default function ReferPage() {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
                    setUserId(user.uid);
                    const userRef = ref(db, 'users/' + user.uid);
                    onValue(userRef, (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.val();
                            setUserData({
                                referralCode: data.referralCode || '',
                                referrals: data.referrals || 0
                            });
                        }
                    });
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
            }
        }
    }, []);

    const handleCopyCode = () => {
        if (!userData || !userData.referralCode) return;
        const textToCopy = `আমার রেফারেল কোড ব্যবহার করে গেমিং আর্ন-এ যোগ দিন এবং বোনাস জিতুন! কোড: ${userData.referralCode}`;
        navigator.clipboard.writeText(textToCopy);
        toast({
            title: 'সফল',
            description: 'আপনার রেফারেল বার্তা কপি করা হয়েছে!',
        });
    };
    
    const handleShare = async () => {
        if (!userData || !userData.referralCode) return;
        const shareData = {
            title: 'গেমিং আর্ন-এ যোগ দিন!',
            text: `আমি আপনাকে গেমিং আর্ন অ্যাপে আমন্ত্রণ জানাচ্ছি। আমার রেফারেল কোড ব্যবহার করে সাইন আপ করুন এবং বোনাস জিতুন! কোড: ${userData.referralCode}`,
            url: window.location.origin
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                 handleCopyCode();
            }
        } catch (error: any) {
            if (error.name === 'AbortError' || error.message.includes('Permission denied')) {
                 handleCopyCode();
                 toast({
                    title: 'কপি করা হয়েছে',
                    description: 'আপনার রেফারেল বার্তাটি কপি করা হয়েছে।',
                });
            } else {
                console.error('Error sharing:', error);
                handleCopyCode();
                 toast({
                    title: 'কপি করা হয়েছে',
                    description: 'আপনার রেফারেল বার্তাটি কপি করা হয়েছে।',
                });
            }
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">রেফার করুন এবং আয় করুন</h1>

            <Card className="text-center">
                <CardHeader>
                    <div className="mx-auto bg-indigo-100 p-4 rounded-full w-fit mb-4">
                        <Users className="w-10 h-10 text-indigo-500" />
                    </div>
                    <CardTitle className="text-2xl">আপনার বন্ধুদের আমন্ত্রণ জানান</CardTitle>
                    <CardDescription>আপনার রেফারেল কোড শেয়ার করে আকর্ষণীয় পুরস্কার জিতুন।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <p className="text-sm text-slate-500 mb-2">আপনার ইউনিক রেফারেল কোড</p>
                        <div className="flex items-center justify-center w-full max-w-sm mx-auto">
                            {userData ? (
                                <>
                                    <Input
                                        readOnly
                                        value={userData.referralCode}
                                        className="h-14 text-center text-xl font-bold tracking-widest bg-slate-100 border-dashed"
                                    />
                                    <Button size="icon" variant="ghost" className="h-14 w-14" onClick={handleCopyCode} disabled={!userData.referralCode}>
                                        <Copy className="w-6 h-6" />
                                    </Button>
                                </>
                            ) : (
                                <Skeleton className="h-14 w-full" />
                            )}
                        </div>
                    </div>
                    <Button className="w-full max-w-sm h-14 text-lg" onClick={handleShare} disabled={!userData || !userData.referralCode}>
                        <Share2 className="mr-2" />
                        এখনই শেয়ার করুন
                    </Button>
                </CardContent>
            </Card>
            
            <Card>
                 <CardHeader>
                    <CardTitle>আমার রেফারেল</CardTitle>
                 </CardHeader>
                 <CardContent>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-slate-100">
                        <p className="font-bold text-slate-700">মোট সফল রেফারেল</p>
                        {userData ? (
                            <p className="font-bold text-2xl text-primary">{userData.referrals}</p>
                        ) : (
                            <Skeleton className="h-8 w-8" />
                        )}
                    </div>
                 </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>কিভাবে কাজ করে?</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-4 text-slate-600">
                        <li className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                            <span>আপনার বন্ধুদের সাথে আপনার ইউনিক রেফারেল কোড শেয়ার করুন।</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                            <span>আপনার বন্ধু যখন আপনার কোড ব্যবহার করে রেজিস্টার করবে, আপনি বোনাস পাবেন।</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Gift className="w-5 h-5 text-rose-500 mt-1 shrink-0" />
                            <span>আপনার বন্ধুও রেজিস্টার করার সাথে সাথে একটি সাইন-আপ বোনাস পাবে।</span>
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
