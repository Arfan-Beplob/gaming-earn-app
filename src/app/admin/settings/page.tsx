
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, onValue, set, update } from 'firebase/database';
import { Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface SpinWheelSettings {
    rewards: number[];
    dailyLimit: number;
}

export default function AdminSettingsPage() {
    const [spinSettings, setSpinSettings] = useState({ rewards: '', dailyLimit: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const settingsRef = ref(db, 'settings/spinWheel');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data: SpinWheelSettings = snapshot.val();
                setSpinSettings({
                    rewards: data.rewards?.join(', ') || '',
                    dailyLimit: data.dailyLimit?.toString() || ''
                });
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleSaveSpinSettings = () => {
        setIsSaving(true);
        const rewardsArray = spinSettings.rewards.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
        const limit = parseInt(spinSettings.dailyLimit, 10);
        
        if (rewardsArray.length === 0) {
            toast({
                variant: 'destructive',
                title: 'ভুল',
                description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।',
            });
            setIsSaving(false);
            return;
        }

        if (isNaN(limit) || limit <= 0) {
             toast({
                variant: 'destructive',
                title: 'ভুল',
                description: 'অনুগ্রহ করে দৈনিক স্পিনের একটি সঠিক সংখ্যা লিখুন।',
            });
            setIsSaving(false);
            return;
        }

        const settingsRef = ref(db, 'settings/spinWheel');
        update(settingsRef, { rewards: rewardsArray, dailyLimit: limit })
            .then(() => {
                toast({
                    title: 'সফল',
                    description: 'স্পিন হুইলের সেটিংস সফলভাবে সেভ হয়েছে।',
                });
            })
            .catch((error) => {
                toast({
                    variant: 'destructive',
                    title: 'ব্যর্থ',
                    description: `কিছু একটা সমস্যা হয়েছে: ${error.message}`,
                });
            })
            .finally(() => {
                setIsSaving(false);
            });
    };

    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold">অ্যাপ সেটিংস</h1>
                <p className="text-muted-foreground">এখান থেকে অ্যাপের বিভিন্ন কাজ এবং গেমের সেটিংস পরিবর্তন করুন।</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>স্পিন হুইল সেটিংস</CardTitle>
                    <CardDescription>
                        স্পিন হুইলের পুরস্কার এবং দৈনিক স্পিনের সংখ্যা নির্ধারণ করুন। পরিবর্তনগুলো অ্যাপে রিয়েল-টাইমে আপডেট হবে।
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                         <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="space-y-6 max-w-lg">
                            <div className="space-y-2">
                                <Label htmlFor="rewards">পুরস্কারের তালিকা (কমা দিয়ে আলাদা করুন)</Label>
                                <Input
                                    id="rewards"
                                    placeholder="10, 20, 5, 50, 0"
                                    value={spinSettings.rewards}
                                    onChange={(e) => setSpinSettings(prev => ({...prev, rewards: e.target.value}))}
                                    disabled={isSaving}
                                    className="h-12 text-base"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dailyLimit">দৈনিক স্পিনের সংখ্যা</Label>
                                <Input
                                    id="dailyLimit"
                                    type="number"
                                    placeholder="5"
                                    value={spinSettings.dailyLimit}
                                    onChange={(e) => setSpinSettings(prev => ({...prev, dailyLimit: e.target.value}))}
                                    disabled={isSaving}
                                     className="h-12 text-base"
                                />
                            </div>
                            <Separator />
                            <Button onClick={handleSaveSpinSettings} disabled={isSaving} size="lg">
                                {isSaving ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        সেভ হচ্ছে...
                                    </>
                                ) : (
                                    'স্পিন সেটিংস সেভ করুন'
                                )}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
