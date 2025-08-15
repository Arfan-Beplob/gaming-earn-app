
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Gamepad2, Eye, EyeOff } from 'lucide-react';
import { ref, get, child } from "firebase/database";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from 'react';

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
import { db, auth } from '@/lib/firebase';

const formSchema = z.object({
  email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
  password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
});

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
        const adminCredsRef = ref(db, 'admin/credentials');
        const adminSnapshot = await get(adminCredsRef);

        if (adminSnapshot.exists()) {
            const adminCreds = adminSnapshot.val();
            if (values.email === adminCreds.email) {
                if (values.password === adminCreds.password) {
                    // Admin login successful
                    const adminUser = {
                        uid: btoa(values.email),
                        name: 'অ্যাডমিন',
                        email: values.email,
                        isAdmin: true
                    };
                    localStorage.setItem('user', JSON.stringify(adminUser));
                    toast({
                        title: 'লগইন সফল',
                        description: 'অ্যাডমিন ড্যাশবোর্ডে আপনাকে স্বাগতম।',
                    });
                    router.push('/admin/dashboard');
                    return; 
                } else {
                    // Admin email matches, but password doesn't.
                    toast({
                        variant: 'destructive',
                        title: 'লগইন ব্যর্থ',
                        description: 'আপনার ইমেল বা পাসওয়ার্ড ভুল।',
                    });
                    return; // Stop execution here
                }
            }
        } else if (values.email === 'admin@gamingearn.com') {
             // Handle case where admin credentials are not in DB but admin email is used
             toast({
                variant: 'destructive',
                title: 'লগইন ব্যর্থ',
                description: 'অ্যাডমিন তথ্য পাওয়া যায়নি।',
            });
            return;
        }

        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;

        if (!user.emailVerified) {
             toast({
                variant: 'destructive',
                title: 'ইমেল যাচাই করা হয়নি',
                description: 'দয়া করে আপনার ইমেল চেক করে ভেরিফিকেশন লিঙ্কটিতে ক্লিক করুন।',
            });
            return;
        }
        
        const userRef = child(ref(db), `users/${user.uid}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
            const userData = snapshot.val();
            if (userData.status === 'Banned') {
                toast({
                    variant: 'destructive',
                    title: 'অ্যাকাউন্ট নিষিদ্ধ',
                    description: 'আপনার অ্যাকাউন্টটি নিষিদ্ধ করা হয়েছে। অনুগ্রহ করে সাপোর্টে যোগাযোগ করুন।',
                });
                return;
            }

            const userToStore = { 
              uid: user.uid, 
              name: userData.name,
              email: userData.email,
              photoURL: userData.photoURL || null,
              isAdmin: userData.isAdmin || false,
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
                description: 'ডাটাবেসে ব্যবহারকারীর তথ্য পাওয়া যায়নি।',
            });
        }
    } catch (error: any) {
        console.error("Login failed:", error);
        let description = 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।';
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            description = 'আপনার ইমেল বা পাসওয়ার্ড ভুল।';
        }
         toast({
            variant: 'destructive',
            title: 'লগইন ব্যর্থ',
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
