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

const hardcodedAdminPassword = 'adminpass';
const adminEmail = 'admin@gamingearn.com';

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
    // Handle Admin Login
    if (values.email === adminEmail) {
      if (values.password === hardcodedAdminPassword) {
        const adminId = values.email.replace(/[.@]/g, '_');
        // We create a mock user object for the admin to use the app
        const adminUser = {
          uid: adminId,
          name: 'অ্যাডমিন',
          email: adminEmail,
          isAdmin: true
        };
        localStorage.setItem('user', JSON.stringify(adminUser));
        toast({
            title: 'লগইন সফল',
            description: 'অ্যাডমিন ড্যাশবোর্ডে আপনাকে স্বাগতম।',
        });
        router.push('/admin/dashboard');
      } else {
        toast({
            variant: 'destructive',
            title: 'লগইন ব্যর্থ',
            description: 'অ্যাডমিনের পাসওয়ার্ড ভুল।',
        });
      }
      return;
    }

    // Handle Regular User Login
    const userId = values.email.replace(/[.@]/g, '_');
    const dbRef = ref(db);
    
    try {
        const snapshot = await get(child(dbRef, `users/${userId}`));
        if (snapshot.exists()) {
            const userData = snapshot.val();

            // In a real app, you would verify a hashed password.
            // For this demo, we check against the (insecurely) stored password.
            if (userData.password && userData.password === values.password) {
                // Remove password before storing in localStorage
                delete userData.password;
                
                // Ensure all necessary user data, including referralCode, is stored
                const userToStore = { 
                  uid: userId, 
                  name: userData.name,
                  email: userData.email,
                  photoURL: userData.photoURL || null,
                  isAdmin: userData.isAdmin || false,
                  referralCode: userData.referralCode || userId
                };
                localStorage.setItem('user', JSON.stringify(userToStore));

                toast({
                    title: 'লগইন সফল',
                    description: 'গেমিং আর্ন-এ আপনাকে স্বাগতম।',
                });

                router.push('/dashboard');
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
    <div className="w-full max-w-md">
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
              <p className="text-sm text-slate-600">
                  একাউন্ট নেই?{' '}
                  <Link href="/register" className="font-bold text-primary hover:underline">
                      রেজিস্ট্রেশন করুন
                  </Link>
              </p>
          </AuthCardFooter>
      </AuthCard>
    </div>
  );
}
