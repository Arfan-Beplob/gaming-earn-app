
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';

interface UserData {
    name: string;
    email: string;
    photoURL?: string;
    balance: number;
    daily_earnings: number;
    referrals?: number;
    referralCode?: string;
    last_bonus_collected_at?: string;
    transactions?: { [key: string]: any };
    completedOffers?: { [key: string]: boolean };
}

interface Settings {
    [key: string]: any;
}

interface AppContextType {
    userData: UserData | null;
    settings: Settings | null;
    loading: boolean;
    userId: string | null;
    isBonusCollected: boolean;
    setIsBonusCollected: (value: boolean) => void;
    isCollectingBonus: boolean;
    setIsCollectingBonus: (value: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [settings, setSettings] = useState<Settings | null>(null);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [isBonusCollected, setIsBonusCollected] = useState(false);
    const [isCollectingBonus, setIsCollectingBonus] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.uid) {
                    setUserId(user.uid);
                } else {
                     setLoading(false);
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
                setLoading(false);
            }
        } else {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!userId) return;

        setLoading(true);
        const userRef = ref(db, 'users/' + userId);
        const settingsRef = ref(db, 'settings');

        const unsubscribeUser = onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setUserData(data);
                if (data.last_bonus_collected_at) {
                    const lastCollectedDate = new Date(data.last_bonus_collected_at).toDateString();
                    const todayDate = new Date().toDateString();
                    if (lastCollectedDate === todayDate) {
                      setIsBonusCollected(true);
                    } else {
                      setIsBonusCollected(false);
                    }
                } else {
                    setIsBonusCollected(false);
                }
            }
            // Only stop loading when both fetches are potentially done
            if (settings !== null) setLoading(false);
        }, (error) => {
            console.error("Firebase user data error:", error);
            setLoading(false);
        });

        const unsubscribeSettings = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                setSettings(snapshot.val());
            }
             // Only stop loading when both fetches are potentially done
            if (userData !== null || !snapshot.exists()) setLoading(false);
        }, (error) => {
            console.error("Firebase settings data error:", error);
            setLoading(false);
        });

        // Initial check to prevent long loading time if one listener returns faster
        setTimeout(() => {
            if (loading) {
                 setLoading(false);
            }
        }, 3000);


        return () => {
            unsubscribeUser();
            unsubscribeSettings();
        };
    }, [userId]);

    const value = {
        userData,
        settings,
        loading,
        userId,
        isBonusCollected,
        setIsBonusCollected,
        isCollectingBonus,
        setIsCollectingBonus
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}
