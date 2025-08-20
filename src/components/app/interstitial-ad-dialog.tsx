
'use client';

import { useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import AdPlaceholder from './ad-placeholder';

interface InterstitialAdDialogProps {
    isOpen: boolean;
    onAdComplete: () => void;
    adUnitId?: string;
}

export default function InterstitialAdDialog({ isOpen, onAdComplete, adUnitId }: InterstitialAdDialogProps) {
    
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isOpen) {
            // In a real app, you'd listen for the ad's close event.
            // Here, we'll simulate it with a timeout.
            timer = setTimeout(() => {
                onAdComplete();
            }, 2500); // Simulate a 2.5 second ad display
        }
        return () => clearTimeout(timer);
    }, [isOpen, onAdComplete]);


    return (
        <Dialog open={isOpen}>
            <DialogContent showCloseButton={false} className="p-0 border-none bg-transparent shadow-none max-w-lg w-full h-[80vh] flex flex-col items-center justify-center">
                <div className="bg-white p-4 rounded-lg shadow-2xl w-full h-full flex flex-col">
                    <DialogHeader className="text-right mb-2">
                         <p className="text-xs text-slate-400">বিজ্ঞাপনটি কিছুক্ষণের মধ্যে বন্ধ হবে...</p>
                    </DialogHeader>
                    <div className="flex-1 w-full h-full">
                        <AdPlaceholder adUnitId={adUnitId} type='interstitial' />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
