
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Star } from "lucide-react";
import Link from 'next/link';
import { Skeleton } from "@/components/ui/skeleton";
import { useAppContext } from "@/contexts/AppContext";
import { allEarningCards } from "@/lib/tasks";

const EarningCard = ({ title, description, icon: Icon, href, bgColor, iconColor, reward, rating }: Omit<(typeof allEarningCards[0]), 'id'> & { reward?: string, rating?: number }) => (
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
                        {reward && <p className="text-sm font-semibold text-green-600">{reward}</p>}
                        {rating && (
                            <div className="flex items-center gap-1 text-sm text-amber-600">
                                <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                                <span>{rating}</span>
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
    const earningCards = settings?.tasks ? allEarningCards.filter(card => settings.tasks[card.id]?.enabled !== false) : allEarningCards;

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
                            reward={`প্রতি গেমে ৳${settings?.[card.id]?.reward || '5-25'}`}
                            rating={4.7}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
