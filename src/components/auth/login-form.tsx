'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Gamepad2 } from 'lucide-react';
import { ref, get, child } from "firebase/database";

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
  email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
  password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
});

// NOTE: This is an insecure, temporary way to handle passwords for demonstration.
// In a real application, you should use Firebase Authentication or a secure password hashing mechanism.
const hardcodedPasswords: { [key: string]: string } = {
    'user@gamingearn.com': 'userpass',
    'admin@gamingearn.com': 'adminpass'
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const userId = values.email.replace(/[.@]/g, '_');
    const dbRef = ref(db);
    
    try {
        const snapshot = await get(child(dbRef, `users/${userId}`));
        if (snapshot.exists()) {
            // NOTE: In a real app, you'd verify a hashed password.
            // Here, we're just checking against hardcoded passwords for simplicity.
            // This will only work for the two predefined users. 
            // For users registered via the app, this check needs to be updated.
            const expectedPassword = hardcodedPasswords[values.email];

            if (expectedPassword && expectedPassword === values.password) {
                const userData = snapshot.val();
                 // Add uid to the user data before storing in localStorage
                const userToStore = { uid: userId, ...userData };
                localStorage.setItem('user', JSON.stringify(userToStore));

                toast({
                    title: 'লগইন সফল',
                    description: `${userData.isAdmin ? 'অ্যাডমিন ড্যাশবোর্ডে' : 'গেমিং আর্ন-এ'} আপনাকে স্বাগতম।`,
                });

                if (userData.isAdmin === true) {
                    router.push('/admin/dashboard');
                } else {
                    router.push('/dashboard');
                }
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'লগইন ব্যর্থ',
                    description: 'আপনার ইমেল বা পাসওয়ার্ড ভুল।',
                });
            }
        } else {
            toast({
                variant: 'destructive',
                title: 'লগইন ব্যর্থ',
                description: 'এই ইমেইল দিয়ে কোনো একাউন্ট রেজিস্টার করা নেই।',
            });
        }
    } catch (error) {
        console.error("Login failed:", error);
         toast({
            variant: 'destructive',
            title: 'লগইন ব্যর্থ',
            description: 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।',
        });
    }
  };

  return (
    <AuthCard>
      <AuthCardHeader>
        <div className="flex justify-center text-primary mb-4">
            <div className="p-4 bg-white rounded-full shadow-md">
                <Gamepad2 className="w-12 h-12" />
            </div>
        </div>
        <AuthCardTitle>স্বাগতম!</AuthCardTitle>
      </AuthCardHeader>
      <AuthCardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            <Link href="#" className="text-sm text-primary hover:underline text-right block">
                পাসওয়ার্ড ভুলে গেছেন?
            </Link>
            <Button type="submit" className="w-full !mt-6 bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 rounded-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'প্রসেসিং...' : 'লগইন করুন'}
            </Button>
          </form>
        </Form>
      </AuthCardContent>
      <AuthCardFooter>
        <div className="text-center">
            <p className="text-sm text-slate-600">
                একাউন্ট নেই?{' '}
                <Link href="/register" className="font-bold text-primary hover:underline">
                    রেজিস্ট্রেশন করুন
                </Link>
            </p>
        </div>
      </AuthCardFooter>
    </AuthCard>
  );
}
