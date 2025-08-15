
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Edit, X } from 'lucide-react';
import type { User } from '@/lib/types';
import { useState } from 'react';

interface UserDetailsDialogProps {
  user: User | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (updatedUser: Partial<User>) => Promise<void>;
}

export function UserDetailsDialog({ user, isOpen, onOpenChange, onSave }: UserDetailsDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editableUser, setEditableUser] = useState<Partial<User> | null>(user);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state when user prop changes
  useState(() => {
    setEditableUser(user);
    setIsEditing(false);
  });
  
  const handleInputChange = (field: keyof User, value: string | number) => {
    if (editableUser) {
        setEditableUser({ ...editableUser, [field]: value });
    }
  };

  const handleSaveChanges = async () => {
    if (!editableUser) return;
    setIsSaving(true);
    await onSave(editableUser);
    setIsSaving(false);
    setIsEditing(false);
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) {
        setIsEditing(false);
      }
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>ব্যবহারকারীর বিবরণ</DialogTitle>
          <DialogDescription>
            {isEditing ? `${user.name}-এর তথ্য সম্পাদনা করুন।` : `${user.name}-এর বিস্তারিত তথ্য।`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {isEditing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">নাম</Label>
                <Input id="name" value={editableUser?.name || ''} onChange={(e) => handleInputChange('name', e.target.value)} disabled={isSaving} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="balance">ব্যালেন্স</Label>
                <Input id="balance" type="number" value={editableUser?.balance || 0} onChange={(e) => handleInputChange('balance', Number(e.target.value))} disabled={isSaving}/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">স্ট্যাটাস</Label>
                <Select value={editableUser?.status} onValueChange={(value: 'Active' | 'Banned') => handleInputChange('status', value)} disabled={isSaving}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="স্ট্যাটাস নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">সক্রিয়</SelectItem>
                    <SelectItem value="Banned">নিষিদ্ধ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">ইমেল, রেফারেল কোড ইত্যাদি পরিবর্তন করা যাবে না।</p>
            </>
          ) : (
            <>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">নাম</span>
                <span className="font-semibold">{user.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">ইমেল</span>
                <span className="font-semibold">{user.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">ব্যালেন্স</span>
                <span className="font-semibold">৳{(user.balance || 0).toLocaleString('bn-BD')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">দৈনিক উপার্জন</span>
                <span className="font-semibold">৳{(user.daily_earnings || 0).toLocaleString('bn-BD')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">রেফারেল কোড</span>
                <span className="font-mono">{user.referralCode || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">মোট রেফারেল</span>
                <span className="font-semibold">{user.referrals || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">স্ট্যাটাস</span>
                <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {user.status === 'Active' ? 'সক্রিয়' : 'নিষিদ্ধ'}
                </Badge>
              </div>
            </>
          )}
        </div>
        <DialogFooter className="sm:justify-between">
          {isEditing ? (
            <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>বাতিল</Button>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>বন্ধ করুন</Button>
          )}

          {isEditing ? (
            <Button onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              সেভ করুন
            </Button>
          ) : (
            <Button onClick={() => {
              setEditableUser(user);
              setIsEditing(true);
            }}>
              <Edit className="mr-2 h-4 w-4" />
              সম্পাদনা করুন
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
