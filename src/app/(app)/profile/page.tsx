'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { DollarSign, Edit, Mail, Phone, History, Wallet } from "lucide-react";
import { useEffect, useState } from 'react';
import Link from 'next/link';

const mockUser = {
    name: 'সাধারণ ব্যবহারকারী',
    email: 'user@taskachiever.com',
    earnings: 2550,
};

export default function ProfilePage() {
    const [user, setUser] = useState(mockUser);

    useEffect(() => {
        const storedUserStr = localStorage.getItem('user');
        if (storedUserStr) {
            try {
                const storedUser = JSON.parse(storedUserStr);
                setUser(prev => ({ ...prev, name: storedUser.name, email: storedUser.email }));
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
            }
        }
    }, [])

    return (
        <div className="space-y-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl font-bold font-headline tracking-tight">আমার প্রোফাইল</h1>
                <p className="text-muted-foreground">আপনার তথ্য এবং উপার্জনের বিবরণ দেখুন।</p>
            </motion.div>
            
            <div className="grid gap-8 lg:grid-cols-3">
                <motion.div
                    className="lg:col-span-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4 border-4 border-primary/50">
                                <AvatarImage src="https://placehold.co/150x150.png" data-ai-hint="user avatar" />
                                <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="text-2xl">{user.name}</CardTitle>
                            <CardDescription>ব্যবহারকারী</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Separator />
                            <div className="mt-4 space-y-3">
                                <div className="flex items-center">
                                    <Mail className="h-5 w-5 mr-3 text-muted-foreground" />
                                    <span>{user.email}</span>
                                </div>
                                <div className="flex items-center">
                                    <Phone className="h-5 w-5 mr-3 text-muted-foreground" />
                                    <span>+৮৮০ ১২৩ ৪৫৬ ৭৮৯০</span>
                                </div>
                            </div>
                            <Button variant="outline" className="w-full mt-6">
                                <Edit className="mr-2 h-4 w-4" />
                                প্রোফাইল সম্পাদনা করুন
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                <div className="lg:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                    >
                         <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <DollarSign className="mr-2 text-primary" />
                                    উপার্জনের সারসংক্ষেপ
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-center">
                                <p className="text-sm text-muted-foreground mb-2">আপনার মোট উপার্জন</p>
                                <p className="text-5xl font-bold text-primary">৳{user.earnings.toLocaleString('bn-BD')}</p>
                                <div className="flex gap-4 mt-6 justify-center">
                                    <Button asChild>
                                        <Link href="/wallet">
                                            <Wallet className="mr-2 h-4 w-4" />
                                            টাকা উত্তোলন
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/wallet">
                                            <History className="mr-2 h-4 w-4" />
                                            লেনদেন দেখুন
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
