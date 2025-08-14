'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Gamepad2, LogIn, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';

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
import { Separator } from '../ui/separator';

const formSchema = z.object({
  email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
  password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
});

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

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Hardcoded admin and user credentials for demonstration
    if (values.email === 'admin@gamingearn.com' && values.password === 'adminpass') {
      localStorage.setItem('user', JSON.stringify({ email: values.email, isAdmin: true, name: 'অ্যাডমিন' }));
      toast({
        title: 'প্রশাসক হিসেবে লগইন সফল',
        description: 'অ্যাডমিন ড্যাশবোর্ডে আপনাকে স্বাগতম।',
      });
      router.push('/admin/dashboard');
    } else if (values.email === 'user@gamingearn.com' && values.password === 'userpass') {
      localStorage.setItem('user', JSON.stringify({ email: values.email, isAdmin: false, name: 'মোঃ ইউজার' }));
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
