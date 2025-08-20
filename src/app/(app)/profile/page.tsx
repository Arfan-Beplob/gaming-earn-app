
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, History, LogOut, ShieldCheck, User, Copy, Upload, Wallet, Users, Gift, Pencil, X, Check, Coins, Bell, BellOff } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { ref, update } from "firebase/database";
import { db, messaging } from '@/lib/firebase';
import { Input } from '@/components/ui/input';
import { useAppContext } from "@/contexts/AppContext";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { getToken } from "firebase/messaging";

const menuItems = [
    { label: "ওয়ালেট", icon: Wallet, href: "/wallet" },
    { label: "লেনদেনের ইতিহাস", icon: History, href: "/history" },
    { label: "রেফার করুন", icon: Users, href: "/refer" },
    { label: "প্রাইভেসি পলিসি", icon: ShieldCheck, href: "/privacy" },
];

const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

export default function ProfilePage() {
    const { userData, loading, userId, settings } = useAppContext();
    const [isUploading, setIsUploading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editableName, setEditableName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [notificationPermission, setNotificationPermission] = useState(Notification.permission);
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (userData) {
            setEditableName(userData.name || '');
        }
    }, [userData]);
    
    const handleLogout = (silent = false) => {
        localStorage.removeItem('user');
        if (!silent) {
            toast({
              title: 'লগ আউট সফল',
              description: 'আপনি সফলভাবে লগ আউট করেছেন।',
            });
        }
        router.push('/login');
    };

    const handleAvatarClick = () => {
        if(isUploading || isSaving) return;
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !userId) return;

        setIsUploading(true);
        try {
            const dataUrl = await readFileAsDataURL(file);
            const userRefDb = ref(db, 'users/' + userId);
            await update(userRefDb, { photoURL: dataUrl });
            toast({
                title: 'সফল',
                description: 'আপনার প্রোফাইল ছবি আপডেট করা হয়েছে।',
            });
        } catch (error) {
            console.error("Image upload failed:", error);
            toast({
                variant: 'destructive',
                title: 'ব্যর্থ',
                description: 'ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।',
            });
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleSave = async () => {
        if (!userId || !userData) return;
        if(editableName.trim().length < 3) {
            toast({ variant: 'destructive', title: 'ভুল', description: 'নাম কমপক্ষে ৩ অক্ষরের হতে হবে।' });
            return;
        }

        setIsSaving(true);
        const userRef = ref(db, 'users/' + userId);
        try {
            await update(userRef, { name: editableName });
            toast({
                title: 'সফল',
                description: 'আপনার প্রোফাইল আপডেট করা হয়েছে।',
            });
            setIsEditing(false);
        } catch (error) {
            console.error("Profile update failed:", error);
            toast({ variant: 'destructive', title: 'ব্যর্থ', description: 'প্রোফাইল আপডেট করা যায়নি। আবার চেষ্টা করুন।' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        if (userData) {
            setEditableName(userData.name);
        }
    };

    const copyReferralCode = () => {
        if (userData?.referralCode && navigator.clipboard) {
            navigator.clipboard.writeText(userData.referralCode)
                .then(() => {
                    toast({
                        title: 'সফল',
                        description: 'আপনার রেফারেল কোড কপি করা হয়েছে!',
                    });
                })
                .catch(err => {
                    console.error('Could not copy text: ', err);
                    toast({
                        variant: 'destructive',
                        title: 'ব্যর্থ',
                        description: 'কোড কপি করা যায়নি।',
                    });
                });
        }
    };

    const handleNotificationToggle = async (enabled: boolean) => {
        if (!messaging || !userId) return;

        if (enabled) {
            try {
                const permission = await Notification.requestPermission();
                setNotificationPermission(permission);
                if (permission === 'granted') {
                    const currentToken = await getToken(messaging, { vapidKey: 'BD2j1ApgxGfC31STeimk0Yj_g9y_s_dFzVqX2aZKlO_jY6S8f3H9z6N8vXW2gTjY1cZ3rR2iB4v6Q1kC7W4jY0U' });
                    if (currentToken) {
                        const userRef = ref(db, `users/${userId}`);
                        await update(userRef, { fcmToken: currentToken, notificationsEnabled: true });
                        toast({ title: "সফল", description: "নোটিফিকেশন চালু করা হয়েছে।" });
                    }
                } else {
                     toast({ variant: "destructive", title: "অনুমতি প্রয়োজন", description: "নোটিফিকেশন পেতে অনুগ্রহ করে ব্রাউজার সেটিংসে অনুমতি দিন।" });
                }
            } catch (error) {
                console.error('An error occurred while getting token:', error);
                toast({ variant: "destructive", title: "ব্যর্থ", description: "নোটিফিকেশন চালু করা যায়নি।" });
            }
        } else {
            // Logic to disable notifications (e.g., remove FCM token from DB)
            const userRef = ref(db, `users/${userId}`);
            await update(userRef, { fcmToken: null, notificationsEnabled: false });
            toast({ title: "সফল", description: "নোটিফিকেশন বন্ধ করা হয়েছে।" });
        }
    };

    const coinValue = useMemo(() => settings?.coinValue || 100, [settings]);

    const balanceInTaka = useMemo(() => {
        if(!userData?.balance) return 0;
        return userData.balance / coinValue;
      }, [userData?.balance, coinValue])

    if (loading || !userData) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-slate-50">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const notificationsEnabled = userData?.notificationsEnabled ?? false;

    return (
        <div className="space-y-6 pb-24">
             <h1 className="text-2xl font-bold text-slate-800">প্রোফাইল</h1>

            <Card className="shadow-lg overflow-hidden">
                 <CardHeader className="items-center text-center !pb-4 bg-slate-50 relative">
                     <div className="relative group">
                        <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
                            <AvatarImage src={userData.photoURL || "/default-avatar.png"} alt={userData.name} data-ai-hint="user avatar" />
                            <AvatarFallback className="text-4xl">{userData.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <button
                            onClick={handleAvatarClick}
                            disabled={isUploading || isSaving}
                            className="absolute bottom-1 right-1 bg-primary text-primary-foreground h-8 w-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-all shadow-md"
                            aria-label="Change profile picture"
                        >
                            {isUploading ? 
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 
                                <Upload className="w-5 h-5" />
                            }
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" disabled={isUploading || isSaving}/>
                     </div>
                     
                    {isEditing ? (
                        <div className="w-full max-w-xs pt-4 space-y-2">
                             <Input
                                value={editableName}
                                onChange={(e) => setEditableName(e.target.value)}
                                className="h-12 text-center text-xl font-bold"
                                disabled={isSaving || isUploading}
                            />
                             <CardDescription>{userData.email}</CardDescription>
                            <div className="flex gap-2 justify-center">
                                <Button size="icon" className="bg-red-500 hover:bg-red-600" onClick={handleCancelEdit} disabled={isSaving || isUploading}>
                                    <X className="h-5 w-5" />
                                </Button>
                                <Button size="icon" className="bg-green-500 hover:bg-green-600" onClick={handleSave} disabled={isSaving || isUploading}>
                                    {isSaving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Check className="h-5 w-5" />}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center pt-4">
                            <div className="flex items-center justify-center gap-2">
                                <CardTitle className="text-2xl">{userData.name}</CardTitle>
                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setIsEditing(true)}>
                                    <Pencil className="h-5 w-5 text-primary" />
                                </Button>
                            </div>
                            <CardDescription>{userData.email}</CardDescription>
                             {userData?.referralCode && (
                                <div className="flex items-center justify-center gap-2 pt-2">
                                    <p className="text-sm text-slate-500">রেফারেল কোড: <span className="font-mono text-slate-700">{userData.referralCode}</span></p>
                                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={copyReferralCode}>
                                        <Copy className="h-4 w-4 text-primary" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-3 text-center">
                        <div className="p-4 flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1">
                                <Coins className="w-6 h-6 text-yellow-500"/>
                                <p className="text-2xl font-bold text-primary">{(userData.balance || 0).toLocaleString('en-US')}</p>
                            </div>
                            <p className="text-sm text-slate-500">AB Coin</p>
                        </div>
                        <div className="p-4 border-x">
                            <p className="text-2xl font-bold text-teal-500">৳{balanceInTaka.toLocaleString('bn-BD')}</p>
                            <p className="text-sm text-slate-500">টাকা</p>
                        </div>
                        <div className="p-4">
                            <p className="text-2xl font-bold text-indigo-500">{userData.referrals || 0}</p>
                            <p className="text-sm text-slate-500">রেফারেল</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-2">
                    <ul className="space-y-1">
                        {menuItems.map(item => (
                            <li key={item.label}>
                                <Link href={item.href} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-slate-100 rounded-full">
                                            <item.icon className="h-6 w-6 text-slate-500" />
                                        </div>
                                        <span className="font-semibold text-slate-700">{item.label}</span>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-slate-400" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>নোটিফিকেশন সেটিংস</CardTitle>
                </CardHeader>
                 <CardContent>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <Label htmlFor="notification-switch" className="flex items-center gap-4 cursor-pointer">
                             <div className="p-2 bg-slate-100 rounded-full">
                                {notificationsEnabled ? <Bell className="h-6 w-6 text-primary"/> : <BellOff className="h-6 w-6 text-slate-500"/>}
                             </div>
                             <div>
                                <p className="font-semibold text-slate-700">পুশ নোটিফিকেশন</p>
                                <p className="text-xs text-slate-500">গুরুত্বপূর্ণ আপডেট এবং অফার সম্পর্কে জানতে চালু রাখুন।</p>
                             </div>
                        </Label>
                        <Switch
                            id="notification-switch"
                            checked={notificationsEnabled}
                            onCheckedChange={handleNotificationToggle}
                            disabled={notificationPermission === 'denied'}
                        />
                    </div>
                     {notificationPermission === 'denied' && (
                        <p className="text-xs text-red-500 mt-2 px-3">আপনি নোটিফিকেশন ব্লক করেছেন। চালু করতে আপনার ব্রাউজার সেটিংস পরিবর্তন করুন।</p>
                    )}
                </CardContent>
            </Card>

            <Button variant="destructive" className="w-full h-12 text-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20" onClick={() => handleLogout()}>
                <LogOut className="mr-2 h-5 w-5" />
                লগ আউট
            </Button>
        </div>
    );
}
