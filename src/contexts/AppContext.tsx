
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';
import { usePathname } from 'next/navigation';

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
    const pathname = usePathname();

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
             // Don't set loading to false if we are on the splash screen
            if (pathname !== '/') {
                setLoading(false);
            }
        }
    }, [pathname]);

    useEffect(() => {
        // If we are on an auth page, no need to fetch data
        if (['/login', '/register', '/'].includes(pathname)) {
            setLoading(false);
            return;
        }

        if (!userId) {
            return;
        }

        setLoading(true);

        const userRef = ref(db, 'users/' + userId);
        const settingsRef = ref(db, 'settings');

        let userFetched = false;
        let settingsFetched = false;

        const checkLoadingDone = () => {
            if (userFetched && settingsFetched) {
                setLoading(false);
            }
        };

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
            userFetched = true;
            checkLoadingDone();
        }, (error) => {
            console.error("Firebase user data error:", error);
            userFetched = true;
            checkLoadingDone();
        });

        const unsubscribeSettings = onValue(settingsRef, (snapshot) => {
            if (snapshot.exists()) {
                setSettings(snapshot.val());
            }
            settingsFetched = true;
            checkLoadingDone();
        }, (error) => {
            console.error("Firebase settings data error:", error);
            settingsFetched = true;
            checkLoadingDone();
        });
        
        const timer = setTimeout(() => {
            if (loading) {
                 setLoading(false);
            }
        }, 5000); // 5 second timeout as a fallback

        return () => {
            unsubscribeUser();
            unsubscribeSettings();
            clearTimeout(timer);
        };
    }, [userId, pathname]);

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
