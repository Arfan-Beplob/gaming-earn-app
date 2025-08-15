
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ref, get, child } from 'firebase/database';
import { db, auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export function useAuthRedirect(isAdminRoute = false, isSplashScreen = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const localUserStr = localStorage.getItem('user');
    let localUser = null;
    if(localUserStr) {
        try {
            localUser = JSON.parse(localUserStr);
        } catch (e) { /* ignore */ }
    }
    
    // Handle admin check from local storage first for immediate redirection
    if (localUser?.isAdmin) {
        if (isSplashScreen) {
            setTimeout(() => router.replace('/admin/dashboard'), 2500);
        } else if (isAdminRoute) {
            setIsAuth(true);
        } else if (!['/login', '/register'].includes(pathname)) {
            router.replace('/admin/dashboard');
        } else {
             setIsAuth(true); // Allow staying on login/register if admin is somehow there
        }
        return; // Stop further checks for admin
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (isSplashScreen) {
            if (user && user.emailVerified) {
                // Already handled admin case above
                 setTimeout(() => router.replace('/dashboard'), 2500);
            } else {
                 setTimeout(() => router.replace('/login'), 2500);
            }
             return;
        }

        if (['/login', '/register'].includes(pathname)) {
            if (user && user.emailVerified) {
                router.replace('/dashboard');
                return;
            }
            setIsAuth(true); 
            return;
        }

        if (!user || !user.emailVerified) {
            router.replace('/login');
            return;
        }

        try {
            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${user.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                
                if (dbUser.status === 'Banned') {
                    throw new Error("User is banned. Logging out.");
                }

                localStorage.setItem('user', JSON.stringify({ uid: user.uid, ...dbUser }));
                
                if (isAdminRoute) {
                    router.replace('/dashboard');
                    return;
                }
                
                setIsAuth(true);
            } else {
                 throw new Error("User not found in DB. Logging out.");
            }
        } catch (e) {
            console.error("Auth check failed:", e);
            await auth.signOut();
            localStorage.removeItem('user');
            router.replace('/login');
        }
    });

    return () => {
        if (typeof unsubscribe === 'function') {
            unsubscribe();
        }
    };
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  return isAuth;
}
