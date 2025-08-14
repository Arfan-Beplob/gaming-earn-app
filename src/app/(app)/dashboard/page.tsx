
'use client';

export const dynamic = 'force-dynamic';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CircleDollarSign, Gift, Puzzle, RotateCw, ShoppingCart, Users, BrainCircuit, Check, CheckCircle } from "lucide-react";
import Link from 'next/link';
import { useEffect, useState } from "react";
import { ref, onValue, runTransaction, push } from "firebase/database";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

const earningCards = [
    { title: "স্পিন হুইল", icon: RotateCw, href: "/tasks/spin", bgColor: "bg-teal-500/10", iconColor: "text-teal-500" },
    { title: "ম্যাথ কুইজ", icon: Puzzle, href: "/tasks/math", bgColor: "bg-blue-500/10", iconColor: "text-blue-500" },
    { title: "স্ক্র্যাচ কার্ড", icon: Gift, href: "/tasks/scratch", bgColor: "bg-rose-500/10", iconColor: "text-rose-500" },
    { title: "মেমরি ম্যাচ", icon: BrainCircuit, href: "/tasks/memory-match", bgColor: "bg-pink-500/10", iconColor: "text-pink-500" },
    { title: "রেফার করুন", icon: Users, href: "/refer", bgColor: "bg-indigo-500/10", iconColor: "text-indigo-500" },
    { title: "ভিডিও দেখুন", icon: CircleDollarSign, href: "/tasks/video", bgColor: "bg-sky-500/10", iconColor: "text-sky-500" },
    { title: "অন্যান্য", icon: ShoppingCart, href: "/tasks/offers", bgColor: "bg-amber-500/10", iconColor: "text-amber-500" },
]

const EarningCard = ({ title, icon: Icon, href, bgColor, iconColor }: (typeof earningCards[0])) => (
    <Link href={href} className="block">
        <Card className="group hover:border-primary transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-3">
                <div className={`p-4 rounded-full ${bgColor}`}>
                    <Icon className={`w-8 h-8 ${iconColor}`} />
                </div>
                <p className="font-semibold text-slate-700">{title}</p>
            </CardContent>
        </Card>
    </Link>
)

interface UserData {
    balance: number;
    daily_earnings: number;
    last_bonus_collected_at?: string;
}

export default function DashboardPage() {
  const [userData, setUserData] = useState<UserData>({ balance: 0, daily_earnings: 0 });
  const [userId, setUserId] = useState<string | null>(null);
  const [bonusCollected, setBonusCollected] = useState(false);
  const [isCollecting, setIsCollecting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.uid) {
          setUserId(user.uid);
          const userRef = ref(db, 'users/' + user.uid);
          const unsubscribe = onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.val();
              setUserData({
                balance: data.balance || 0,
                daily_earnings: data.daily_earnings || 0,
                last_bonus_collected_at: data.last_bonus_collected_at,
              });
              
              if (data.last_bonus_collected_at) {
                const lastCollectedDate = new Date(data.last_bonus_collected_at).toDateString();
                const todayDate = new Date().toDateString();
                if (lastCollectedDate === todayDate) {
                  setBonusCollected(true);
                }
              }
            }
          });
          return () => unsubscribe();
        }
      } catch (e) {
        console.error("Failed to fetch user data from Firebase", e);
      }
    }
  }, []);

  const handleCollectBonus = () => {
    if (!userId || bonusCollected || isCollecting) return;
    
    setIsCollecting(true);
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
        setBonusCollected(true);
        setIsCollecting(false);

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
        setIsCollecting(false);
        toast({
            variant: "destructive",
            title: "ব্যর্থ",
            description: "বোনাস সংগ্রহ করা যায়নি। আবার চেষ্টা করুন।",
        })
    })
  };

  return (
    <div className="space-y-6">
      <Link href="/wallet">
        <Card className="bg-gradient-to-r from-primary to-teal-500 text-primary-foreground cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 flex justify-between items-center">
              <div>
                  <p className="text-lg">আমার উপার্জন</p>
                  <p className="text-4xl font-bold">৳{userData.balance.toLocaleString('bn-BD')}</p>
              </div>
              <div>
                  <p className="text-md">আজকের উপার্জন</p>
                  <p className="text-2xl font-bold text-right">৳{userData.daily_earnings.toLocaleString('bn-BD')}</p>
              </div>
          </CardContent>
        </Card>
      </Link>
      
      <Card>
        <CardContent className="p-4 flex justify-between items-center">
            <div>
                <h3 className="font-bold text-lg text-slate-800">ডেইলি বোনাস</h3>
                <p className="text-sm text-slate-500">
                    {bonusCollected ? 'আপনি আজকের বোনাস সংগ্রহ করেছেন' : 'প্রতিদিন আপনার বোনাস সংগ্রহ করুন'}
                </p>
            </div>
            <Button onClick={handleCollectBonus} disabled={bonusCollected || isCollecting}>
                 {bonusCollected ? (
                    <>
                        সংগৃহীত
                        <Check className="ml-2 h-4 w-4" />
                    </>
                ) : (
                    <>
                        {isCollecting ? 'সংগ্রহ হচ্ছে...' : 'সংগ্রহ করুন'}
                        {!isCollecting && <ArrowRight className="ml-2 h-4 w-4" />}
                    </>
                )}
            </Button>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4">উপার্জন করুন</h2>
        <div className="grid grid-cols-3 gap-4">
          {earningCards.map((card) => (
            <EarningCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </div>
  );
}
