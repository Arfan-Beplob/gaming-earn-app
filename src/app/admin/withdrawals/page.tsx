
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { ref, onValue, update, runTransaction } from 'firebase/database';
import { Loader2, Check, X, Clock, User, Phone, Calendar, Banknote, Search } from 'lucide-react';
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
import type { WithdrawalRequest } from '@/lib/types';
import { WithdrawalDetailsDialog } from '@/components/admin/withdrawal-details-dialog';
import { Input } from '@/components/ui/input';


export default function AdminWithdrawalsPage() {
    const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isFailureDialogOpen, setIsFailureDialogOpen] = useState(false);
    const [failureReason, setFailureReason] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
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
    
    const filteredRequests = useMemo(() => {
        if (!searchTerm) return requests;
        return requests.filter(req => 
            (req.userName && req.userName.toLowerCase().includes(searchTerm.toLowerCase())) || 
            (req.accountNumber && req.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [requests, searchTerm]);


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
                const amountInTaka = Math.abs(request.amount);
                const amountInCoins = amountInTaka * 100;

                const userRef = ref(db, `users/${request.userId}`);
                await runTransaction(userRef, (currentData) => {
                    if (currentData) {
                        currentData.balance = (currentData.balance || 0) + amountInCoins;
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
    
    const openDetailsDialog = (request: WithdrawalRequest) => {
        setSelectedRequest(request);
        setIsDetailsOpen(true);
    };

    const RequestItem = ({ request }: { request: WithdrawalRequest }) => (
        <Card className="p-4 cursor-pointer hover:bg-slate-50" onClick={() => openDetailsDialog(request)}>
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

    const getFilteredRequestsByStatus = (status: WithdrawalRequest['status']) => 
        filteredRequests.filter(req => req.status === status);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">উইথড্রল অনুরোধ</h1>
                <p className="text-muted-foreground">ব্যবহারকারীদের টাকা তোলার অনুরোধ পরিচালনা করুন।</p>
            </div>
            
             <Card>
                <CardHeader>
                     <CardTitle>উইথড্রল অনুরোধের তালিকা</CardTitle>
                     <CardDescription>ব্যবহারকারীর নাম বা অ্যাকাউন্ট নম্বর দিয়ে অনুরোধ খুঁজুন।</CardDescription>
                     <div className="relative pt-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="নাম বা অ্যাকাউন্ট নম্বর দিয়ে খুঁজুন..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Tabs defaultValue="pending" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 rounded-t-lg rounded-b-none h-14">
                            <TabsTrigger value="pending" className="h-full rounded-b-none text-md">
                                অপেক্ষমান ({getFilteredRequestsByStatus('অপেক্ষমান').length})
                            </TabsTrigger>
                            <TabsTrigger value="completed" className="h-full rounded-b-none text-md">
                                সম্পন্ন ({getFilteredRequestsByStatus('সম্পন্ন').length})
                            </TabsTrigger>
                             <TabsTrigger value="failed" className="h-full rounded-b-none text-md">
                                ব্যর্থ ({getFilteredRequestsByStatus('ব্যর্থ').length})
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
                                        {getFilteredRequestsByStatus('অপেক্ষমান').length > 0 ? (
                                            getFilteredRequestsByStatus('অপেক্ষমান').map(req => <RequestItem key={req.id} request={req} />)
                                        ) : (
                                            <p className="text-center text-slate-500 py-10">কোনো অপেক্ষমান অনুরোধ নেই।</p>
                                        )}
                                    </TabsContent>
                                    <TabsContent value="completed" className="space-y-4">
                                         {getFilteredRequestsByStatus('সম্পন্ন').length > 0 ? (
                                            getFilteredRequestsByStatus('সম্পন্ন').map(req => <RequestItem key={req.id} request={req} />)
                                        ) : (
                                            <p className="text-center text-slate-500 py-10">এখনো কোনো অনুরোধ সম্পন্ন হয়নি।</p>
                                        )}
                                    </TabsContent>
                                     <TabsContent value="failed" className="space-y-4">
                                         {getFilteredRequestsByStatus('ব্যর্থ').length > 0 ? (
                                            getFilteredRequestsByStatus('ব্যর্থ').map(req => <RequestItem key={req.id} request={req} />)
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

            <WithdrawalDetailsDialog 
                request={selectedRequest}
                isOpen={isDetailsOpen}
                onOpenChange={setIsDetailsOpen}
            />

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
