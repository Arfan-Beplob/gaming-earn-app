
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, update, get, push } from 'firebase/database';
import { Loader2, RotateCw, Puzzle, Gift, BrainCircuit, CircleDollarSign, ShoppingCart, X, PlusCircle, BookOpen, Lightbulb, Keyboard, Type, Send, Mail, Users, Coins, Tv, FileCode } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

interface TaskSetting {
    reward: string;
    dailyLimit: string;
    description: string;
    rewardText: string;
    rating: string;
}

interface VideoSettings {
    reward: string;
    duration: string;
    urls: string[];
}

interface SpinWheelSettings {
    rewards: string;
    dailyLimit: string;
}

interface OfferSettings {
    [key: string]: {
        reward: string;
    }
}

interface WordLearningQuestion {
    imageUrl: string;
    answer: string;
}

interface WordLearningSettings {
    reward: string;
    questions: WordLearningQuestion[];
}

interface QuizQuestion {
    question: string;
    answer: string;
}
interface QuizSettings {
    reward: string;
    questions: QuizQuestion[];
}

interface AllQuizSettings {
    math: QuizSettings;
    'islamic-knowledge': QuizSettings;
    'general-knowledge': QuizSettings;
}

const allTasks = [
    { id: 'spin', title: "স্পিন হুইল", icon: RotateCw },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", icon: Gift },
    { id: 'memory-match', title: "মেমরি ম্যাচ", icon: BrainCircuit },
    { id: 'captcha', title: "ক্যাপচা পূরণ", icon: Keyboard },
    { id: 'video', title: "ভিডিও দেখুন", icon: CircleDollarSign },
    { id: 'offers', title: "অন্যান্য", icon: ShoppingCart },
];

const quizTasks = [
    { id: 'math', title: "ম্যাথ কুইজ", icon: Puzzle },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান", icon: BookOpen },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান", icon: Lightbulb },
    { id: 'word-learning', title: "শব্দ শিখি", icon: Type },
]

const offerTasks = [
     { id: 'offer1', title: 'অ্যাপ ডাউনলোড' },
     { id: 'offer2', title: 'ছোট সার্ভে' },
     { id: 'offer3', title: 'গেম খেলুন' },
]

const emptyQuizState: QuizSettings = { reward: '', questions: [{ question: '', answer: '' }] };
const emptyWordLearningState: WordLearningSettings = { reward: '', questions: [{ imageUrl: '', answer: '' }] };


// Memoized QuizSettingsCard to prevent re-renders on parent state change
const QuizSettingsCard = React.memo(function QuizSettingsCard({
    quizType,
    title,
    icon: Icon,
    settings,
    taskSettings,
    onSettingsChange,
    onTaskSettingsChange,
    onSave,
    isSaving
}: {
    quizType: keyof AllQuizSettings | 'word-learning',
    title: string,
    icon: React.ElementType,
    settings: QuizSettings | WordLearningSettings,
    taskSettings: Partial<TaskSetting>,
    onSettingsChange: (quizType: keyof AllQuizSettings | 'word-learning', settings: any) => void,
    onTaskSettingsChange: (quizType: keyof AllQuizSettings | 'word-learning', field: keyof TaskSetting, value: string) => void,
    onSave: () => void,
    isSaving: boolean
}) {
    
    const handleQuestionChange = useCallback((index: number, field: string, value: string) => {
        const newQuestions = [...settings.questions];
        newQuestions[index] = { ...newQuestions[index], [field]: value };
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings.questions, onSettingsChange, quizType]);

    const addQuestion = useCallback(() => {
        const newQuestion = 'imageUrl' in settings.questions[0] ? { imageUrl: '', answer: '' } : { question: '', answer: '' };
        const newQuestions = [...settings.questions, newQuestion];
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings, onSettingsChange, quizType]);

    const removeQuestion = useCallback((index: number) => {
        let newQuestions = settings.questions.filter((_, i) => i !== index);
        if (newQuestions.length === 0) {
             const newQuestion = 'imageUrl' in settings.questions[0] ? { imageUrl: '', answer: '' } : { question: '', answer: '' };
            newQuestions = [newQuestion];
        }
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings.questions, onSettingsChange, quizType]);

    const handleRewardChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        onSettingsChange(quizType, { ...settings, reward: e.target.value });
    }, [settings, onSettingsChange, quizType]);

    return (
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Icon className="w-6 h-6"/> {title}</CardTitle>
                <CardDescription>{title} এর পুরস্কার এবং প্রশ্নাবলী নির্ধারণ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor={`${quizType}-reward`}>পুরস্কার (AB Coin)</Label>
                        <Input
                            id={`${quizType}-reward`}
                            type="number"
                            placeholder="200"
                            value={settings.reward}
                            onChange={handleRewardChange}
                            disabled={isSaving}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor={`${quizType}-rating`}>রেটিং (১-৫)</Label>
                        <Input
                            id={`${quizType}-rating`}
                            type="number"
                            step="0.1"
                            min="1"
                            max="5"
                            placeholder="4.5"
                            value={taskSettings.rating || ''}
                            onChange={(e) => onTaskSettingsChange(quizType, 'rating', e.target.value)}
                            disabled={isSaving}
                        />
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor={`${quizType}-rewardText`}>পুরস্কারের টেক্সট</Label>
                    <Input
                        id={`${quizType}-rewardText`}
                        placeholder="প্রতি গেমে ৫০০-২৫০০ AB Coin"
                        value={taskSettings.rewardText || ''}
                        onChange={(e) => onTaskSettingsChange(quizType, 'rewardText', e.target.value)}
                        disabled={isSaving}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`${quizType}-description`}>ছোট বর্ণনা</Label>
                    <Input
                        id={`${quizType}-description`}
                        placeholder="আপনার জ্ঞান পরীক্ষা করুন"
                        value={taskSettings.description || ''}
                        onChange={(e) => onTaskSettingsChange(quizType, 'description', e.target.value)}
                        disabled={isSaving}
                    />
                </div>

                <Separator />
                <div className="space-y-2">
                    <Label>প্রশ্ন এবং উত্তর</Label>
                     <ScrollArea className="h-72 pr-4 -mr-4">
                        <div className="space-y-2">
                        {settings.questions.map((q, index) => (
                            <div key={index} className="flex flex-col md:flex-row items-center gap-2 p-2 border rounded-lg">
                                { 'imageUrl' in q ? (
                                    <Input
                                        placeholder={`ছবির URL #${index + 1}`}
                                        value={q.imageUrl}
                                        onChange={(e) => handleQuestionChange(index, 'imageUrl', e.target.value)}
                                        disabled={isSaving}
                                        className="flex-1"
                                    />
                                ) : (
                                    <Input
                                        placeholder={`প্রশ্ন #${index + 1}`}
                                        value={q.question}
                                        onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                                        disabled={isSaving}
                                        className="flex-1"
                                    />
                                )}
                                <Input
                                    placeholder="সঠিক উত্তর"
                                    value={q.answer}
                                    onChange={(e) => handleQuestionChange(index, 'answer', e.target.value)}
                                    disabled={isSaving}
                                    className="w-full md:w-32"
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeQuestion(index)}
                                    disabled={isSaving || settings.questions.length === 1}
                                    className="text-red-500 hover:text-red-600"
                                >
                                    <X className="w-5 h-5" />
                                </Button>
                            </div>
                        ))}
                        </div>
                    </ScrollArea>
                     <Button variant="outline" size="sm" onClick={addQuestion} disabled={isSaving} className="mt-2">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        প্রশ্ন যোগ করুন
                    </Button>
                </div>
                <Button onClick={onSave} disabled={isSaving} className="w-full">
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {title} সেভ করুন
                </Button>
            </CardContent>
        </Card>
    )
});


export default function AdminSettingsPage() {
    const [spinSettings, setSpinSettings] = useState<SpinWheelSettings>({ rewards: '', dailyLimit: '' });
    const [taskSettings, setTaskSettings] = useState<{ [key: string]: Partial<TaskSetting> }>({});
    const [offerSettings, setOfferSettings] = useState<OfferSettings>({});
    const [referralSettings, setReferralSettings] = useState({ reward: '' });
    const [adSettings, setAdSettings] = useState({
        enabled: true,
        duration: '5',
        adUnits: {
            bannerTop: '',
            bannerBottom: '',
            interstitial: '',
            rewarded: ''
        }
    });
    
    const [allQuizSettings, setAllQuizSettings] = useState<AllQuizSettings & {'word-learning': WordLearningSettings}>({
        math: emptyQuizState,
        'islamic-knowledge': emptyQuizState,
        'general-knowledge': emptyQuizState,
        'word-learning': emptyWordLearningState,
    });
    
    const [notification, setNotification] = useState({ title: '', message: '' });
    const [coinValue, setCoinValue] = useState('');
    const [supportEmail, setSupportEmail] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [savingStates, setSavingStates] = useState<{ [key: string]: boolean }>({});
    const { toast } = useToast();

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            const settingsRef = ref(db, 'settings');
            const snapshot = await get(settingsRef);
            if (snapshot.exists()) {
                const data = snapshot.val();
                
                // All other tasks
                const newTaskSettings: { [key: string]: Partial<TaskSetting> } = {};
                [...allTasks, ...quizTasks].forEach(task => {
                    newTaskSettings[task.id] = {
                        reward: data[task.id]?.reward?.toString() || '',
                        dailyLimit: data[task.id]?.dailyLimit?.toString() || '',
                        description: data.tasks?.[task.id]?.description || '',
                        rewardText: data.tasks?.[task.id]?.rewardText || '',
                        rating: data.tasks?.[task.id]?.rating?.toString() || '4.5',
                    }
                });
                setTaskSettings(newTaskSettings);

                // Spin Wheel specific
                if (data.spinWheel) {
                    setSpinSettings({
                        rewards: data.spinWheel.rewards?.join(', ') || '',
                        dailyLimit: data.spinWheel.dailyLimit?.toString() || ''
                    });
                }
                
                setAllQuizSettings({
                    math: data.math && data.math.questions ? {
                        reward: data.math.reward?.toString() || '',
                        questions: data.math.questions
                    } : { ...emptyQuizState },
                    'islamic-knowledge': data['islamic-knowledge'] && data['islamic-knowledge'].questions ? {
                        reward: data['islamic-knowledge'].reward?.toString() || '',
                        questions: data['islamic-knowledge'].questions
                    } : { ...emptyQuizState },
                    'general-knowledge': data['general-knowledge'] && data['general-knowledge'].questions ? {
                        reward: data['general-knowledge'].reward?.toString() || '',
                        questions: data['general-knowledge'].questions
                    } : { ...emptyQuizState },
                     'word-learning': data['word-learning'] && data['word-learning'].questions ? {
                        reward: data['word-learning'].reward?.toString() || '',
                        questions: data['word-learning'].questions
                    } : { ...emptyWordLearningState },
                });

                // Offers
                if (data.offers) {
                    const newOfferSettings: OfferSettings = {};
                    offerTasks.forEach(offer => {
                        newOfferSettings[offer.id] = {
                            reward: data.offers[offer.id]?.reward?.toString() || '',
                        }
                    });
                    setOfferSettings(newOfferSettings);
                } else {
                    const defaultOfferSettings: OfferSettings = {};
                     offerTasks.forEach(offer => {
                        defaultOfferSettings[offer.id] = { reward: '' };
                    });
                    setOfferSettings(defaultOfferSettings);
                }

                // App Info & Coin Value
                setSupportEmail(data.appInfo?.supportEmail || '');
                setCoinValue(data.coinValue?.toString() || '100');

                // Referral
                if (data.refer) {
                    setReferralSettings({ reward: data.refer.reward?.toString() || '' });
                }
                 if(data.tasks?.refer) {
                    setTaskSettings(prev => ({...prev, refer: data.tasks.refer}));
                }

                // Ads
                if (data.ads) {
                    setAdSettings(prev => ({
                        ...prev,
                        enabled: data.ads.enabled !== false,
                        duration: data.ads.duration?.toString() || '5',
                        adUnits: {
                            bannerTop: data.ads.adUnits?.bannerTop || '',
                            bannerBottom: data.ads.adUnits?.bannerBottom || '',
                            interstitial: data.ads.adUnits?.interstitial || '',
                            rewarded: data.ads.adUnits?.rewarded || ''
                        }
                    }));
                }
            }
            setIsLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSaveSettings = (key: string, settings: any, isTask = false) => {
        setSavingStates(prev => ({ ...prev, [key]: true }));
        
        let settingsPath: string;
        if (isTask) {
            settingsPath = `settings/tasks/${key}`;
        } else {
            settingsPath = `settings/${key}`;
        }
        
        const settingsRef = ref(db, settingsPath);
        
        update(settingsRef, settings)
            .then(() => {
                toast({
                    title: 'সফল',
                    description: `সেটিংস সফলভাবে সেভ হয়েছে।`,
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
                setSavingStates(prev => ({ ...prev, [key]: false }));
            });
    };
    
    const handleSaveSpinSettings = () => {
        const rewardsArray = spinSettings.rewards.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
        const limit = parseInt(spinSettings.dailyLimit, 10);
        if (rewardsArray.length === 0 || isNaN(limit) || limit <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক মান লিখুন।' });
            return;
        }
        
        const updates: any = {};
        updates[`settings/spinWheel/rewards`] = rewardsArray;
        updates[`settings/spinWheel/dailyLimit`] = limit;
        
        const { description, rewardText, rating } = taskSettings['spin'] || {};
        updates[`settings/tasks/spin/description`] = description || '';
        updates[`settings/tasks/spin/rewardText`] = rewardText || '';
        updates[`settings/tasks/spin/rating`] = parseFloat(rating || '4.5');
        
        setSavingStates(prev => ({...prev, spin: true}));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'স্পিন হুইল সেটিংস সেভ হয়েছে।' });
        }).catch(err => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({...prev, spin: false}));
        });
    }

    const handleTaskInputChange = (taskId: string, field: keyof TaskSetting, value: string) => {
        setTaskSettings(prev => ({
            ...prev,
            [taskId]: {
                ...prev[taskId],
                [field]: value
            }
        }));
    };

    const handleOfferInputChange = (offerId: string, value: string) => {
        setOfferSettings(prev => ({
            ...prev,
            [offerId]: {
                reward: value
            }
        }));
    };

    const handleSaveTaskSetting = (taskId: string) => {
        const settings = taskSettings[taskId];
        const reward = parseInt(settings?.reward || '0', 10);
        const dailyLimit = parseInt(settings?.dailyLimit || '0', 10);
        const rating = parseFloat(settings?.rating || '4.5');
        
        if (isNaN(reward) || reward < 0 || isNaN(dailyLimit) || dailyLimit <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কার এবং দৈনিক সীমা লিখুন।' });
            return;
        }
        
        const updates: any = {};
        updates[`settings/${taskId}/reward`] = reward;
        updates[`settings/${taskId}/dailyLimit`] = dailyLimit;
        
        updates[`settings/tasks/${taskId}/description`] = settings?.description || '';
        updates[`settings/tasks/${taskId}/rewardText`] = settings?.rewardText || '';
        updates[`settings/tasks/${taskId}/rating`] = rating;
        
        setSavingStates(prev => ({...prev, [taskId]: true}));
        update(ref(db), updates).then(() => {
             toast({ title: 'সফল', description: `"${allTasks.find(t=>t.id===taskId)?.title}" সেটিংস সেভ হয়েছে।` });
        }).catch(err => {
             toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({...prev, [taskId]: false}));
        });
    }
    
    const handleSaveOfferSettings = () => {
        const updates: { [key: string]: any } = {};
        for (const offerId in offerSettings) {
            const reward = parseInt(offerSettings[offerId].reward, 10);
            if (isNaN(reward) || reward < 0) {
                 toast({ variant: 'destructive', title: 'ভুল', description: `"${offerTasks.find(o=>o.id === offerId)?.title}" এর জন্য সঠিক পুরস্কার লিখুন।` });
                return;
            }
            updates[`settings/offers/${offerId}/reward`] = reward;
        }

        const { description, rewardText, rating } = taskSettings['offers'] || {};
        updates[`settings/tasks/offers/description`] = description || '';
        updates[`settings/tasks/offers/rewardText`] = rewardText || '';
        updates[`settings/tasks/offers/rating`] = parseFloat(rating || '4.5');
        
        setSavingStates(prev => ({ ...prev, offers: true }));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'অফার সেটিংস সেভ হয়েছে।' });
        }).catch(err => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({ ...prev, offers: false }));
        });
    }
    
    const handleSaveQuizSettings = useCallback((quizType: keyof typeof allQuizSettings) => {
        const state = allQuizSettings[quizType];
        const reward = parseInt(state.reward, 10);
        const questions = state.questions.filter(q => (q.question || q.imageUrl).trim() !== '' && q.answer.trim() !== '');

        if (isNaN(reward) || reward < 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।' });
            return;
        }
        if (questions.length === 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে কমপক্ষে একটি প্রশ্ন ও উত্তর দিন।' });
            return;
        }

        const updates: any = {};
        updates[`settings/${quizType}/reward`] = reward;
        updates[`settings/${quizType}/questions`] = questions;

        const { description, rewardText, rating } = taskSettings[quizType] || {};
        updates[`settings/tasks/${quizType}/description`] = description || '';
        updates[`settings/tasks/${quizType}/rewardText`] = rewardText || '';
        updates[`settings/tasks/${quizType}/rating`] = parseFloat(rating || '4.5');

        setSavingStates(p => ({...p, [quizType]: true}));
        update(ref(db), updates).then(() => {
            toast({ title: "সফল", description: "কুইজ সেটিংস সেভ হয়েছে।" });
        }).catch(err => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: err.message });
        }).finally(() => {
            setSavingStates(p => ({...p, [quizType]: false}));
        })

    }, [allQuizSettings, taskSettings, toast]);

    const handleQuizSettingsChange = useCallback((quizType: keyof typeof allQuizSettings, newSettings: QuizSettings) => {
        setAllQuizSettings(prev => ({
            ...prev,
            [quizType]: newSettings
        }));
    }, []);
    
    const handleQuizTaskSettingsChange = useCallback((quizType: keyof typeof allQuizSettings, field: keyof TaskSetting, value: string) => {
        setTaskSettings(prev => ({
            ...prev,
            [quizType]: {
                ...prev[quizType],
                [field]: value
            }
        }));
    }, []);

    const handleSendNotification = async () => {
        if (!notification.title || !notification.message) {
            toast({ variant: "destructive", title: "খালি ফিল্ড", description: "শিরোনাম এবং বার্তা উভয়ই লিখুন।" });
            return;
        }
        setSavingStates(prev => ({...prev, notification: true}));
    
        try {
            // Add notification to the general 'notifications' node for in-app display
            const notificationsRef = ref(db, 'notifications');
            const newNotifRef = push(notificationsRef);
            const newNotification = {
                title: notification.title,
                message: notification.message,
                date: new Date().toISOString(),
            };
            await update(newNotifRef, newNotification);
    
            // Push notification logic
            // Note: This requires a server-side component (like a Cloud Function) for security and scalability.
            // This client-side fetch is a placeholder and should be replaced in production.
            const response = await fetch('/api/send-notification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: notification.title, body: notification.message }),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to send push notifications.');
            }
    
            toast({ title: 'সফল', description: 'ইন-অ্যাপ এবং পুশ নোটিফিকেশন সকল ব্যবহারকারীকে পাঠানো হয়েছে।'});
            setNotification({ title: '', message: '' });
    
        } catch (err: any) {
            toast({ variant: "destructive", title: 'ব্যর্থ', description: err.message });
        } finally {
            setSavingStates(prev => ({...prev, notification: false}));
        }
    };
    
    const handleSaveAppInfo = () => {
        const updates: { [key: string]: any } = {};
        
        if (supportEmail && !/^\S+@\S+\.\S+$/.test(supportEmail)) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে একটি সঠিক ইমেল ঠিকানা লিখুন।' });
            return;
        }
        updates['settings/appInfo/supportEmail'] = supportEmail || '';
        
        setSavingStates(prev => ({ ...prev, appInfo: true }));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'অ্যাপ ইনফরমেশন সেভ হয়েছে।'});
        }).catch((err) => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({ ...prev, appInfo: false }));
        })
    };
    
    const handleSaveCoinValue = () => {
        const coinValueNumber = parseInt(coinValue, 10);
        if (isNaN(coinValueNumber) || coinValueNumber <= 0) {
             toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে কয়েনের জন্য একটি সঠিক সংখ্যা লিখুন।' });
            return;
        }
        const updates: { [key: string]: any } = {};
        updates['settings/coinValue'] = coinValueNumber;

        setSavingStates(prev => ({ ...prev, coinValue: true }));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'কয়েনের মূল্য সেভ হয়েছে।'});
        }).catch((err) => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({ ...prev, coinValue: false }));
        })
    }

    const handleSaveReferralSettings = () => {
        const reward = parseInt(referralSettings.reward, 10);
        if (isNaN(reward) || reward <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।' });
            return;
        }
        const updates: any = {};
        updates[`settings/refer/reward`] = reward;

        const { description, rewardText, rating } = taskSettings['refer'] || {};
        updates[`settings/tasks/refer/description`] = description || '';
        updates[`settings/tasks/refer/rewardText`] = rewardText || '';
        updates[`settings/tasks/refer/rating`] = parseFloat(rating || '4.5');
        
        setSavingStates(prev => ({...prev, refer: true}));
        update(ref(db), updates).then(() => {
            toast({ title: "সফল", description: "রেফারেল সেটিংস সেভ হয়েছে।" });
        }).catch(err => {
            toast({ variant: "destructive", title: "ব্যর্থ", description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({...prev, refer: false}));
        });
    }

    const handleSaveAdSettings = () => {
        const duration = parseInt(adSettings.duration, 10);
        if (isNaN(duration) || duration <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক বিজ্ঞাপনের সময়কাল লিখুন।' });
            return;
        }

        const updates: any = {};
        updates['settings/ads/enabled'] = adSettings.enabled;
        updates['settings/ads/duration'] = duration;
        
        setSavingStates(prev => ({ ...prev, ads: true }));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'বিজ্ঞাপন সেটিংস সেভ হয়েছে।' });
        }).catch(err => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({ ...prev, ads: false }));
        });
    }

    const handleAdUnitChange = (unit: keyof typeof adSettings.adUnits, value: string) => {
        setAdSettings(prev => ({
            ...prev,
            adUnits: {
                ...prev.adUnits,
                [unit]: value,
            }
        }));
    };

    const handleSaveAdUnitSettings = () => {
        const updates: any = {};
        updates['settings/ads/adUnits'] = adSettings.adUnits;
        
        setSavingStates(prev => ({ ...prev, adUnits: true }));
        update(ref(db), updates).then(() => {
            toast({ title: 'সফল', description: 'বিজ্ঞাপন ইউনিট আইডি সেভ হয়েছে।' });
        }).catch(err => {
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: err.message });
        }).finally(() => {
            setSavingStates(prev => ({ ...prev, adUnits: false }));
        });
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold">অ্যাপ সেটিংস</h1>
                <p className="text-muted-foreground">এখান থেকে অ্যাপের বিভিন্ন কাজ এবং গেমের সেটিংস পরিবর্তন করুন।</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 {/* Notification Card */}
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Send className="w-6 h-6"/> নোটিফিকেশন পাঠান</CardTitle>
                        <CardDescription>সকল ব্যবহারকারীকে নতুন নোটিশ বা ঘোষণা পাঠান।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="notif-title">শিরোনাম</Label>
                            <Input
                                id="notif-title"
                                placeholder="যেমন: নতুন আপডেট!"
                                value={notification.title}
                                onChange={(e) => setNotification(p => ({...p, title: e.target.value}))}
                                disabled={savingStates['notification']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notif-message">বার্তা</Label>
                            <Textarea
                                id="notif-message"
                                placeholder="আপনার বার্তা এখানে লিখুন..."
                                value={notification.message}
                                onChange={(e) => setNotification(p => ({...p, message: e.target.value}))}
                                disabled={savingStates['notification']}
                            />
                        </div>
                        <Button onClick={handleSendNotification} disabled={savingStates['notification']}>
                            {savingStates['notification'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            নোটিফিকেশন পাঠান
                        </Button>
                    </CardContent>
                </Card>

                {/* App Info Card */}
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Mail className="w-6 h-6"/> অ্যাপ ইনফরমেশন</CardTitle>
                        <CardDescription>অ্যাপের সাধারণ তথ্য, যেমন সাপোর্টের জন্য যোগাযোগের ইমেল সেট করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="support-email">সাপোর্ট ইমেল</Label>
                            <Input
                                id="support-email"
                                placeholder="support@example.com"
                                value={supportEmail}
                                onChange={(e) => setSupportEmail(e.target.value)}
                                disabled={savingStates['appInfo']}
                            />
                        </div>
                        <Button onClick={handleSaveAppInfo} disabled={savingStates['appInfo']}>
                            {savingStates['appInfo'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            অ্যাপ তথ্য সেভ করুন
                        </Button>
                    </CardContent>
                </Card>
                
                {/* Coin Value Card */}
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Coins className="w-6 h-6"/> AB Coin-এর মূল্য নির্ধারণ করুন</CardTitle>
                        <CardDescription>কত AB Coin সমান ১ টাকা হবে, তা এখানে নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="coin-value">AB Coin-এর মূল্য</Label>
                            <Input
                                id="coin-value"
                                type="number"
                                placeholder="100"
                                value={coinValue}
                                onChange={(e) => setCoinValue(e.target.value)}
                                disabled={savingStates['coinValue']}
                            />
                             <p className="text-xs text-muted-foreground">{coinValue || 100} AB Coin = 1 টাকা</p>
                        </div>
                        <Button onClick={handleSaveCoinValue} disabled={savingStates['coinValue']}>
                            {savingStates['coinValue'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            মূল্য সেভ করুন
                        </Button>
                    </CardContent>
                </Card>

                 {/* Referral Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users className="w-6 h-6"/> রেফারেল সেটিংস</CardTitle>
                        <CardDescription>রেফারেল বোনাসের সর্বোচ্চ পরিমাণ নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                         <div className="space-y-2">
                            <Label htmlFor="refer-reward">সর্বোচ্চ বোনাস (AB Coin)</Label>
                            <Input
                                id="refer-reward"
                                type="number"
                                placeholder="500"
                                value={referralSettings.reward}
                                onChange={(e) => setReferralSettings({ reward: e.target.value })}
                                disabled={savingStates['refer']}
                            />
                            <p className="text-xs text-muted-foreground">ব্যবহারকারী ১ থেকে এই সর্বোচ্চ পরিমাণ পর্যন্ত যেকোনো একটি র‍্যান্ডম বোনাস পাবে।</p>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="refer-rewardText">পুরস্কারের টেক্সট</Label>
                            <Input
                                id="refer-rewardText"
                                placeholder="প্রতি রেফারে ৫০০ পর্যন্ত"
                                value={taskSettings['refer']?.rewardText || ''}
                                onChange={(e) => handleTaskInputChange('refer', 'rewardText', e.target.value)}
                                disabled={savingStates['refer']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="refer-description">ছোট বর্ণনা</Label>
                            <Input
                                id="refer-description"
                                placeholder="আপনার বন্ধুদের আমন্ত্রণ জানান"
                                value={taskSettings['refer']?.description || ''}
                                onChange={(e) => handleTaskInputChange('refer', 'description', e.target.value)}
                                disabled={savingStates['refer']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="refer-rating">রেটিং (১-৫)</Label>
                            <Input
                                id="refer-rating"
                                type="number"
                                step="0.1"
                                min="1"
                                max="5"
                                placeholder="4.8"
                                value={taskSettings['refer']?.rating || ''}
                                onChange={(e) => handleTaskInputChange('refer', 'rating', e.target.value)}
                                disabled={savingStates['refer']}
                            />
                        </div>
                        <Button onClick={handleSaveReferralSettings} disabled={savingStates['refer']}>
                            {savingStates['refer'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            রেফারেল সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>
                
                {/* Ad Settings Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Tv className="w-6 h-6"/> বিজ্ঞাপন সেটিংস (প্লেসহোল্ডার)</CardTitle>
                        <CardDescription>পুরস্কার সংগ্রহের আগে প্লেসহোল্ডার বিজ্ঞাপন দেখানো হবে কি না, তা নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="ad-enabled"
                                checked={adSettings.enabled}
                                onCheckedChange={(checked) => setAdSettings(p => ({...p, enabled: checked}))}
                                disabled={savingStates['ads']}
                            />
                            <Label htmlFor="ad-enabled">বিজ্ঞাপন দেখানো সক্রিয় করুন</Label>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ad-duration">বিজ্ঞাপনের সময়কাল (সেকেন্ড)</Label>
                            <Input
                                id="ad-duration"
                                type="number"
                                placeholder="5"
                                value={adSettings.duration}
                                onChange={(e) => setAdSettings(p => ({...p, duration: e.target.value}))}
                                disabled={savingStates['ads'] || !adSettings.enabled}
                            />
                        </div>
                        <Button onClick={handleSaveAdSettings} disabled={savingStates['ads']}>
                            {savingStates['ads'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            বিজ্ঞাপন সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>

                {/* Ad Unit ID Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileCode className="w-6 h-6"/> বিজ্ঞাপন ইউনিট আইডি</CardTitle>
                        <CardDescription>Google AdSense বা অন্য নেটওয়ার্ক থেকে পাওয়া অ্যাড ইউনিট আইডি এখানে বসান।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="ad-unit-banner-top">ব্যানার অ্যাড (উপরে)</Label>
                            <Input
                                id="ad-unit-banner-top"
                                placeholder="ca-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy"
                                value={adSettings.adUnits.bannerTop}
                                onChange={(e) => handleAdUnitChange('bannerTop', e.target.value)}
                                disabled={savingStates['adUnits']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ad-unit-banner-bottom">ব্যানার অ্যাড (নিচে)</Label>
                            <Input
                                id="ad-unit-banner-bottom"
                                placeholder="ca-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy"
                                value={adSettings.adUnits.bannerBottom}
                                onChange={(e) => handleAdUnitChange('bannerBottom', e.target.value)}
                                disabled={savingStates['adUnits']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ad-unit-interstitial">ইন্টারস্টিশিয়াল অ্যাড</Label>
                            <Input
                                id="ad-unit-interstitial"
                                placeholder="ca-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy"
                                value={adSettings.adUnits.interstitial}
                                onChange={(e) => handleAdUnitChange('interstitial', e.target.value)}
                                disabled={savingStates['adUnits']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ad-unit-rewarded">রিওয়ার্ডেড ভিডিও অ্যাড</Label>
                            <Input
                                id="ad-unit-rewarded"
                                placeholder="ca-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy"
                                value={adSettings.adUnits.rewarded}
                                onChange={(e) => handleAdUnitChange('rewarded', e.target.value)}
                                disabled={savingStates['adUnits']}
                            />
                        </div>
                        <Button onClick={handleSaveAdUnitSettings} disabled={savingStates['adUnits']}>
                            {savingStates['adUnits'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            অ্যাড ইউনিট আইডি সেভ করুন
                        </Button>
                    </CardContent>
                </Card>

                {/* Spin Wheel Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><RotateCw className="w-6 h-6"/> স্পিন হুইল সেটিংস</CardTitle>
                        <CardDescription>স্পিন হুইলের পুরস্কার এবং অন্যান্য তথ্য নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="spin-rewards">পুরস্কারের তালিকা (AB Coin)</Label>
                                <Input
                                    id="spin-rewards"
                                    placeholder="10, 20, 5, 50, 0"
                                    value={spinSettings.rewards}
                                    onChange={(e) => setSpinSettings(prev => ({...prev, rewards: e.target.value}))}
                                    disabled={savingStates['spin']}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="spinDailyLimit">দৈনিক স্পিনের সংখ্যা</Label>
                                <Input
                                    id="spinDailyLimit"
                                    type="number"
                                    placeholder="5"
                                    value={spinSettings.dailyLimit}
                                    onChange={(e) => setSpinSettings(prev => ({...prev, dailyLimit: e.target.value}))}
                                    disabled={savingStates['spin']}
                                />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="spin-rewardText">পুরস্কারের টেক্সট</Label>
                            <Input
                                id="spin-rewardText"
                                placeholder="প্রতি স্পিনে ৫০০-২৫০০ AB Coin"
                                value={taskSettings['spin']?.rewardText || ''}
                                onChange={(e) => handleTaskInputChange('spin', 'rewardText', e.target.value)}
                                disabled={savingStates['spin']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="spin-description">ছোট বর্ণনা</Label>
                            <Input
                                id="spin-description"
                                placeholder="আপনার ভাগ্য পরীক্ষা করুন"
                                value={taskSettings['spin']?.description || ''}
                                onChange={(e) => handleTaskInputChange('spin', 'description', e.target.value)}
                                disabled={savingStates['spin']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="spin-rating">রেটিং (১-৫)</Label>
                            <Input
                                id="spin-rating"
                                type="number"
                                step="0.1"
                                min="1"
                                max="5"
                                placeholder="4.7"
                                value={taskSettings['spin']?.rating || ''}
                                onChange={(e) => handleTaskInputChange('spin', 'rating', e.target.value)}
                                disabled={savingStates['spin']}
                            />
                        </div>
                        <Button onClick={handleSaveSpinSettings} disabled={savingStates['spin']}>
                            {savingStates['spin'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            স্পিন সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>
                
                {/* Other Task Cards */}
                {allTasks.filter(t => t.id !== 'spin' && !quizTasks.find(q=>q.id===t.id)).map(task => (
                    <Card key={task.id}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><task.icon className="w-6 h-6"/> {task.title} সেটিংস</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor={`${task.id}-reward`}>পুরস্কার (AB Coin)</Label>
                                    <Input
                                        id={`${task.id}-reward`}
                                        type="number"
                                        placeholder="100"
                                        value={taskSettings[task.id]?.reward || ''}
                                        onChange={(e) => handleTaskInputChange(task.id, 'reward', e.target.value)}
                                        disabled={savingStates[task.id]}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`${task.id}-dailyLimit`}>দৈনিক খেলার সংখ্যা</Label>
                                    <Input
                                        id={`${task.id}-dailyLimit`}
                                        type="number"
                                        placeholder="10"
                                        value={taskSettings[task.id]?.dailyLimit || ''}
                                        onChange={(e) => handleTaskInputChange(task.id, 'dailyLimit', e.target.value)}
                                        disabled={savingStates[task.id]}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`${task.id}-rewardText`}>পুরস্কারের টেক্সট</Label>
                                <Input
                                    id={`${task.id}-rewardText`}
                                    placeholder="প্রতি গেমে ৫০০-২৫০০ AB Coin"
                                    value={taskSettings[task.id]?.rewardText || ''}
                                    onChange={(e) => handleTaskInputChange(task.id, 'rewardText', e.target.value)}
                                    disabled={savingStates[task.id]}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`${task.id}-description`}>ছোট বর্ণনা</Label>
                                <Input
                                    id={`${task.id}-description`}
                                    placeholder="আপনার জ্ঞান পরীক্ষা করুন"
                                    value={taskSettings[task.id]?.description || ''}
                                    onChange={(e) => handleTaskInputChange(task.id, 'description', e.target.value)}
                                    disabled={savingStates[task.id]}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor={`${task.id}-rating`}>রেটিং (১-৫)</Label>
                                <Input
                                    id={`${task.id}-rating`}
                                    type="number"
                                    step="0.1"
                                    min="1"
                                    max="5"
                                    placeholder="4.5"
                                    value={taskSettings[task.id]?.rating || ''}
                                    onChange={(e) => handleTaskInputChange(task.id, 'rating', e.target.value)}
                                    disabled={savingStates[task.id]}
                                />
                            </div>
                           
                            <Button onClick={() => handleSaveTaskSetting(task.id)} disabled={savingStates[task.id]}>
                                {savingStates[task.id] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {task.title} সেটিংস সেভ করুন
                            </Button>
                        </CardContent>
                    </Card>
                ))}

                {Object.keys(allQuizSettings).map((quizKey) => {
                    const taskInfo = quizTasks.find(t => t.id === quizKey);
                    if (!taskInfo) return null;
                    return (
                        <QuizSettingsCard 
                            key={quizKey}
                            quizType={quizKey as keyof typeof allQuizSettings}
                            title={`${taskInfo.title} সেটিংস`}
                            icon={taskInfo.icon}
                            settings={allQuizSettings[quizKey as keyof typeof allQuizSettings]}
                            taskSettings={taskSettings[quizKey] || {}}
                            onSettingsChange={handleQuizSettingsChange}
                            onTaskSettingsChange={handleQuizTaskSettingsChange}
                            onSave={() => handleSaveQuizSettings(quizKey as keyof typeof allQuizSettings)}
                            isSaving={savingStates[quizKey]}
                        />
                    )
                })}
                 
                 {/* Offers Card */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ShoppingCart className="w-6 h-6"/> অফার এবং সার্ভে সেটিংস</CardTitle>
                        <CardDescription>প্রতিটি অফারের জন্য পুরস্কারের পরিমাণ নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {offerTasks.map(offer => (
                                <div key={offer.id} className="space-y-2">
                                    <Label htmlFor={`offer-${offer.id}-reward`}>{offer.title} (AB Coin)</Label>
                                    <Input
                                        id={`offer-${offer.id}-reward`}
                                        type="number"
                                        placeholder="2500"
                                        value={offerSettings[offer.id]?.reward || ''}
                                        onChange={(e) => handleOfferInputChange(offer.id, e.target.value)}
                                        disabled={savingStates['offers']}
                                    />
                                </div>
                            ))}
                        </div>
                        <Separator />
                        <div className="space-y-2">
                            <Label htmlFor="offers-rewardText">পুরস্কারের টেক্সট</Label>
                            <Input
                                id="offers-rewardText"
                                placeholder="অফার সম্পন্ন করে আয়"
                                value={taskSettings['offers']?.rewardText || ''}
                                onChange={(e) => handleTaskInputChange('offers', 'rewardText', e.target.value)}
                                disabled={savingStates['offers']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="offers-description">ছোট বর্ণনা</Label>
                            <Input
                                id="offers-description"
                                placeholder="বিশেষ অফার ও সার্ভে"
                                value={taskSettings['offers']?.description || ''}
                                onChange={(e) => handleTaskInputChange('offers', 'description', e.target.value)}
                                disabled={savingStates['offers']}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="offers-rating">রেটিং (১-৫)</Label>
                            <Input
                                id="offers-rating"
                                type="number"
                                step="0.1"
                                min="1"
                                max="5"
                                placeholder="4.2"
                                value={taskSettings['offers']?.rating || ''}
                                onChange={(e) => handleTaskInputChange('offers', 'rating', e.target.value)}
                                disabled={savingStates['offers']}
                            />
                        </div>
                         <Button onClick={handleSaveOfferSettings} disabled={savingStates['offers']}>
                            {savingStates['offers'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            অফার সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
