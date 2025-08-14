'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, Award } from 'lucide-react';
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
  name: z.string().min(3, { message: 'নাম কমপক্ষে ৩ অক্ষরের হতে হবে।' }),
  email: z.string().email({ message: 'সঠিক ইমেল ঠিকানা লিখুন।' }),
  password: z.string().min(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' }),
});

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

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // In a real app, you'd call an API here.
    // For now, we'll just show a success message and redirect.
    console.log(values);
    toast({
      title: 'নিবন্ধন সফল',
      description: 'আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।',
    });
    router.push(`/login?email=${values.email}`);
  };

  return (
    <AuthCard>
      <AuthCardHeader>
        <div className="flex justify-center text-primary mb-4">
          <Award className="w-12 h-12" />
        </div>
        <AuthCardTitle>নতুন অ্যাকাউন্ট তৈরি করুন</AuthCardTitle>
      </AuthCardHeader>
      <AuthCardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>আপনার নাম</FormLabel>
                    <FormControl>
                      <Input placeholder="আপনার পুরো নাম" {...field} />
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
              transition={{ duration: 0.5, delay: 0.4 }}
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
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'প্রসেসিং...' : 'নিবন্ধন করুন'}
                <UserPlus className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </form>
        </Form>
      </AuthCardContent>
      <AuthCardFooter>
        <p className="text-sm text-muted-foreground">
          ইতিমধ্যে একটি অ্যাকাউন্ট আছে?{' '}
          <Link href="/login" className="text-primary hover:underline">
            লগইন করুন
          </Link>
        </p>
      </AuthCardFooter>
    </AuthCard>
  );
}
