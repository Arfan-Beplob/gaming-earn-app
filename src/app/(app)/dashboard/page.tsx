
'use client';

export const dynamic = 'force-dynamic';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CircleDollarSign, Gift, Puzzle, RotateCw, ShoppingCart, Users, BrainCircuit, Check, CheckCircle, Activity, BookOpen, Lightbulb, Star, Gamepad2, Type, Keyboard } from "lucide-react";
import Link from 'next/link';
import { push, runTransaction } from "firebase/database";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppContext } from "@/contexts/AppContext";
import { ref } from "firebase/database";
import { db } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


const allEarningCards = [
    { id: 'spin', title: "স্পিন হুইল", description: "ভাগ্য পরীক্ষা করুন", icon: RotateCw, href: "/tasks/spin", bgColor: "bg-teal-500/10", iconColor: "text-teal-500" },
    { id: 'math', title: "ম্যাথ কুইজ", description: "গণিতের সমাধান করুন", icon: Puzzle, href: "/tasks/math", bgColor: "bg-blue-500/10", iconColor: "text-blue-500" },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", description: "কার্ড ঘষে জিতুন", icon: Gift, href: "/tasks/scratch", bgColor: "bg-rose-500/10", iconColor: "text-rose-500" },
    { id: 'memory-match', title: "মেমরি ম্যাচ", description: "কার্ড মিলান করুন", icon: BrainCircuit, href: "/tasks/memory-match", bgColor: "bg-pink-500/10", iconColor: "text-pink-500" },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান", description: "জ্ঞান পরীক্ষা করুন", icon: BookOpen, href: "/tasks/islamic-knowledge", bgColor: "bg-green-500/10", iconColor: "text-green-500" },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান", description: "জ্ঞান বাড়ান", icon: Lightbulb, href: "/tasks/general-knowledge", bgColor: "bg-yellow-500/10", iconColor: "text-yellow-500" },
    { id: 'video', title: "ভিডিও দেখুন", description: "ভিডিও দেখে আয়", icon: CircleDollarSign, href: "/tasks/video", bgColor: "bg-sky-500/10", iconColor: "text-sky-500" },
    { id: 'captcha', title: "ক্যাপচা পূরণ", description: "টাইপ করে আয়", icon: Keyboard, href: "/tasks/captcha", bgColor: "bg-slate-500/10", iconColor: "text-slate-500" },
    { id: 'word-learning', title: "শব্দ শিখি", description: "নতুন শব্দ শিখুন", icon: Type, href: "/tasks/word-learning", bgColor: "bg-purple-500/10", iconColor: "text-purple-500" },
    { id: 'refer', title: "রেফার করুন", description: "বন্ধুদের আমন্ত্রণ", icon: Users, href: "/refer", bgColor: "bg-indigo-500/10", iconColor: "text-indigo-500" },
    { id: 'offers', title: "অন্যান্য", description: "অফার সম্পন্ন করুন", icon: ShoppingCart, href: "/tasks/offers", bgColor: "bg-amber-500/10", iconColor: "text-amber-500" },
]

const EarningCard = ({ title, description, icon: Icon, href, bgColor, iconColor }: Omit<(typeof allEarningCards[0]), 'id'>) => (
    <Link href={href} className="block">
        <Card className="group hover:border-primary transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-4 rounded-lg ${bgColor}`}>
                    <Icon className={`w-8 h-8 ${iconColor}`} />
                </div>
                <div className="flex-1">
                    <p className="font-bold text-slate-800 text-lg">{title}</p>
                    <p className="text-sm text-slate-500">{description}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
            </CardContent>
        </Card>
    </Link>
)

export default function DashboardPage() {
    const { userData, settings, loading, userId, isBonusCollected, setIsBonusCollected, isCollectingBonus, setIsCollectingBonus } = useAppContext();
    const { toast } = useToast();

    const earningCards = settings?.tasks ? allEarningCards.filter(card => settings.tasks[card.id]?.enabled !== false) : allEarningCards;

    const handleCollectBonus = () => {
    if (!userId || isBonusCollected || isCollectingBonus) return;
    
    setIsCollectingBonus(true);
    const userRef = ref(db, 'users/' + userId);
    const bonusAmount = 10;
    const today = new Date();

    runTransaction(userRef, (currentData) => {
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
            description: `আপনি ৳${bonusAmount} ডেইলি বোনাস পেয়েছেন।`,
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

  return (
    <div className="space-y-6">
        <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-primary-foreground shadow-lg overflow-hidden">
             <CardContent className="p-6 flex justify-between items-center">
                 <div>
                     <p className="text-lg opacity-90">স্বাগতম, {userData?.name || 'ব্যবহারকারী'}!</p>
                     <p className="font-bold text-2xl">আজকে কত টাকা উপার্জন করবেন?</p>
                 </div>
                 <Avatar className="h-16 w-16 border-4 border-white/50">
                    <AvatarImage src={userData?.photoURL || "/default-avatar.png"} alt={userData?.name} data-ai-hint="profile avatar" />
                    <AvatarFallback>{userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                </Avatar>
             </CardContent>
             <div className="bg-black/10 px-6 py-4 grid grid-cols-3 divide-x divide-white/20 text-center">
                <div>
                     <p className="text-2xl font-bold">৳{(userData?.balance || 0).toLocaleString('bn-BD')}</p>
                     <p className="text-xs opacity-80">মোট আয়</p>
                </div>
                 <div className="px-2">
                     <p className="text-2xl font-bold">৳{(userData?.daily_earnings || 0).toLocaleString('bn-BD')}</p>
                     <p className="text-xs opacity-80">আজকের আয়</p>
                </div>
                <div className="px-2">
                     <p className="text-2xl font-bold">লেভেল ১</p>
                     <p className="text-xs opacity-80">র‍্যাংক</p>
                </div>
             </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
            <Card onClick={handleCollectBonus} className="bg-green-500 text-white flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-green-600 transition-colors">
                <Gift className="w-8 h-8 mb-2"/>
                <p className="font-bold">দৈনিক বোনাস</p>
                <p className="text-sm opacity-90">৳৫০ পর্যন্ত</p>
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
                <EarningCard key={card.title} title={card.title} description={card.description} icon={card.icon} href={card.href} bgColor={card.bgColor} iconColor={card.iconColor}/>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
