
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
    // Check for a local admin session first. This is a simple check and doesn't grant auth yet.
    // The real auth happens on the page itself or via the listener.
    const localUserStr = localStorage.getItem('user');
    if (localUserStr) {
        try {
            const localUser = JSON.parse(localUserStr);
            if (localUser?.isAdmin && isAdminRoute) {
                setIsAuth(true); // Tentatively authorize for admin routes.
                // If we are on an admin route with an admin session, don't let the auth listener redirect away.
                return;
            }
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
    
    // Set up the Firebase Auth listener for regular users.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const isAuthPage = ['/login', '/register'].includes(pathname);

        if (isSplashScreen) {
            const targetPath = (user && user.emailVerified) ? '/dashboard' : '/login';
            setTimeout(() => router.replace(targetPath), 1500);
            return;
        }

        if (user && user.emailVerified) {
            // User is logged in and verified.
             try {
                const dbRef = ref(db);
                const snapshot = await get(child(dbRef, `users/${user.uid}`));
                if (!snapshot.exists() || snapshot.val().status === 'Banned') {
                    throw new Error("User not found in DB or is banned.");
                }
                
                // User is valid.
                setIsAuth(true);
                if (isAuthPage) {
                    router.replace('/dashboard');
                } else if (isAdminRoute) {
                     // A regular user trying to access an admin route.
                    router.replace('/dashboard');
                }
                
            } catch (e) {
                console.error("Auth check failed, logging out:", e);
                await auth.signOut();
                localStorage.removeItem('user');
                setIsAuth(false);
                if (!isAuthPage) router.replace('/login');
            }

        } else {
            // User is not logged in or not verified.
            setIsAuth(false);
            if (!isAdminRoute && !isAuthPage) {
                router.replace('/login');
            }
        }
    });

    return () => unsubscribe();
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  return isAuth;
}
