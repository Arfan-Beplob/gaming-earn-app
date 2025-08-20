
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Tv } from 'lucide-react';
import AdPlaceholder from './ad-placeholder';

interface WatchAdDialogProps {
    isOpen: boolean;
    onAdComplete: () => void;
    duration?: number;
    adUnitId?: string;
}

export default function WatchAdDialog({ isOpen, onAdComplete, duration = 5, adUnitId }: WatchAdDialogProps) {
    const [countdown, setCountdown] = useState(duration);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (isOpen) {
            setCountdown(duration);
            setProgress(0);
        }
    }, [isOpen, duration]);
    
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isOpen && countdown > 0) {
            timer = setTimeout(() => {
                setCountdown(prev => prev - 1);
                setProgress(prev => prev + (100 / duration));
            }, 1000);
        } else if (isOpen && countdown === 0) {
            onAdComplete();
        }
        return () => clearTimeout(timer);
    }, [isOpen, countdown, duration, onAdComplete]);


    return (
        <Dialog open={isOpen}>
            <DialogContent showCloseButton={false} className="max-w-sm text-center">
                <DialogHeader>
                    <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
                        <Tv className="w-10 h-10 text-primary" />
                    </div>
                    <DialogTitle className="text-2xl">বিজ্ঞাপন চলছে...</DialogTitle>
                    <DialogDescription>
                        পুরস্কার সংগ্রহ করতে অনুগ্রহ করে {duration} সেকেন্ড অপেক্ষা করুন।
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <AdPlaceholder adUnitId={adUnitId} type='rewarded' />
                    <Progress value={progress} />
                    <p className="text-4xl font-bold text-slate-700 font-mono">{countdown}</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// Add a new prop to DialogContent to hide the close button
declare module "@radix-ui/react-dialog" {
    interface DialogContentProps {
        showCloseButton?: boolean;
    }
}
