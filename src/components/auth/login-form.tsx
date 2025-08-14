'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Award, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AuthCard, AuthCardContent, AuthCardFooter, AuthCardHeader, AuthCardTitle } from '@/components/auth/auth-card';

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
    if (values.email === 'admin@taskachiever.com' && values.password === 'adminpass') {
      localStorage.setItem('user', JSON.stringify({ email: values.email, isAdmin: true }));
      toast({
        title: 'প্রশাসক হিসেবে লগইন সফল',
        description: 'অ্যাডমিন ড্যাশবোর্ডে আপনাকে স্বাগতম।',
      });
      router.push('/admin/dashboard');
    } else if (values.email === 'user@taskachiever.com' && values.password === 'userpass') {
      localStorage.setItem('user', JSON.stringify({ email: values.email, isAdmin: false, name: 'সাধারণ ব্যবহারকারী' }));
      toast({
        title: 'লগইন সফল',
        description: 'Task Achiever-এ আপনাকে স্বাগতম।',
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
          <Award className="w-12 h-12" />
        </div>
        <AuthCardTitle>স্বাগতম!</AuthCardTitle>
      </AuthCardHeader>
      <AuthCardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ইমেল</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>পাসওয়ার্ড</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'প্রসেসিং...' : 'লগইন করুন'}
              <LogIn className="ml-2 h-4 w-4" />
            </Button>
            </motion.div>
          </form>
        </Form>
      </AuthCardContent>
      <AuthCardFooter>
        <p className="text-sm text-muted-foreground">
        অ্যাকাউন্ট নেই?{' '}
          <Link href="/register" className="text-primary hover:underline">
          নিবন্ধন করুন
          </Link>
        </p>
      </AuthCardFooter>
    </AuthCard>
  );
}
