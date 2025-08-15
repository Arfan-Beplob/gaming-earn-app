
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
    // PRIORITY 1: Check for a local admin session first.
    // This is the most critical part of the logic.
    const localUserStr = localStorage.getItem('user');
    if (localUserStr) {
        try {
            const localUser = JSON.parse(localUserStr);
            if (localUser?.isAdmin) {
                setIsAuth(true); // Authorize the session immediately.
                if (isSplashScreen) {
                    // On splash, redirect to admin dashboard.
                    setTimeout(() => router.replace('/admin/dashboard'), 1500);
                } else if (!isAdminRoute && !['/login', '/register'].includes(pathname)) {
                    // If admin is on a non-admin page, redirect them.
                    router.replace('/admin/dashboard');
                }
                // IMPORTANT: Stop all further execution for admin.
                // This prevents the onAuthStateChanged listener from ever running for an admin session.
                return;
            }
        } catch (e) {
            // Malformed JSON, clear it and proceed as unauthenticated.
            localStorage.removeItem('user');
        }
    }
    
    // PRIORITY 2: If not an admin session, set up the Firebase Auth listener for regular users.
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
