
'use client';

import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '../ui/badge';
import { db } from '@/lib/firebase';

interface UserData {
    name: string;
    balance: number;
    photoURL?: string;
}

export function AppHeader() {
  const [userData, setUserData] = useState<UserData>({ name: 'লোড হচ্ছে...', balance: 0 });
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // This component mounts on every page, so we use it to get the user ID
    // and then listen for real-time updates.
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            if(user.uid && user.uid !== userId) { // Check if user ID has changed
                setUserId(user.uid);
            }
        } catch(e) {
            console.error("Failed to parse user from localStorage", e);
             setUserData({ name: 'ব্যবহারকারী', balance: 0 });
        }
    }
  }, []); // Runs once on mount to get initial UID

  useEffect(() => {
    // This effect runs when the userId is set or changes.
    if(userId){
        const userRef = ref(db, 'users/' + userId);
        const unsubscribe = onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
                setUserData(snapshot.val());
            } else {
                 setUserData({ name: 'ব্যবহারকারী', balance: 0 });
            }
        });
        return () => unsubscribe(); // Cleanup listener
    }
  }, [userId]); // Dependency array ensures this runs when userId changes


  const userInitial = userData.name ? userData.name.charAt(0).toUpperCase() : 'U';

  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary/50">
                <AvatarImage src={userData.photoURL || `https://placehold.co/100x100.png`} alt={userData.name} data-ai-hint="profile avatar" />
                <AvatarFallback>{userInitial}</AvatarFallback>
            </Avatar>
            <div>
                <p className="text-sm text-slate-500">স্বাগতম</p>
                <p className="font-bold text-slate-800">{userData.name}</p>
            </div>
        </div>
        
        <div className="flex items-center space-x-2">
           <Badge className="bg-amber-400/20 text-amber-600 border-amber-400/50 text-md font-bold h-10 px-4">
            ৳{userData.balance?.toLocaleString('bn-BD') || '0'}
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
