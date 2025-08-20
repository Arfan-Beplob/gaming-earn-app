
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { db, messaging } from '@/lib/firebase';
import { usePathname } from 'next/navigation';
import { getToken } from 'firebase/messaging';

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

     const requestNotificationPermission = async (currentUserId: string) => {
        if (!messaging) return;
        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                const currentToken = await getToken(messaging, { vapidKey: 'BD2j1ApgxGfC31STeimk0Yj_g9y_s_dFzVqX2aZKlO_jY6S8f3H9z6N8vXW2gTjY1cZ3rR2iB4v6Q1kC7W4jY0U' });
                if (currentToken) {
                    const userRef = ref(db, `users/${currentUserId}/fcmToken`);
                    await update(userRef.parent!, { fcmToken: currentToken });
                } else {
                    console.log('No registration token available. Request permission to generate one.');
                }
            }
        } catch (error) {
            console.error('An error occurred while retrieving token. ', error);
        }
    };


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
             // Don't set loading to false if we are on an auth page, splash screen, or landing page
            if (!['/login', '/register', '/'].includes(pathname)) {
                 setLoading(false);
            }
        }
    }, [pathname]);

    useEffect(() => {
        // Data fetching should only happen when we have a userId
        if (!userId) {
            // If there's no user ID, we're not loading user-specific data.
            // We might be on public pages, so we stop the loading indicator.
             if (pathname !== '/') setLoading(false);
            return;
        }

        setLoading(true);
        requestNotificationPermission(userId);


        const userRef = ref(db, 'users/' + userId);
        const settingsRef = ref(db, 'settings');

        let userFetched = false;
        let settingsFetched = false;
        let initialDataLoaded = false;

        const checkLoadingDone = () => {
            if (userFetched && settingsFetched && !initialDataLoaded) {
                initialDataLoaded = true;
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
