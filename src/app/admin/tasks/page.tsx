
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, onValue, update } from 'firebase/database';
import { Loader2, RotateCw, Puzzle, Gift, BrainCircuit, Users, CircleDollarSign, ShoppingCart, Activity, BookOpen, Lightbulb, Keyboard, Type } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const allTasks = [
    { id: 'spin', title: "স্পিন হুইল", icon: RotateCw },
    { id: 'math', title: "ম্যাথ কুইজ", icon: Puzzle },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", icon: Gift },
    { id: 'memory-match', title: "মেমরি ম্যাচ", icon: BrainCircuit },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান", icon: BookOpen },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান", icon: Lightbulb },
    { id: 'captcha', title: "ক্যাপচা পূরণ", icon: Keyboard },
    { id: 'word-learning', title: "শব্দ শিখি", icon: Type },
    { id: 'refer', title: "রেফার করুন", icon: Users },
    { id: 'video', title: "ভিডিও দেখুন", icon: CircleDollarSign },
    { id: 'offers', title: "অন্যান্য", icon: ShoppingCart },
]

interface TaskSettings {
    [key: string]: {
        enabled: boolean;
    };
}

export default function AdminTasksPage() {
    const [taskSettings, setTaskSettings] = useState<TaskSettings>({});
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const settingsRef = ref(db, 'settings/tasks');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                setTaskSettings(snapshot.val());
            } else {
                // Initialize with default settings if none exist
                const defaultSettings: TaskSettings = {};
                allTasks.forEach(task => {
                    defaultSettings[task.id] = { enabled: true };
                });
                setTaskSettings(defaultSettings);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleToggleTask = (taskId: string) => {
        const newStatus = !(taskSettings[taskId]?.enabled ?? true);
        const settingsRef = ref(db, `settings/tasks/${taskId}`);
        
        update(settingsRef, { enabled: newStatus })
            .then(() => {
                toast({
                    title: 'সফল',
                    description: `"${allTasks.find(t => t.id === taskId)?.title}" কাজটি ${newStatus ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`,
                });
            })
            .catch((error) => {
                toast({
                    variant: 'destructive',
                    title: 'ব্যর্থ',
                    description: `কিছু একটা সমস্যা হয়েছে: ${error.message}`,
                });
            });
    };

    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold">কাজসমূহ পরিচালনা</h1>
                <p className="text-muted-foreground">এখান থেকে ব্যবহারকারীদের জন্য কাজ সক্রিয় বা নিষ্ক্রিয় করুন।</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>কাজের তালিকা</CardTitle>
                    <CardDescription>
                        সুইচ ব্যবহার করে প্রতিটি কাজ সক্রিয় বা নিষ্ক্রিয় করুন। পরিবর্তনগুলো ব্যবহারকারীদের জন্য রিয়েল-টাইমে আপডেট হবে।
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                         <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {allTasks.map(task => {
                                const Icon = task.icon;
                                const isEnabled = taskSettings[task.id]?.enabled ?? true;
                                return (
                                     <Card key={task.id} className="p-4">
                                        <div className="flex items-center justify-between">
                                            <div className='flex items-center gap-4'>
                                                <Icon className="h-8 w-8 text-primary" />
                                                <h3 className="font-semibold text-lg">{task.title}</h3>
                                            </div>
                                            <Switch
                                                id={`task-switch-${task.id}`}
                                                checked={isEnabled}
                                                onCheckedChange={() => handleToggleTask(task.id)}
                                                aria-label={`Toggle ${task.title}`}
                                            />
                                        </div>
                                     </Card>
                                )
                           })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
