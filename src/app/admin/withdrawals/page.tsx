
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, update, runTransaction, get } from 'firebase/database';
import { Loader2, Check, X, Clock, User, Phone, Calendar, Hash, Copy, MessageSquareWarning, Banknote } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface WithdrawalRequest {
    id: string;
    userId: string;
    userName: string;
    amount: number;
    method: string;
    accountNumber: string;
    date: string;
    status: 'অপেক্ষমান' | 'সম্পন্ন' | 'ব্যর্থ';
    failureReason?: string;
}

export default function AdminWithdrawalsPage() {
    const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isFailureDialogOpen, setIsFailureDialogOpen] = useState(false);
    const [failureReason, setFailureReason] = useState('');
    const { toast } = useToast();

    useEffect(() => {
        const requestsRef = ref(db, 'withdrawalRequests');
        const unsubscribe = onValue(requestsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const requestsList: WithdrawalRequest[] = Object.keys(data)
                    .map(key => ({ id: key, ...data[key] }))
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                setRequests(requestsList);
            } else {
                setRequests([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleOpenFailureDialog = (request: WithdrawalRequest) => {
        setSelectedRequest(request);
        setFailureReason('');
        setIsFailureDialogOpen(true);
    };

    const handleUpdateRequest = async (request: WithdrawalRequest, newStatus: 'সম্পন্ন' | 'ব্যর্থ', reason?: string) => {
        if (updatingId) return;
        setUpdatingId(request.id);

        try {
            const updates: { [key: string]: any } = {};
            updates[`/withdrawalRequests/${request.id}/status`] = newStatus;
            updates[`/users/${request.userId}/transactions/${request.id}/status`] = newStatus;

            if (newStatus === 'ব্যর্থ' && reason) {
                updates[`/withdrawalRequests/${request.id}/failureReason`] = reason;
                updates[`/users/${request.userId}/transactions/${request.id}/failureReason`] = reason;
            }
            
            await update(ref(db), updates);

            // If failed, refund the amount to user
            if (newStatus === 'ব্যর্থ') {
                const userRef = ref(db, `users/${request.userId}`);
                await runTransaction(userRef, (currentData) => {
                    if (currentData) {
                        currentData.balance = (currentData.balance || 0) + Math.abs(request.amount);
                    }
                    return currentData;
                });
            }

            toast({
                title: 'সফল',
                description: `অনুরোধটি "${newStatus}" হিসেবে আপডেট করা হয়েছে।`,
            });
        } catch (error) {
            console.error("Failed to update request:", error);
            toast({
                variant: 'destructive',
                title: 'ব্যর্থ',
                description: 'কিছু একটা সমস্যা হয়েছে।',
            });
        } finally {
            setUpdatingId(null);
            setIsFailureDialogOpen(false);
            setSelectedRequest(null);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'কপি করা হয়েছে' });
    };

    const RequestItem = ({ request }: { request: WithdrawalRequest }) => (
        <Card className="p-4 cursor-pointer hover:bg-slate-50" onClick={() => { setSelectedRequest(request); setIsDetailsOpen(true); }}>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="flex-1 space-y-2">
                     <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-bold text-lg text-slate-800">{request.userName}</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-slate-600">{request.accountNumber} ({request.method})</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-slate-500">
                           {new Date(request.date).toLocaleString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit'})}
                        </span>
                     </div>
                </div>
                <div className="flex-1 flex flex-col items-start sm:items-end gap-2">
                    <p className="font-bold text-2xl text-red-500">
                        ৳{Math.abs(request.amount).toLocaleString('bn-BD')}
                    </p>
                    {request.status === 'অপেক্ষমান' ? (
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={(e) => { e.stopPropagation(); handleOpenFailureDialog(request); }}
                                disabled={updatingId === request.id}
                            >
                                {updatingId === request.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <X />}
                                ব্যর্থ
                            </Button>
                            <Button
                                size="sm"
                                className="bg-green-500 hover:bg-green-600"
                                onClick={(e) => { e.stopPropagation(); handleUpdateRequest(request, 'সম্পন্ন'); }}
                                disabled={updatingId === request.id}
                            >
                                {updatingId === request.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check />}
                                সম্পন্ন
                            </Button>
                        </div>
                    ) : (
                         <Badge
                            className={
                                request.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }
                        >
                            {request.status}
                        </Badge>
                    )}
                </div>
            </div>
        </Card>
    );

    const filteredRequests = (status: WithdrawalRequest['status']) => 
        requests.filter(req => req.status === status);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">উইথড্রল অনুরোধ</h1>
                <p className="text-muted-foreground">ব্যবহারকারীদের টাকা তোলার অনুরোধ পরিচালনা করুন।</p>
            </div>
            
             <Card>
                <CardContent className="p-0">
                    <Tabs defaultValue="pending" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 rounded-t-lg rounded-b-none h-14">
                            <TabsTrigger value="pending" className="h-full rounded-b-none text-md">
                                অপেক্ষমান ({filteredRequests('অপেক্ষমান').length})
                            </TabsTrigger>
                            <TabsTrigger value="completed" className="h-full rounded-b-none text-md">
                                সম্পন্ন ({filteredRequests('সম্পন্ন').length})
                            </TabsTrigger>
                             <TabsTrigger value="failed" className="h-full rounded-b-none text-md">
                                ব্যর্থ ({filteredRequests('ব্যর্থ').length})
                            </TabsTrigger>
                        </TabsList>
                        <div className="p-4 md:p-6">
                            {isLoading ? (
                                <div className="flex items-center justify-center h-40">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : (
                                <>
                                    <TabsContent value="pending" className="space-y-4">
                                        {filteredRequests('অপেক্ষমান').length > 0 ? (
                                            filteredRequests('অপেক্ষমান').map(req => <RequestItem key={req.id} request={req} />)
                                        ) : (
                                            <p className="text-center text-slate-500 py-10">কোনো অপেক্ষমান অনুরোধ নেই।</p>
                                        )}
                                    </TabsContent>
                                    <TabsContent value="completed" className="space-y-4">
                                         {filteredRequests('সম্পন্ন').length > 0 ? (
                                            filteredRequests('সম্পন্ন').map(req => <RequestItem key={req.id} request={req} />)
                                        ) : (
                                            <p className="text-center text-slate-500 py-10">এখনো কোনো অনুরোধ সম্পন্ন হয়নি।</p>
                                        )}
                                    </TabsContent>
                                     <TabsContent value="failed" className="space-y-4">
                                         {filteredRequests('ব্যর্থ').length > 0 ? (
                                            filteredRequests('ব্যর্থ').map(req => <RequestItem key={req.id} request={req} />)
                                        ) : (
                                            <p className="text-center text-slate-500 py-10">কোনো ব্যর্থ অনুরোধ নেই।</p>
                                        )}
                                    </TabsContent>
                                </>
                            )}
                        </div>
                    </Tabs>
                </CardContent>
            </Card>

             <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>অনুরোধের বিবরণ</DialogTitle>
                        <DialogDescription>
                            {selectedRequest?.userName}-এর উইথড্র অনুরোধের বিস্তারিত তথ্য।
                        </DialogDescription>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-3 pt-4">
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><Hash className="w-4 h-4"/> লেনদেন আইডি</span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm text-slate-700">{selectedRequest.id}</span>
                                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyToClipboard(selectedRequest.id)}>
                                        <Copy className="h-4 w-4"/>
                                    </Button>
                                </div>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><User className="w-4 h-4"/> ব্যবহারকারীর নাম</span>
                                <span className="font-semibold text-slate-800">{selectedRequest.userName}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><Phone className="w-4 h-4"/> পেমেন্ট বিবরণ</span>
                                <span className="font-semibold text-slate-800">{selectedRequest.accountNumber} ({selectedRequest.method})</span>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><Banknote className="w-4 h-4"/> পরিমাণ</span>
                                <span className="font-bold text-lg text-red-600">৳{Math.abs(selectedRequest.amount).toLocaleString('bn-BD')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><Calendar className="w-4 h-4"/> তারিখ ও সময়</span>
                                <span className="font-semibold text-slate-800 text-sm">
                                    {new Date(selectedRequest.date).toLocaleString('bn-BD', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
                                </span>
                            </div>
                             <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4"/> স্ট্যাটাস</span>
                                <Badge variant={selectedRequest.status === 'সম্পন্ন' ? 'default' : 'secondary'}
                                    className={`${
                                        selectedRequest.status === 'সম্পন্ন' ? 'bg-green-100 text-green-700' 
                                        : selectedRequest.status === 'অপেক্ষমান' ? 'bg-amber-100 text-amber-700' 
                                        : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                    {selectedRequest.status}
                                </Badge>
                            </div>
                            {selectedRequest.status === 'ব্যর্থ' && selectedRequest.failureReason && (
                                <div className="pt-2">
                                    <h4 className="text-sm text-slate-500 flex items-center gap-2">
                                        <MessageSquareWarning className="w-4 h-4"/> ব্যর্থতার কারণ
                                    </h4>
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                                        {selectedRequest.failureReason}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter className="pt-6">
                        <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>বন্ধ করুন</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isFailureDialogOpen} onOpenChange={setIsFailureDialogOpen}>
                 <DialogContent>
                    <DialogHeader>
                        <DialogTitle>ব্যর্থতার কারণ উল্লেখ করুন</DialogTitle>
                        <DialogDescription>
                            ব্যবহারকারীকে জানানো হবে কেন তার উইথড্রল অনুরোধটি ব্যর্থ হয়েছে। এটি ব্যবহারকারীর আস্থা বাড়াতে সাহায্য করবে।
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-2">
                        <Label htmlFor="failure-reason">কারণ</Label>
                        <Textarea
                            id="failure-reason"
                            placeholder="যেমন: অ্যাকাউন্ট নম্বর ভুল।"
                            value={failureReason}
                            onChange={(e) => setFailureReason(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsFailureDialogOpen(false)}>বাতিল</Button>
                        <Button
                            variant="destructive"
                            onClick={() => selectedRequest && handleUpdateRequest(selectedRequest, 'ব্যর্থ', failureReason)}
                            disabled={!failureReason || updatingId !== null}
                        >
                             {updatingId ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                            ব্যর্থতা নিশ্চিত করুন
                        </Button>
                    </DialogFooter>
                 </DialogContent>
            </Dialog>
        </div>
    );
}

    