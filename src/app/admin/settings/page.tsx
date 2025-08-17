
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, update, get, push } from 'firebase/database';
import { Loader2, RotateCw, Puzzle, Gift, BrainCircuit, CircleDollarSign, ShoppingCart, X, PlusCircle, BookOpen, Lightbulb, Keyboard, Type, Send, Mail } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';

interface TaskSetting {
    reward: string;
    dailyLimit: string;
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
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", icon: Gift },
    { id: 'memory-match', title: "মেমরি ম্যাচ", icon: BrainCircuit },
    { id: 'captcha', title: "ক্যাপচা পূরণ", icon: Keyboard },
];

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
    onSettingsChange,
    onSave,
    isSaving
}: {
    quizType: keyof AllQuizSettings,
    title: string,
    icon: React.ElementType,
    settings: QuizSettings,
    onSettingsChange: (quizType: keyof AllQuizSettings, settings: QuizSettings) => void,
    onSave: () => void,
    isSaving: boolean
}) {
    
    const handleQuestionChange = useCallback((index: number, field: 'question' | 'answer', value: string) => {
        const newQuestions = [...settings.questions];
        newQuestions[index] = { ...newQuestions[index], [field]: value };
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings.questions, onSettingsChange, quizType]);

    const addQuestion = useCallback(() => {
        const newQuestions = [...settings.questions, { question: '', answer: '' }];
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings, onSettingsChange, quizType]);

    const removeQuestion = useCallback((index: number) => {
        let newQuestions = settings.questions.filter((_, i) => i !== index);
        if (newQuestions.length === 0) {
            newQuestions = [{ question: '', answer: '' }];
        }
        onSettingsChange(quizType, { ...settings, questions: newQuestions });
    }, [settings.questions, onSettingsChange, quizType]);

    const handleRewardChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        onSettingsChange(quizType, { ...settings, reward: e.target.value });
    }, [settings, onSettingsChange, quizType]);

    return (
        <Card className="lg:row-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Icon className="w-6 h-6"/> {title}</CardTitle>
                <CardDescription>{title} এর পুরস্কার এবং প্রশ্নাবলী নির্ধারণ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label htmlFor={`${quizType}-reward`}>প্রতি সঠিক উত্তরের জন্য পুরস্কার</Label>
                    <Input
                        id={`${quizType}-reward`}
                        type="number"
                        placeholder="5"
                        value={settings.reward}
                        onChange={handleRewardChange}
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
                                <Input
                                    placeholder={`প্রশ্ন #${index + 1}`}
                                    value={q.question}
                                    onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                                    disabled={isSaving}
                                    className="flex-1"
                                />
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

const WordLearningSettingsCard = React.memo(function WordLearningSettingsCard({
    settings,
    onSettingsChange,
    onSave,
    isSaving
}: {
    settings: WordLearningSettings,
    onSettingsChange: (settings: WordLearningSettings) => void,
    onSave: () => void,
    isSaving: boolean
}) {
    
    const handleQuestionChange = useCallback((index: number, field: 'imageUrl' | 'answer', value: string) => {
        const newQuestions = [...settings.questions];
        newQuestions[index] = { ...newQuestions[index], [field]: value };
        onSettingsChange({ ...settings, questions: newQuestions });
    }, [settings, onSettingsChange]);

    const addQuestion = useCallback(() => {
        const newQuestions = [...settings.questions, { imageUrl: '', answer: '' }];
        onSettingsChange({ ...settings, questions: newQuestions });
    }, [settings, onSettingsChange]);

    const removeQuestion = useCallback((index: number) => {
        let newQuestions = settings.questions.filter((_, i) => i !== index);
        if (newQuestions.length === 0) {
            newQuestions = [{ imageUrl: '', answer: '' }];
        }
        onSettingsChange({ ...settings, questions: newQuestions });
    }, [settings, onSettingsChange]);

    const handleRewardChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        onSettingsChange({ ...settings, reward: e.target.value });
    }, [settings, onSettingsChange]);

    return (
        <Card className="lg:row-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Type className="w-6 h-6"/> শব্দ শিখি সেটিংস</CardTitle>
                <CardDescription>শব্দ শিখি গেমের পুরস্কার এবং প্রশ্নাবলী নির্ধারণ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label htmlFor="word-learning-reward">প্রতি সঠিক শব্দের জন্য পুরস্কার</Label>
                    <Input
                        id="word-learning-reward"
                        type="number"
                        placeholder="5"
                        value={settings.reward}
                        onChange={handleRewardChange}
                        disabled={isSaving}
                    />
                </div>
                <Separator />
                <div className="space-y-2">
                    <Label>প্রশ্ন (ছবির URL এবং উত্তর)</Label>
                     <ScrollArea className="h-72 pr-4 -mr-4">
                        <div className="space-y-2">
                        {settings.questions.map((q, index) => (
                            <div key={index} className="flex flex-col md:flex-row items-center gap-2 p-2 border rounded-lg">
                                <Input
                                    placeholder={`ছবির URL #${index + 1}`}
                                    value={q.imageUrl}
                                    onChange={(e) => handleQuestionChange(index, 'imageUrl', e.target.value)}
                                    disabled={isSaving}
                                    className="flex-1"
                                />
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
                    শব্দ শিখি সেটিংস সেভ করুন
                </Button>
            </CardContent>
        </Card>
    )
});


export default function AdminSettingsPage() {
    const [spinSettings, setSpinSettings] = useState<SpinWheelSettings>({ rewards: '', dailyLimit: '' });
    const [videoSettings, setVideoSettings] = useState<VideoSettings>({ reward: '', duration: '', urls: ['']});
    const [taskSettings, setTaskSettings] = useState<{ [key: string]: TaskSetting }>({
        'scratch': { reward: '', dailyLimit: '' },
        'memory-match': { reward: '', dailyLimit: '' },
        'captcha': { reward: '', dailyLimit: '' }
    });
    const [offerSettings, setOfferSettings] = useState<OfferSettings>({});
    const [wordLearningSettings, setWordLearningSettings] = useState<WordLearningSettings>(emptyWordLearningState);
    
    const [allQuizSettings, setAllQuizSettings] = useState<AllQuizSettings>({
        math: emptyQuizState,
        'islamic-knowledge': emptyQuizState,
        'general-knowledge': emptyQuizState,
    });
    
    const [notification, setNotification] = useState({ title: '', message: '' });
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
                
                // Spin Wheel
                if (data.spinWheel) {
                    setSpinSettings({
                        rewards: data.spinWheel.rewards?.join(', ') || '',
                        dailyLimit: data.spinWheel.dailyLimit?.toString() || ''
                    });
                }
                // Video
                if (data.video) {
                    setVideoSettings({
                        reward: data.video.reward?.toString() || '',
                        duration: data.video.duration?.toString() || '',
                        urls: Array.isArray(data.video.urls) && data.video.urls.length > 0 ? data.video.urls : ['']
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
                });
                
                if (data['word-learning'] && data['word-learning'].questions) {
                    setWordLearningSettings({
                        reward: data['word-learning'].reward?.toString() || '',
                        questions: data['word-learning'].questions
                    });
                } else {
                    setWordLearningSettings(emptyWordLearningState);
                }

                // Other tasks
                const newTaskSettings: { [key: string]: TaskSetting } = {};
                allTasks.forEach(task => {
                    newTaskSettings[task.id] = {
                        reward: data[task.id]?.reward?.toString() || '',
                        dailyLimit: data[task.id]?.dailyLimit?.toString() || '',
                    }
                });
                setTaskSettings(newTaskSettings);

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

                // App Info
                if (data.appInfo) {
                    setSupportEmail(data.appInfo.supportEmail || '');
                }
            }
            setIsLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSaveSettings = (key: string, settings: any) => {
        setSavingStates(prev => ({ ...prev, [key]: true }));
        const settingsRef = ref(db, `settings/${key}`);
        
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
        handleSaveSettings('spinWheel', { rewards: rewardsArray, dailyLimit: limit });
    }
    
    const handleVideoUrlChange = (index: number, value: string) => {
        const newUrls = [...videoSettings.urls];
        newUrls[index] = value;
        setVideoSettings(p => ({ ...p, urls: newUrls }));
    };

    const addVideoUrl = () => {
        setVideoSettings(p => ({ ...p, urls: [...p.urls, ''] }));
    };

    const removeVideoUrl = (index: number) => {
        const newUrls = videoSettings.urls.filter((_, i) => i !== index);
        setVideoSettings(p => ({ ...p, urls: newUrls.length > 0 ? newUrls : [''] }));
    };
    
    const handleSaveVideoSettings = () => {
        const reward = parseInt(videoSettings.reward, 10);
        const duration = parseInt(videoSettings.duration, 10);
        const urls = videoSettings.urls.map(url => url.trim()).filter(url => url.length > 0);

        if (isNaN(reward) || reward < 0 || isNaN(duration) || duration <= 0) {
             toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কার এবং সময়কাল লিখুন।' });
            return;
        }
        if (urls.length === 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে কমপক্ষে একটি ভিডিও ইউআরএল দিন।' });
            return;
        }
        
        handleSaveSettings('video', { reward, duration, urls });
    };

    const handleTaskInputChange = (taskId: string, field: 'reward' | 'dailyLimit', value: string) => {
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
        const reward = parseInt(settings.reward, 10);
        const dailyLimit = parseInt(settings.dailyLimit, 10);
        
        if (isNaN(reward) || reward < 0 || isNaN(dailyLimit) || dailyLimit <= 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক মান লিখুন।' });
            return;
        }
        
        const updates: any = { reward, dailyLimit };
        handleSaveSettings(taskId, updates);
    }
    
    const handleSaveOfferSettings = () => {
        const updates: { [key: string]: any } = {};
        for (const offerId in offerSettings) {
            const reward = parseInt(offerSettings[offerId].reward, 10);
            if (isNaN(reward) || reward < 0) {
                 toast({ variant: 'destructive', title: 'ভুল', description: `"${offerTasks.find(o=>o.id === offerId)?.title}" এর জন্য সঠিক পুরস্কার লিখুন।` });
                return;
            }
            updates[`${offerId}/reward`] = reward;
        }
        handleSaveSettings('offers', updates);
    }
    
    const handleSaveQuizSettings = useCallback((quizType: keyof AllQuizSettings) => {
        const state = allQuizSettings[quizType];
        const reward = parseInt(state.reward, 10);
        const questions = state.questions.filter(q => q.question.trim() !== '' && q.answer.trim() !== '');

        if (isNaN(reward) || reward < 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।' });
            return;
        }
        if (questions.length === 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে কমপক্ষে একটি প্রশ্ন ও উত্তর দিন।' });
            return;
        }

        handleSaveSettings(quizType, { reward, questions });
    }, [allQuizSettings]);

    const handleQuizSettingsChange = useCallback((quizType: keyof AllQuizSettings, newSettings: QuizSettings) => {
        setAllQuizSettings(prev => ({
            ...prev,
            [quizType]: newSettings
        }));
    }, []);

    const handleWordLearningSettingsChange = useCallback((newSettings: WordLearningSettings) => {
        setWordLearningSettings(newSettings);
    }, []);

    const handleSaveWordLearningSettings = useCallback(() => {
        const state = wordLearningSettings;
        const reward = parseInt(state.reward, 10);
        const questions = state.questions.filter(q => q.imageUrl.trim() !== '' && q.answer.trim() !== '');
        
        if (isNaN(reward) || reward < 0) {
             toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে সঠিক পুরস্কারের পরিমাণ লিখুন।' });
            return;
        }
         if (questions.length === 0) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে কমপক্ষে একটি প্রশ্ন (ছবি ও উত্তর) দিন।' });
            return;
        }
        
        handleSaveSettings('word-learning', { reward, questions });
    }, [wordLearningSettings]);

    const handleSendNotification = () => {
        if (!notification.title || !notification.message) {
            toast({ variant: "destructive", title: "খালি ফিল্ড", description: "শিরোনাম এবং বার্তা উভয়ই লিখুন।" });
            return;
        }
        setSavingStates(prev => ({...prev, notification: true}));
        const notificationsRef = ref(db, 'notifications');
        const newNotifRef = push(notificationsRef);

        const newNotification = {
            title: notification.title,
            message: notification.message,
            date: new Date().toISOString(),
        }

        update(newNotifRef, newNotification)
            .then(() => {
                toast({ title: 'সফল', description: 'নোটিফিকেশন সকল ব্যবহারকারীকে পাঠানো হয়েছে।'});
                setNotification({ title: '', message: '' });
            })
            .catch((err) => {
                toast({ variant: "destructive", title: 'ব্যর্থ', description: err.message });
            })
            .finally(() => {
                setSavingStates(prev => ({...prev, notification: false}));
            })

    };
    
    const handleSaveAppInfo = () => {
        if (!supportEmail || !/^\S+@\S+\.\S+$/.test(supportEmail)) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'অনুগ্রহ করে একটি সঠিক ইমেল ঠিকানা লিখুন।' });
            return;
        }
        handleSaveSettings('appInfo', { supportEmail });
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
                            তথ্য সেভ করুন
                        </Button>
                    </CardContent>
                </Card>


                {/* Spin Wheel Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><RotateCw className="w-6 h-6"/> স্পিন হুইল সেটিংস</CardTitle>
                        <CardDescription>স্পিন হুইলের পুরস্কার এবং দৈনিক স্পিনের সংখ্যা নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="rewards">পুরস্কারের তালিকা (কমা দিয়ে আলাদা করুন)</Label>
                            <Input
                                id="rewards"
                                placeholder="10, 20, 5, 50, 0"
                                value={spinSettings.rewards}
                                onChange={(e) => setSpinSettings(prev => ({...prev, rewards: e.target.value}))}
                                disabled={savingStates['spinWheel']}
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
                                disabled={savingStates['spinWheel']}
                            />
                        </div>
                        <Button onClick={handleSaveSpinSettings} disabled={savingStates['spinWheel']}>
                            {savingStates['spinWheel'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            স্পিন সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>
                
                 {/* Video Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><CircleDollarSign className="w-6 h-6"/> ভিডিও দেখুন সেটিংস</CardTitle>
                        <CardDescription>ভিডিও দেখার পুরস্কার, সময়কাল এবং ইউআরএল নির্ধারণ করুন।</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="video-reward">পুরস্কারের পরিমাণ</Label>
                                <Input
                                    id="video-reward"
                                    type="number"
                                    placeholder="8"
                                    value={videoSettings.reward}
                                    onChange={(e) => setVideoSettings(p => ({...p, reward: e.target.value}))}
                                    disabled={savingStates['video']}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="video-duration">ভিডিওর সময়কাল (সেকেন্ড)</Label>
                                <Input
                                    id="video-duration"
                                    type="number"
                                    placeholder="30"
                                    value={videoSettings.duration}
                                    onChange={(e) => setVideoSettings(p => ({...p, duration: e.target.value}))}
                                    disabled={savingStates['video']}
                                />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label>ভিডিও ইউআরএল তালিকা</Label>
                            {videoSettings.urls.map((url, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <Input
                                        placeholder="https://www.youtube.com/embed/videoid"
                                        value={url}
                                        onChange={(e) => handleVideoUrlChange(index, e.target.value)}
                                        disabled={savingStates['video']}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeVideoUrl(index)}
                                        disabled={savingStates['video'] || videoSettings.urls.length === 1}
                                        className="text-red-500 hover:text-red-600"
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>
                            ))}
                             <Button variant="outline" size="sm" onClick={addVideoUrl} disabled={savingStates['video']} className="mt-2">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                আরও ইউআরএল যোগ করুন
                            </Button>
                        </div>
                        <Button onClick={handleSaveVideoSettings} disabled={savingStates['video']}>
                            {savingStates['video'] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            ভিডিও সেটিংস সেভ করুন
                        </Button>
                    </CardContent>
                </Card>

                {/* Other Task Cards */}
                {allTasks.map(task => (
                    <Card key={task.id}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><task.icon className="w-6 h-6"/> {task.title} সেটিংস</CardTitle>
                            <CardDescription>{task.title} এর পুরস্কার এবং দৈনিক খেলার সীমা নির্ধারণ করুন।</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor={`${task.id}-reward`}>সর্বোচ্চ পুরস্কারের পরিমাণ</Label>
                                <Input
                                    id={`${task.id}-reward`}
                                    type="number"
                                    placeholder="10"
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
                           
                            <Button onClick={() => handleSaveTaskSetting(task.id)} disabled={savingStates[task.id]}>
                                {savingStates[task.id] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {task.title} সেটিংস সেভ করুন
                            </Button>
                        </CardContent>
                    </Card>
                ))}

                <QuizSettingsCard 
                    quizType="math"
                    title="ম্যাথ কুইজ সেটিংস"
                    icon={Puzzle}
                    settings={allQuizSettings.math}
                    onSettingsChange={handleQuizSettingsChange}
                    onSave={() => handleSaveQuizSettings('math')}
                    isSaving={savingStates['math']}
                 />
                 <QuizSettingsCard 
                    quizType="islamic-knowledge"
                    title="ইসলামিক জ্ঞান সেটিংস"
                    icon={BookOpen}
                    settings={allQuizSettings['islamic-knowledge']}
                    onSettingsChange={handleQuizSettingsChange}
                    onSave={() => handleSaveQuizSettings('islamic-knowledge')}
                    isSaving={savingStates['islamic-knowledge']}
                 />
                 <QuizSettingsCard 
                    quizType="general-knowledge"
                    title="সাধারণ জ্ঞান সেটিংস"
                    icon={Lightbulb}
                    settings={allQuizSettings['general-knowledge']}
                    onSettingsChange={handleQuizSettingsChange}
                    onSave={() => handleSaveQuizSettings('general-knowledge')}
                    isSaving={savingStates['general-knowledge']}
                 />
                
                 <WordLearningSettingsCard
                    settings={wordLearningSettings}
                    onSettingsChange={handleWordLearningSettingsChange}
                    onSave={handleSaveWordLearningSettings}
                    isSaving={savingStates['word-learning']}
                 />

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
                                    <Label htmlFor={`offer-${offer.id}-reward`}>{offer.title}</Label>
                                    <Input
                                        id={`offer-${offer.id}-reward`}
                                        type="number"
                                        placeholder="25"
                                        value={offerSettings[offer.id]?.reward || ''}
                                        onChange={(e) => handleOfferInputChange(offer.id, e.target.value)}
                                        disabled={savingStates['offers']}
                                    />
                                </div>
                            ))}
                        </div>
                        <Separator />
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
