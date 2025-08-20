
'use client';

import { cn } from "@/lib/utils";

interface AdPlaceholderProps {
    type: 'banner' | 'interstitial' | 'rewarded';
    className?: string;
    adUnitId?: string; // We'll use this later to inject real ads
}

export default function AdPlaceholder({ type, className, adUnitId }: AdPlaceholderProps) {
    const baseClasses = "bg-slate-200/80 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-500 rounded-md";

    const typeClasses = {
        banner: "h-14",
        interstitial: "w-full h-full",
        rewarded: "w-full aspect-video",
    };
    
    const textMap = {
        banner: "Banner Ad",
        interstitial: "Interstitial Ad",
        rewarded: "Rewarded Ad"
    }

    // In a real scenario, you'd use a useEffect hook here to inject the ad script
    // based on the adUnitId. For now, we'll just display the placeholder.

    if (!adUnitId) {
        return (
             <div className={cn(baseClasses, typeClasses[type], "bg-slate-100", className)}>
                <span className="text-xs text-slate-400">{textMap[type]} (No Ad Unit ID)</span>
            </div>
        )
    }

    return (
        <div className={cn(baseClasses, typeClasses[type], className)}>
            <span className="font-bold text-sm">{textMap[type]} Placeholder</span>
        </div>
    );
}
