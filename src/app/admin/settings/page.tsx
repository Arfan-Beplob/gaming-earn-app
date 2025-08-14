
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { ref, onValue, update } from 'firebase/database';
import { Loader2, RotateCw, Puzzle, Gift, BrainCircuit, CircleDollarSign, ShoppingCart, X, PlusCircle, BookOpen, Lightbulb } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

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

interface QuizQuestion {
    question: string;
    answer: string;
}
interface QuizSettings {
    reward: string;
    questions: QuizQuestion[];
}

const allTasks = [
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", icon: Gift },
    { id: 'memory-match', title: "মেমরি ম্যাচ", icon: BrainCircuit },
];

const offerTasks = [
     { id: 'offer1', title: 'অ্যাপ ডাউনলোড' },
     { id: 'offer2', title: 'ছোট সার্ভে' },
     { id: 'offer3', title: 'গেম খেলুন' },
]

export default function AdminSettingsPage() {
    const [spinSettings, setSpinSettings] = useState<SpinWheelSettings>({ rewards: '', dailyLimit: '' });
    const [videoSettings, setVideoSettings] = useState<VideoSettings>({ reward: '', duration: '', urls: ['']});
    const [taskSettings, setTaskSettings] = useState<{ [key: string]: TaskSetting }>({});
    const [offerSettings, setOfferSettings] = useState<OfferSettings>({});
    const [mathSettings, setMathSettings] = useState<QuizSettings>({ reward: '', questions: [{ question: '', answer: '' }] });
    const [islamicSettings, setIslamicSettings] = useState<QuizSettings>({ reward: '', questions: [{ question: '', answer: '' }] });
    const [generalSettings, setGeneralSettings] = useState<QuizSettings>({ reward: '', questions: [{ question: '', answer: '' }] });
    
    const [isLoading, setIsLoading] = useState(true);
    const [savingStates, setSavingStates] = useState<{ [key: string]: boolean }>({});
    const { toast } = useToast();

    useEffect(() => {
        const settingsRef = ref(db, 'settings');
        const unsubscribe = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                if (data.spinWheel) {
                    setSpinSettings({
                        rewards: data.spinWheel.rewards?.join(', ') || '',
                        dailyLimit: data.spinWheel.dailyLimit?.toString() || ''
                    });
                }
                if (data.video) {
                    setVideoSettings({
                        reward: data.video.reward?.toString() || '',
                        duration: data.video.duration?.toString() || '',
                        urls: Array.isArray(data.video.urls) && data.video.urls.length > 0 ? data.video.urls : ['']
                    });
                }
                 if (data.math) {
                    setMathSettings({
                        reward: data.math.reward?.toString() || '',
                        questions: Array.isArray(data.math.questions) && data.math.questions.length > 0 ? data.math.questions : [{ question: '', answer: '' }]
                    });
                }
                if (data['islamic-knowledge']) {
                    setIslamicSettings({
                        reward: data['islamic-knowledge'].reward?.toString() || '',
                        questions: Array.isArray(data['islamic-knowledge'].questions) && data['islamic-knowledge'].questions.length > 0 ? data['islamic-knowledge'].questions : [{ question: '', answer: '' }]
                    });
                }
                 if (data['general-knowledge']) {
                    setGeneralSettings({
                        reward: data['general-knowledge'].reward?.toString() || '',
                        questions: Array.isArray(data['general-knowledge'].questions) && data['general-knowledge'].questions.length > 0 ? data['general-knowledge'].questions : [{ question: '', answer: '' }]
                    });
                }
                const newTaskSettings: { [key: string]: TaskSetting } = {};
                allTasks.forEach(task => {
                    newTaskSettings[task.id] = {
                        reward: data[task.id]?.reward?.toString() || '',
                        dailyLimit: data[task.id]?.dailyLimit?.toString() || '',
                    }
                });
                setTaskSettings(newTaskSettings);
                if (data.offers) {
                    const newOfferSettings: OfferSettings = {};
                    offerTasks.forEach(offer => {
                        newOfferSettings[offer.id] = {
                            reward: data.offers[offer.id]?.reward?.toString() || '',
                        }
                    });
                    setOfferSettings(newOfferSettings);
                }
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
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
    
    const handleQuizQuestionChange = (
        quizType: 'math' | 'islamic' | 'general', 
        index: number, 
        field: 'question' | 'answer', 
        value: string
    ) => {
        const setter = {
            math: setMathSettings,
            islamic: setIslamicSettings,
            general: setGeneralSettings
        }[quizType];

        setter(p => {
            const newQuestions = [...p.questions];
            newQuestions[index][field] = value;
            return { ...p, questions: newQuestions };
        });
    };

    const addQuizQuestion = (quizType: 'math' | 'islamic' | 'general') => {
        const setter = {
            math: setMathSettings,
            islamic: setIslamicSettings,
            general: setGeneralSettings
        }[quizType];
        setter(p => ({ ...p, questions: [...p.questions, { question: '', answer: '' }] }));
    };

    const removeQuizQuestion = (quizType: 'math' | 'islamic' | 'general', index: number) => {
        const setter = {
            math: setMathSettings,
            islamic: setIslamicSettings,
            general: setGeneralSettings
        }[quizType];
        setter(p => {
            const newQuestions = p.questions.filter((_, i) => i !== index);
            return { ...p, questions: newQuestions.length > 0 ? newQuestions : [{ question: '', answer: '' }] };
        });
    };

    const handleSaveQuizSettings = (quizType: 'math' | 'islamic' | 'general') => {
        const state = {
            math: mathSettings,
            islamic: islamicSettings,
            general: generalSettings
        }[quizType];

        const dbKey = {
            math: 'math',
            islamic: 'islamic-knowledge',
            general: 'general-knowledge'
        }[quizType];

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

        handleSaveSettings(dbKey, { reward, questions });
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    const QuizSettingsCard = ({
        quizType,
        title,
        icon: Icon,
        settings,
        dbKey
    }: {
        quizType: 'math' | 'islamic' | 'general',
        title: string,
        icon: React.ElementType,
        settings: QuizSettings,
        dbKey: string
    }) => (
         <Card className="lg:row-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Icon className="w-6 h-6"/> {title}</CardTitle>
                <CardDescription>{title} এর পুরস্কার এবং প্রশ্নাবলী নির্ধারণ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label htmlFor={`${dbKey}-reward`}>প্রতি সঠিক উত্তরের জন্য পুরস্কার</Label>
                    <Input
                        id={`${dbKey}-reward`}
                        type="number"
                        placeholder="5"
                        value={settings.reward}
                        onChange={(e) => {
                             const setter = { math: setMathSettings, islamic: setIslamicSettings, general: setGeneralSettings }[quizType];
                             setter(p => ({...p, reward: e.target.value}));
                        }}
                        disabled={savingStates[dbKey]}
                    />
                </div>
                <Separator />
                 <div className="space-y-4">
                    <Label>প্রশ্ন এবং উত্তর</Label>
                    {settings.questions.map((q, index) => (
                        <div key={index} className="flex flex-col md:flex-row items-center gap-2 p-2 border rounded-lg">
                            <Input
                                placeholder={`প্রশ্ন #${index + 1}`}
                                value={q.question}
                                onChange={(e) => handleQuizQuestionChange(quizType, index, 'question', e.target.value)}
                                disabled={savingStates[dbKey]}
                                className="flex-1"
                            />
                            <Input
                                placeholder="সঠিক উত্তর"
                                value={q.answer}
                                onChange={(e) => handleQuizQuestionChange(quizType, index, 'answer', e.target.value)}
                                disabled={savingStates[dbKey]}
                                className="w-full md:w-32"
                            />
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeQuizQuestion(quizType, index)}
                                disabled={savingStates[dbKey] || settings.questions.length === 1}
                                className="text-red-500 hover:text-red-600"
                            >
                                <X className="w-5 h-5" />
                            </Button>
                        </div>
                    ))}
                     <Button variant="outline" size="sm" onClick={() => addQuizQuestion(quizType)} disabled={savingStates[dbKey]} className="mt-2">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        প্রশ্ন যোগ করুন
                    </Button>
                </div>
                <Button onClick={() => handleSaveQuizSettings(quizType)} disabled={savingStates[dbKey]} className="w-full">
                    {savingStates[dbKey] ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {title} সেভ করুন
                </Button>
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold">অ্যাপ সেটিংস</h1>
                <p className="text-muted-foreground">এখান থেকে অ্যাপের বিভিন্ন কাজ এবং গেমের সেটিংস পরিবর্তন করুন।</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                                    onChange={(e) => setTaskSettings(p => ({...p, [task.id]: {...p[task.id], reward: e.target.value}}))}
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
                                    onChange={(e) => setTaskSettings(p => ({...p, [task.id]: {...p[task.id], dailyLimit: e.target.value}}))}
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
                    settings={mathSettings}
                    dbKey="math"
                 />
                 <QuizSettingsCard 
                    quizType="islamic"
                    title="ইসলামিক জ্ঞান সেটিংস"
                    icon={BookOpen}
                    settings={islamicSettings}
                    dbKey="islamic-knowledge"
                 />
                 <QuizSettingsCard 
                    quizType="general"
                    title="সাধারণ জ্ঞান সেটিংস"
                    icon={Lightbulb}
                    settings={generalSettings}
                    dbKey="general-knowledge"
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
                                        onChange={(e) => setOfferSettings(p => ({ ...p, [offer.id]: { reward: e.target.value } }))}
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
