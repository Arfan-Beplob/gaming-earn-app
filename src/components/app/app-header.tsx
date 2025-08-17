
'use client';

import { Bell, Gamepad2, Coins } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '../ui/badge';
import { useAppContext } from '@/contexts/AppContext';

export function AppHeader() {
  const { userData, loading } = useAppContext();

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full">
                <Gamepad2 className="h-6 w-6 text-primary" />
            </div>
            <p className="font-bold text-slate-800 text-xl">গেমিং আর্ন</p>
        </div>
        
        <div className="flex items-center space-x-2">
           <Badge className="bg-yellow-400/80 text-yellow-900 border-yellow-500/50 text-md font-bold h-10 px-4 shadow-sm hover:bg-yellow-400">
            <Coins className="mr-2 h-5 w-5"/>
            {loading ? '...' : userData?.balance?.toLocaleString('bn-BD') || '0'}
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
