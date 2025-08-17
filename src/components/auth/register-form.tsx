
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { ref, set, get, child, runTransaction, push, query, orderByChild, equalTo } from "firebase/database";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AuthCard, AuthCardContent, AuthCardFooter, AuthCardHeader, AuthCardTitle } from '@/components/auth/auth-card';
import { db, auth } from '@/lib/firebase';
import { Separator } from '../ui/separator';

const adminEmail = 'admin@gamingearn.com';

const generateReferralCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, answer: 0 });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formSchema = z.object({
    name: z.string().min(3, { message: 'নাম কমপক্ষে ৩ অক্ষরের হতে হবে।' }),
    email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
    password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
    confirmPassword: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
    referralCode: z.string().optional(),
    captcha: z.string().refine(val => !isNaN(parseInt(val, 10)), { message: 'দয়া করে একটি সংখ্যা লিখুন।' })
  }).refine(data => data.password === data.confirmPassword, {
    message: "পাসওয়ার্ড দুটি মিলছে না।",
    path: ["confirmPassword"],
  });

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1, num2, answer: num1 + num2 });
  };
  
  useEffect(() => {
    generateCaptcha();
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      referralCode: '',
      captcha: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (parseInt(values.captcha, 10) !== captcha.answer) {
        toast({
            variant: "destructive",
            title: 'ক্যাপচা ভুল',
            description: 'ক্যাপচা উত্তরটি সঠিক নয়। আবার চেষ্টা করুন।',
        });
        generateCaptcha();
        form.setValue('captcha', '');
        return;
    }

    if (values.email === adminEmail) {
        toast({
            variant: "destructive",
            title: 'রেজিস্ট্রেশন ব্যর্থ',
            description: 'এই ইমেল ঠিকানা ব্যবহার করে রেজিস্ট্রেশন করা যাবে না।',
        });
        return;
    }
    
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;

        await sendEmailVerification(user);

        const userId = user.uid;
        const referralCode = values.referralCode;
        const newUserCreatedAt = new Date().toISOString();

        let newUserBonus = 0;

        if (referralCode) {
            const settingsRef = ref(db, 'settings/refer');
            const settingsSnapshot = await get(settingsRef);
            const maxReferrerBonus = settingsSnapshot.val()?.reward || 500;
            const referrerBonus = Math.floor(Math.random() * maxReferrerBonus) + 1;
            newUserBonus = Math.floor(Math.random() * maxReferrerBonus) + 1;

            const dbRef = ref(db);
            const referrerQuery = query(child(dbRef, 'users'), orderByChild('referralCode'), equalTo(referralCode));
            const referrerSnapshot = await get(referrerQuery);

            if (!referrerSnapshot.exists()) {
                toast({
                    variant: "destructive",
                    title: 'রেফারেল ব্যর্থ',
                    description: 'এই রেফারেল কোডটি সঠিক নয়।',
                });
            } else {
                let referrerId: string | null = null;
                referrerSnapshot.forEach((childSnapshot) => {
                    referrerId = childSnapshot.key;
                });

                if (referrerId) {
                    const referrerRef = ref(db, `users/${referrerId}`);
                    await runTransaction(referrerRef, (currentData) => {
                        if (currentData) {
                            currentData.balance = (currentData.balance || 0) + referrerBonus;
                            currentData.referrals = (currentData.referrals || 0) + 1;
                        }
                        return currentData;
                    });
                    
                    const referrerTransactionData = {
                        type: 'উপার্জন',
                        description: `নতুন রেফার: ${values.name}`,
                        amount: referrerBonus,
                        date: new Date().toISOString(),
                        status: 'সম্পন্ন'
                    };
                    const referrerTransactionsRef = ref(db, `users/${referrerId}/transactions`);
                    await push(referrerTransactionsRef, referrerTransactionData);
                }
            }
        }
        
        await set(ref(db, 'users/' + userId), {
            name: values.name,
            email: values.email,
            balance: newUserBonus,
            daily_earnings: 0,
            isAdmin: false,
            referralCode: generateReferralCode(),
            referredBy: referralCode || null,
            referrals: 0,
            createdAt: newUserCreatedAt,
            status: 'Active'
        });

        if(newUserBonus > 0) {
            const newUserTransactionData = {
                type: 'উপার্জন',
                description: 'রেফারেল বোনাস',
                amount: newUserBonus,
                date: new Date().toISOString(),
                status: 'সম্পন্ন'
            };
            const newUserTransactionsRef = ref(db, `users/${userId}/transactions`);
            await push(newUserTransactionsRef, newUserTransactionData);
        }

        toast({
            title: 'নিবন্ধন প্রায় সফল!',
            description: 'আপনার ইমেইলে একটি ভেরিফিকেশন লিঙ্ক পাঠানো হয়েছে। ইনবক্সে না পেলে, অনুগ্রহ করে আপনার স্প্যাম (Spam/Junk) ফোল্ডার চেক করুন।',
            duration: 10000,
        });
        router.push(`/login?email=${values.email}`);
    } catch (error: any) {
        console.error("Registration failed:", error);
        let description = 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।';
        if (error.code === 'auth/email-already-in-use') {
            description = 'এই ইমেল দিয়ে ইতিমধ্যে একটি একাউন্ট তৈরি করা আছে।';
        } else if (error.code === 'auth/unauthorized-continue-uri') {
            description = 'নিবন্ধন ডোমেইন অনুমোদিত নয়। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।';
        } else if(error.message) {
            description = error.message;
        }
        toast({
            variant: "destructive",
            title: 'নিবন্ধন ব্যর্থ',
            description: description,
        });
    }
  };

  return (
    <div className="w-full max-w-md">
        <AuthCard>
        <AuthCardHeader>
            <div className="flex justify-center text-primary mb-4">
                <div className="p-4 bg-white rounded-full shadow-md">
                    <Gamepad2 className="w-12 h-12" />
                </div>
            </div>
            <AuthCardTitle>নতুন একাউন্ট</AuthCardTitle>
        </AuthCardHeader>
        <AuthCardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input placeholder="আপনার নাম" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input placeholder="ইমেল ঠিকানা" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <div className="relative">
                        <FormControl>
                            <Input type={showPassword ? 'text' : 'password'} placeholder="পাসওয়ার্ড" {...field} className="pr-10"/>
                        </FormControl>
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                    <FormItem>
                     <div className="relative">
                        <FormControl>
                            <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="পাসওয়ার্ড নিশ্চিত করুন" {...field} className="pr-10"/>
                        </FormControl>
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                        >
                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="referralCode"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <Input placeholder="রেফারেল কোড (ঐচ্ছিক)" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <Separator className="!my-6" />

                <FormField
                control={form.control}
                name="captcha"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>নিরাপত্তা যাচাই</FormLabel>
                        <div className="flex items-center gap-4">
                             <div className="flex items-center gap-2 text-lg font-mono p-3 bg-slate-100 rounded-lg">
                                <span>{captcha.num1}</span>
                                <span>+</span>
                                <span>{captcha.num2}</span>
                                <span>=</span>
                             </div>
                             <FormControl>
                                <Input placeholder="উত্তর" {...field} autoComplete="off" />
                             </FormControl>
                             <Button type="button" variant="ghost" size="icon" onClick={generateCaptcha}>
                                <RefreshCw className="w-5 h-5" />
                             </Button>
                        </div>
                        <FormMessage />
                    </FormItem>
                )}
                />

                <Button type="submit" className="w-full !mt-6 bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 rounded-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'প্রসেসিং...' : 'রেজিস্ট্রেশন করুন'}
                </Button>
            </form>
            </Form>
        </AuthCardContent>
        <AuthCardFooter>
            <p className="text-sm text-slate-600">
                একাউন্ট আছে?{' '}
            <Link href="/login" className="font-bold text-primary hover:underline">
                লগইন করুন
            </Link>
            </p>
        </AuthCardFooter>
        </AuthCard>
    </div>
  );
}
