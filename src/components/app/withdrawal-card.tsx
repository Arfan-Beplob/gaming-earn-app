'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export function WithdrawalCard({ currentBalance }: { currentBalance: number }) {
  const { toast } = useToast();

  const formSchema = z.object({
    amount: z.coerce.number().positive("পরিমাণ অবশ্যই ধনাত্মক হতে হবে।").max(currentBalance, "আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।"),
    method: z.string({ required_error: "একটি পেমেন্ট পদ্ধতি নির্বাচন করুন।" }),
    account: z.string().min(11, "সঠিক অ্যাকাউন্ট নম্বর দিন।"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: undefined,
      method: undefined,
      account: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    toast({
      title: "উইথড্র অনুরোধ সফল",
      description: `৳${values.amount} আপনার ${values.account} নম্বরে পাঠানোর অনুরোধ করা হয়েছে।`,
    });
    form.reset();
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>টাকা উত্তোলন করুন</CardTitle>
        <CardDescription>আপনার উপার্জন আপনার পছন্দের অ্যাকাউন্টে পাঠান।</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>টাকার পরিমাণ</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder={`সর্বোচ্চ ৳${currentBalance}`} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>পেমেন্ট পদ্ধতি</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="পদ্ধতি নির্বাচন করুন" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="bkash">বিকাশ</SelectItem>
                        <SelectItem value="nagad">নগদ</SelectItem>
                        <SelectItem value="rocket">রকেট</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="account"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>অ্যাকাউন্ট নম্বর</FormLabel>
                    <FormControl>
                        <Input placeholder="আপনার অ্যাকাউন্ট নম্বর" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "প্রসেসিং..." : "উইথড্র অনুরোধ করুন"}
              <Send className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
