'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Edit, History, LogOut, ShieldCheck, User } from "lucide-react";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

const menuItems = [
    { label: "আমার প্রোফাইল", icon: User, href: "/profile/edit" },
    { label: "লেনদেনের ইতিহাস", icon: History, href: "/history" },
    { label: "প্রাইভেসি পলিসি", icon: ShieldCheck, href: "/privacy" },
];

interface UserData {
    name: string;
    email: string;
}

export default function ProfilePage() {
    const [user, setUser] = useState<UserData>({ name: 'লোড হচ্ছে...', email: '' });
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        const storedUserStr = localStorage.getItem('user');
        if (storedUserStr) {
            try {
                const storedUser = JSON.parse(storedUserStr);
                setUser({ name: storedUser.name, email: storedUser.email });
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
                 router.push('/login');
            }
        } else {
             router.push('/login');
        }
    }, [router])
    
    const handleLogout = () => {
        localStorage.removeItem('user');
        toast({
          title: 'লগ আউট সফল',
          description: 'আপনি সফলভাবে লগ আউট করেছেন।',
        });
        router.push('/login');
      };

    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold text-slate-800">প্রোফাইল</h1>

            <Card className="shadow-lg">
                <CardHeader className="items-center text-center !pb-4">
                    <Avatar className="h-28 w-28 mb-4 border-4 border-primary/50">
                        <AvatarImage src="https://placehold.co/150x150.png" data-ai-hint="user avatar" />
                        <AvatarFallback className="text-4xl">{user.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-2xl">{user.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground">{user.email}</p>
                    <Button variant="outline" className="w-full mt-6 rounded-full border-primary text-primary hover:bg-primary/10 hover:text-primary">
                        <Edit className="mr-2 h-4 w-4" />
                        প্রোফাইল এডিট
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-4">
                    <ul className="space-y-2">
                        {menuItems.map(item => (
                            <li key={item.label}>
                                <Link href={item.href} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <item.icon className="h-6 w-6 text-slate-500" />
                                        <span className="font-semibold text-slate-700">{item.label}</span>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-slate-400" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <Button variant="destructive" className="w-full h-12 text-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20" onClick={handleLogout}>
                <LogOut className="mr-2 h-5 w-5" />
                লগ আউট
            </Button>
        </div>
    );
}
