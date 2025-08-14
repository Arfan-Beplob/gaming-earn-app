'use client';

import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useEffect, useState } from 'react';
import { Badge } from '../ui/badge';

export function AppHeader() {
  const router = useRouter();
  const [userName, setUserName] = = useState('মোঃ ইউজার');
  const [userBalance, setUserBalance] = useState(80);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            setUserName(user.name || 'মোঃ ইউজার');
        } catch(e) {
            console.error("Failed to parse user from localStorage", e);
        }
    }
  }, []);


  const userInitial = userName ? userName.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary/50">
                <AvatarImage src={`https://placehold.co/100x100.png`} alt={userName} data-ai-hint="profile avatar" />
                <AvatarFallback>{userInitial}</AvatarFallback>
            </Avatar>
            <div>
                <p className="text-sm text-slate-500">স্বাগতম</p>
                <p className="font-bold text-slate-800">{userName}</p>
            </div>
        </div>
        
        <div className="flex items-center space-x-2">
           <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
            ৳{userBalance}
          </Badge>
          <Button variant="ghost" size="icon" className="rounded-full relative">
            <Bell className="h-6 w-6 text-slate-600" />
            <span className="absolute top-1 right-1.5 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
          </Button>
        </div>
      </div>
    </header>
  );
}
