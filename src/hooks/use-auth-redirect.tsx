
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
    
    // --- Admin Check ---
    if (localUserStr) {
        try {
            const localUser = JSON.parse(localUserStr);
            if (localUser?.isAdmin) {
                setIsAuth(true);
                // If this is an admin, and they are trying to access a non-admin route, redirect them.
                if (!isAdminRoute) {
                    router.replace('/admin/dashboard');
                }
                // Otherwise, they are an admin on an admin route, so we do nothing and exit the hook.
                return; 
            }
        } catch (e) {
            console.error("Failed to parse user from localStorage", e);
            localStorage.removeItem('user');
        }
    }
    
    // --- Regular User Check ---
    // This part now only runs for NON-ADMIN users.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const isAuthPage = ['/login', '/register'].includes(pathname);

        if (isSplashScreen) {
            const targetPath = (user && user.emailVerified) ? '/dashboard' : '/login';
            // A small delay to allow splash screen to be visible
            setTimeout(() => router.replace(targetPath), 1500); 
            return;
        }

        if (user && user.emailVerified) {
             try {
                const dbRef = ref(db);
                const snapshot = await get(child(dbRef, `users/${user.uid}`));
                if (!snapshot.exists() || snapshot.val().status === 'Banned') {
                    throw new Error("User not found in DB or is banned.");
                }
                
                setIsAuth(true);
                // If logged-in user tries to access auth pages or admin routes, redirect to user dashboard
                if (isAuthPage || isAdminRoute) {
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
            setIsAuth(false);
            // If not logged in, and not on an auth page, redirect to login
            if (!isAuthPage && !isAdminRoute) {
                router.replace('/login');
            }
        }
    });

    return () => unsubscribe();
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  return isAuth;
}
