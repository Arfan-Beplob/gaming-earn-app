
'use client';

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface AdPlaceholderProps {
    type: 'banner' | 'interstitial' | 'rewarded';
    className?: string;
    adUnitId?: string; // We'll use this later to inject real ads
    key?: string; // To force re-render
}

export default function AdPlaceholder({ type, className, adUnitId, key }: AdPlaceholderProps) {
    const [viewId, setViewId] = useState(Date.now());
    
    useEffect(() => {
        // This will create a new "view" everytime the component's key changes
        setViewId(Date.now());
    }, [key]);

    const baseClasses = "bg-slate-200/80 border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-500 rounded-md w-full h-full";

    const textMap = {
        banner: "Banner Ad",
        interstitial: "Interstitial Ad",
        rewarded: "Rewarded Ad"
    }

    // In a real scenario, you'd use a useEffect hook here to inject the ad script
    // based on the adUnitId. For now, we'll just display the placeholder.

    const adContent = (
         <div className="flex flex-col items-center justify-center gap-1 text-center p-2">
            <span className="font-bold text-sm">{textMap[type]} Placeholder</span>
            {type === 'banner' && <span className="text-xs text-slate-400">View ID: {viewId}</span>}
         </div>
    )

    if (!adUnitId) {
        return (
             <div className={cn(baseClasses, "bg-slate-100", className)}>
                <span className="text-xs text-slate-400">{textMap[type]} (No Ad Unit ID)</span>
            </div>
        )
    }

    return (
        <div className={cn(baseClasses, className)}>
           {adContent}
        </div>
    );
}
