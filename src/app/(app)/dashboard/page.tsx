
'use client';

export const dynamic = 'force-dynamic';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CircleDollarSign, Gift, Puzzle, RotateCw, ShoppingCart, Users, BrainCircuit, Check, CheckCircle, Activity, BookOpen, Lightbulb, Star, Gamepad2, Type, Keyboard, Coins } from "lucide-react";
import Link from 'next/link';
import { push, runTransaction } from "firebase/database";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppContext } from "@/contexts/AppContext";
import { ref } from "firebase/database";
import { db } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { allEarningCards } from "@/lib/tasks";
import { useMemo } from "react";
import { Separator } from "@/components/ui/separator";


const EarningCard = ({ title, description, icon: Icon, href, bgColor, iconColor, reward, rating }: Omit<(typeof allEarningCards[0]), 'id'> & { description: string, reward?: string, rating?: number }) => (
    <Link href={href} className="block">
        <Card className="group hover:border-primary transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-lg ${bgColor}`}>
                    <Icon className={`w-8 h-8 ${iconColor}`} />
                </div>
                <div className="flex-1">
                    <p className="font-bold text-slate-800 text-lg">{title}</p>
                    <p className="text-sm text-slate-500">{description}</p>
                    <div className="flex items-center gap-4 mt-2">
                        {reward && <p className="text-sm font-semibold text-green-600 flex items-center gap-1"> <Coins className="w-4 h-4 text-yellow-500"/> {reward}</p>}
                        {rating && (
                            <div className="flex items-center gap-1 text-sm text-amber-600">
                                <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                                <span>{rating.toFixed(1)}</span>
                            </div>
                        )}
                    </div>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
            </CardContent>
        </Card>
    </Link>
);


export default function DashboardPage() {
    const { userData, settings, loading, userId, isBonusCollected, setIsBonusCollected, isCollectingBonus, setIsCollectingBonus } = useAppContext();
    const { toast } = useToast();

    const earningCards = useMemo(() => {
        if (!settings || !settings.tasks) return allEarningCards;

        return allEarningCards
            .filter(card => settings.tasks[card.id]?.enabled !== false)
            .map(card => ({
                ...card,
                rating: settings.tasks[card.id]?.rating || 4.5,
                description: settings.tasks[card.id]?.description || card.description,
                rewardText: settings.tasks[card.id]?.rewardText || `প্রতি গেমে ${settings[card.id]?.reward || '500-2500'} AB Coin`
            }))
            .sort((a, b) => b.rating - a.rating);
    }, [settings]);

    const handleCollectBonus = () => {
    if (!userId || isBonusCollected || isCollectingBonus) return;
    
    setIsCollectingBonus(true);
    const bonusAmount = 1000;
    const today = new Date();

    runTransaction(ref(db, 'users/' + userId), (currentData) => {
      if (currentData) {
        const lastCollectedDateStr = currentData.last_bonus_collected_at;
        const todayStr = today.toDateString();

        if (lastCollectedDateStr) {
            const lastCollectedDate = new Date(lastCollectedDateStr).toDateString();
            if(lastCollectedDate === todayStr) {
                return; // Abort transaction
            }
        }
        
        currentData.balance = (currentData.balance || 0) + bonusAmount;
        currentData.daily_earnings = (currentData.daily_earnings || 0) + bonusAmount;
        currentData.last_bonus_collected_at = today.toISOString();
      }
      return currentData;
    }).then(() => {
        setIsBonusCollected(true);
        setIsCollectingBonus(false);

        const transactionData = {
            type: 'উপার্জন',
            description: 'ডেইলি বোনাস',
            amount: bonusAmount,
            date: today.toISOString(),
            status: 'সম্পন্ন'
        };
        const transactionsRef = ref(db, `users/${userId}/transactions`);
        push(transactionsRef, transactionData);

        toast({
            title: (
                <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-bold">অভিনন্দন!</span>
                </div>
            ),
            description: `আপনি ${bonusAmount} AB Coin ডেইলি বোনাস পেয়েছেন।`,
            className: "bg-green-50 border-green-200 text-slate-800"
        })
    }).catch((error) => {
        console.error("Bonus collection failed: ", error);
        setIsCollectingBonus(false);
        toast({
            variant: "destructive",
            title: "ব্যর্থ",
            description: "বোনাস সংগ্রহ করা যায়নি। আবার চেষ্টা করুন।",
        })
    })
  };
  
    const coinValue = useMemo(() => settings?.coinValue || 100, [settings]);

  const balanceInTaka = useMemo(() => {
    if(!userData?.balance) return 0;
    return userData.balance / coinValue;
  }, [userData?.balance, coinValue])

  return (
    <div className="space-y-6">
        <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-primary-foreground shadow-lg overflow-hidden">
             <CardContent className="p-6 flex justify-between items-center">
                 <div>
                     <p className="text-lg opacity-90">স্বাগতম, {userData?.name || 'ব্যবহারকারী'}!</p>
                     <p className="font-bold text-xl md:text-2xl">আজকে কত AB Coin উপার্জন করবেন?</p>
                 </div>
                 <Avatar className="h-16 w-16 border-4 border-white/50">
                    <AvatarImage src={userData?.photoURL || "/default-avatar.png"} alt={userData?.name} data-ai-hint="profile avatar" />
                    <AvatarFallback>{userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                </Avatar>
             </CardContent>
             <div className="bg-black/10 px-6 py-4 grid grid-cols-2 text-center">
                <div className="space-y-1">
                    <div className="flex items-center justify-center gap-2">
                         <Coins className="w-6 h-6 text-yellow-300"/>
                         <p className="text-2xl font-bold">{(userData?.balance || 0).toLocaleString('en-US')}</p>
                    </div>
                     <p className="text-xs opacity-80">মোট AB Coin</p>
                </div>
                <div className="space-y-1">
                     <p className="text-2xl font-bold">৳{balanceInTaka.toLocaleString('bn-BD')}</p>
                     <p className="text-xs opacity-80">টাকায় রূপান্তর</p>
                </div>
             </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
            <Card onClick={handleCollectBonus} className="bg-green-500 text-white flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-green-600 transition-colors">
                <Gift className="w-8 h-8 mb-2"/>
                <p className="font-bold">দৈনিক বোনাস</p>
                <p className="text-sm opacity-90">৫০০০ পর্যন্ত</p>
            </Card>
             <Link href="/tasks/spin">
                <Card className="bg-yellow-500 text-white flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-yellow-600 transition-colors">
                    <RotateCw className="w-8 h-8 mb-2"/>
                    <p className="font-bold">স্পিন হুইল</p>
                    <p className="text-sm opacity-90">ভাগ্য পরীক্ষা করুন</p>
                </Card>
            </Link>
        </div>
      
      <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">জনপ্রিয় গেমস</h2>
            <Link href="/tasks" className="text-sm font-bold text-primary">সব দেখুন</Link>
        </div>

        <div className="space-y-3">
          {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                  <Card key={index}>
                      <CardContent className="p-4 flex items-center gap-4">
                           <Skeleton className="h-16 w-16 rounded-lg" />
                           <div className="flex-1 space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                           </div>
                           <Skeleton className="h-6 w-6 rounded-full" />
                      </CardContent>
                  </Card>
              ))
          ) : (
            earningCards.slice(0, 4).map((card) => (
                <EarningCard 
                    key={card.id} 
                    {...card} 
                    reward={card.rewardText}
                    rating={card.rating}
                />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
