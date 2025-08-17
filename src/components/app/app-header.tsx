
'use client';

import { Bell, Gamepad2, Coins, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '../ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useEffect, useState } from 'react';
import { ref, onValue, update, remove } from 'firebase/database';
import { db } from '@/lib/firebase';
import { ScrollArea } from '../ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read?: boolean;
  type: 'global' | 'personal';
}

export function AppHeader() {
  const { userData, loading, userId } = useAppContext();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (!userId) return;

    const globalNotificationsRef = ref(db, 'notifications');
    const userReadStatusRef = ref(db, `users/${userId}/notifications`);
    const personalMessagesRef = ref(db, `users/${userId}/messages`);

    const unsubscribe = onValue(globalNotificationsRef, (globalSnapshot) => {
      onValue(userReadStatusRef, (userReadSnapshot) => {
        onValue(personalMessagesRef, (personalSnapshot) => {
          const allGlobalNotifs = globalSnapshot.val() || {};
          const userReadData = userReadSnapshot.val() || {};
          const personalMessages = personalSnapshot.val() || {};

          const mergedNotifications: Notification[] = [];

          // Process global notifications
          Object.keys(allGlobalNotifs).forEach(key => {
            mergedNotifications.push({
              id: key,
              ...allGlobalNotifs[key],
              read: userReadData[key]?.read || false,
              type: 'global',
            });
          });

          // Process personal messages
          Object.keys(personalMessages).forEach(key => {
            mergedNotifications.push({
              id: key,
              ...personalMessages[key],
              type: 'personal',
            });
          });

          mergedNotifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          
          setNotifications(mergedNotifications);
          const unread = mergedNotifications.filter(n => !n.read).length;
          setUnreadCount(unread);
        });
      });
    });

    return () => unsubscribe();
  }, [userId]);


  const handleOpenNotifications = () => {
    if (unreadCount > 0 && userId) {
      const updates: { [key: string]: any } = {};
      notifications.forEach(notif => {
        if (!notif.read) {
          const path = notif.type === 'global' 
            ? `/users/${userId}/notifications/${notif.id}/read`
            : `/users/${userId}/messages/${notif.id}/read`;
          updates[path] = true;
        }
      });
      if (Object.keys(updates).length > 0) {
        update(ref(db), updates);
      }
    }
  };

  const handleDeleteNotification = async (notification: Notification) => {
    if (!userId) return;

    let pathToDelete: string;
    if (notification.type === 'global') {
      // For global notifications, we just mark it as deleted for this user
      // so other users can still see it. We can store this in a separate node.
      // For simplicity here, we'll assume deleting just removes it from view for the user,
      // but a more robust implementation might use a `deleted_notifications` node.
      // Let's stick to a simpler approach: we'll use the existing `notifications` node under user.
      pathToDelete = `users/${userId}/notifications/${notification.id}`;
       try {
            await update(ref(db, pathToDelete), { ...notification, deleted: true });
             toast({ title: "সফল", description: "নোটিফিকেশনটি মুছে ফেলা হয়েছে।" });
        } catch (e) {
            console.error(e);
             toast({ variant: "destructive", title: "ব্যর্থ", description: "নোটিফিকেশনটি মোছা যায়নি।" });
        }

    } else { // Personal message
      pathToDelete = `users/${userId}/messages/${notification.id}`;
       try {
            await remove(ref(db, pathToDelete));
            toast({ title: "সফল", description: "বার্তাটি মুছে ফেলা হয়েছে।" });
        } catch (e) {
            console.error(e);
            toast({ variant: "destructive", title: "ব্যর্থ", description: "বার্তাটি মোছা যায়নি।" });
        }
    }
  };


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
          <Sheet onOpenChange={(isOpen) => isOpen && handleOpenNotifications()}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full relative">
                    <Bell className="h-6 w-6 text-slate-600" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1.5 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>নোটিফিকেশন</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] pr-4 -mr-4">
                    <div className="space-y-4 py-4">
                        {notifications.length > 0 ? (
                            notifications.map((notif) => (
                                <div key={notif.id} className="p-3 rounded-lg border bg-slate-50 relative group">
                                    {!notif.read && <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary"></span>}
                                    <h4 className="font-bold text-md text-slate-800">{notif.title}</h4>
                                    <p className="text-sm text-slate-600 mt-1">{notif.message}</p>
                                    <p className="text-xs text-slate-400 mt-2">{new Date(notif.date).toLocaleString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                                     <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-1 right-1 h-7 w-7 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleDeleteNotification(notif)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-500 py-10">কোনো নতুন নোটিফিকেশন নেই।</p>
                        )}
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>

        </div>
      </div>
    </header>
  );
}
