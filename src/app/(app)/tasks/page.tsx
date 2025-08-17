
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Star, Coins } from "lucide-react";
import Link from 'next/link';
import { Skeleton } from "@/components/ui/skeleton";
import { useAppContext } from "@/contexts/AppContext";
import { allEarningCards } from "@/lib/tasks";
import { useMemo } from "react";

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
                        {reward && <p className="text-sm font-semibold text-green-600 flex items-center gap-1"><Coins className="w-4 h-4 text-yellow-500"/> {reward}</p>}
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

export default function TasksPage() {
    const { settings, loading } = useAppContext();
    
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

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">সকল গেমস</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {loading ? (
                    Array.from({ length: 8 }).map((_, index) => (
                        <Card key={index}>
                            <CardContent className="p-4 flex items-center gap-4">
                                <Skeleton className="h-14 w-14 rounded-lg" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </div>
                                <Skeleton className="h-6 w-6 rounded-full" />
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    earningCards.map((card) => (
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
    );
}
