
'use client';

import { Bell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '../ui/badge';
import { useAppContext } from '@/contexts/AppContext';

export function AppHeader() {
  const { userData, loading } = useAppContext();

  const userInitial = userData?.name ? userData.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary/50">
                <AvatarImage src={userData?.photoURL || "/default-avatar.png"} alt={userData?.name} data-ai-hint="profile avatar" />
                <AvatarFallback>{userInitial}</AvatarFallback>
            </Avatar>
            <div>
                <p className="text-sm text-slate-500">স্বাগতম</p>
                <p className="font-bold text-slate-800">{loading ? 'লোড হচ্ছে...' : userData?.name}</p>
            </div>
        </div>
        
        <div className="flex items-center space-x-2">
           <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
            ৳{userData?.balance?.toLocaleString('bn-BD') || '0'}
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
