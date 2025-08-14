
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, onValue, set } from 'firebase/database';
import { Loader2 } from 'lucide-react';

export default function AdminSettingsPage() {
    const [rewards, setRewards] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const settingsRef = ref(db, 'settings/spinWheel/rewards');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setRewards(data.join(', '));
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleSave = () => {
        setIsSaving(true);
        // Convert comma-separated string to an array of numbers
        const rewardsArray = rewards.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
        
        if (rewardsArray.length === 0) {
            toast({
                variant: 'destructive',
                title: 'ভুল',
                description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।',
            });
            setIsSaving(false);
            return;
        }

        const settingsRef = ref(db, 'settings/spinWheel');
        set(settingsRef, { rewards: rewardsArray })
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
        <div>
            <h1 className="text-3xl font-bold font-headline">অ্যাপ সেটিংস</h1>
            <p className="text-muted-foreground">এখান থেকে অ্যাপের বিভিন্ন সেটিংস পরিবর্তন করুন।</p>

            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>স্পিন হুইল সেটিংস</CardTitle>
                    <CardDescription>
                        স্পিন হুইলের পুরস্কারের পরিমাণ নির্ধারণ করুন। সংখ্যাগুলো কমা (,) দিয়ে আলাদা করুন।
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                         <div className="flex items-center justify-center h-24">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="space-y-4 max-w-lg">
                            <div className="space-y-2">
                                <Label htmlFor="rewards">পুরস্কারের তালিকা</Label>
                                <Input
                                    id="rewards"
                                    placeholder="10, 20, 5, 50, 0"
                                    value={rewards}
                                    onChange={(e) => setRewards(e.target.value)}
                                    disabled={isSaving}
                                />
                            </div>
                            <Button onClick={handleSave} disabled={isSaving}>
                                {isSaving ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        সেভ হচ্ছে...
                                    </>
                                ) : (
                                    'সেটিংস সেভ করুন'
                                )}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
