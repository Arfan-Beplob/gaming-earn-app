'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2 } from 'lucide-react';
import { ref, set, get, child } from "firebase/database";

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AuthCard, AuthCardContent, AuthCardFooter, AuthCardHeader, AuthCardTitle } from '@/components/auth/auth-card';
import { db } from '@/lib/firebase';

const formSchema = z.object({
  name: z.string().min(3, { message: 'নাম কমপক্ষে ৩ অক্ষরের হতে হবে।' }),
  email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
  password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
});

const adminEmail = 'admin@gamingearn.com';

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (values.email === adminEmail) {
        toast({
            variant: "destructive",
            title: 'রেজিস্ট্রেশন ব্যর্থ',
            description: 'এই ইমেল ঠিকানা ব্যবহার করে রেজিস্ট্রেশন করা যাবে না।',
        });
        return;
    }

    try {
        const userId = values.email.replace(/[.@]/g, '_');
        const dbRef = ref(db);
        
        const snapshot = await get(child(dbRef, `users/${userId}`));
        if(snapshot.exists()) {
            toast({
                variant: "destructive",
                title: 'রেজিস্ট্রেশন ব্যর্থ',
                description: 'এই ইমেল দিয়ে ইতিমধ্যে একটি একাউন্ট তৈরি করা আছে।',
            });
            return;
        }
        
        // In a real app, you would hash the password here before saving.
        // For this demo, we are storing it directly. THIS IS NOT SECURE.
        await set(ref(db, 'users/' + userId), {
            name: values.name,
            email: values.email,
            password: values.password, // Storing password for demo login
            balance: 0,
            daily_earnings: 0,
            isAdmin: false,
        });

        toast({
            title: 'নিবন্ধন সফল',
            description: 'আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।',
        });
        router.push(`/login?email=${values.email}`);
    } catch (error) {
        console.error("Registration failed:", error);
        toast({
            variant: "destructive",
            title: 'নিবন্ধন ব্যর্থ',
            description: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।',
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
                    <FormControl>
                        <Input type="password" placeholder="পাসওয়ার্ড" {...field} />
                    </FormControl>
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
