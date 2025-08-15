
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Clock, CheckCircle, XCircle, Hash, User, Phone, Banknote, Calendar, MessageSquareWarning } from 'lucide-react';
import type { WithdrawalRequest, Transaction } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface WithdrawalDetailsDialogProps {
  request: WithdrawalRequest | Transaction | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function WithdrawalDetailsDialog({ request, isOpen, onOpenChange }: WithdrawalDetailsDialogProps) {
    const { toast } = useToast();

    const copyToClipboard = (text: string | undefined) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        toast({ title: 'কপি করা হয়েছে', description: 'লেনদেন আইডি কপি করা হয়েছে।' });
    };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>লেনদেনের বিবরণ</DialogTitle>
          <DialogDescription>আপনার উইথড্র অনুরোধের বিস্তারিত তথ্য।</DialogDescription>
        </DialogHeader>
        {request && (
          <div className="space-y-4 pt-4">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
              <span className="text-sm text-slate-500 flex items-center gap-2"><Hash className="w-4 h-4"/> লেনদেন আইডি</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-slate-700">{request.id}</span>
                <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyToClipboard(request.id)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {'userName' in request && request.userName && (
                <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500 flex items-center gap-2"><User className="w-4 h-4"/> ব্যবহারকারীর নাম</span>
                    <span className="font-semibold text-slate-800">{request.userName}</span>
                </div>
            )}

            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 flex items-center gap-2"><Phone className="w-4 h-4"/> পেমেন্ট বিবরণ</span>
               <span className="font-semibold text-slate-800">
                {request.accountNumber} 
                {'method' in request && ` (${request.method})`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 flex items-center gap-2"><Banknote className="w-4 h-4"/> পরিমাণ</span>
              <span className="font-bold text-lg text-red-600">৳{Math.abs(request.amount).toLocaleString('bn-BD')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 flex items-center gap-2"><Calendar className="w-4 h-4"/> তারিখ ও সময়</span>
              <span className="font-semibold text-slate-800 text-sm">
                {new Date(request.date).toLocaleString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4"/> স্ট্যাটাস</span>
              <Badge
                variant={request.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                className={`${
                  request.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                  : request.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                  : 'bg-red-100 text-red-700'
                }`}
              >
                {request.status}
              </Badge>
            </div>
            {request.status === 'ব্যর্থ' && request.failureReason && (
              <div className="pt-2">
                <h4 className="text-sm text-slate-500 flex items-center gap-2 mb-1">
                  <MessageSquareWarning className="w-4 h-4" /> ব্যর্থতার কারণ
                </h4>
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                  {request.failureReason}
                </div>
              </div>
            )}
          </div>
        )}
        <DialogFooter className="pt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>বন্ধ করুন</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
