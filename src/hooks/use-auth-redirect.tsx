
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ref, get, child } from 'firebase/database';
import { db, auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export function useAuthRedirect(isSplashScreen = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const isAdminRoute = pathname.startsWith('/admin');

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const localUserStr = localStorage.getItem('user');
        let localUser = null;
        if(localUserStr) {
            try {
                localUser = JSON.parse(localUserStr);
            } catch (e) {
                 localStorage.removeItem('user');
            }
        }
        
        const isAuthPage = ['/login', '/register'].includes(pathname);

        // If it's the splash screen, just determine the route and navigate.
        if (isSplashScreen) {
            let targetPath = '/login';
            if (user && user.emailVerified) {
                targetPath = localUser?.isAdmin ? '/admin/dashboard' : '/dashboard';
            }
            // The splash screen component itself will handle the navigation after progress bar finishes
            // This hook just needs to signal that auth state is resolved.
             setTimeout(() => {
                router.replace(targetPath);
                setIsAuthReady(true);
            }, 1500); // Give splash screen time to animate
            return;
        }

        // --- Admin Check ---
        if (localUser?.isAdmin) {
             if (!isAdminRoute) {
                router.replace('/admin/dashboard');
             }
             setIsAuthReady(true);
             return; // Exit if admin is handled
        }
        
        if (isAdminRoute && !localUser?.isAdmin) {
            router.replace('/login');
            setIsAuthReady(true);
            return;
        }

        // --- Regular User Check ---
        if (user && user.emailVerified) {
             try {
                const dbRef = ref(db);
                const snapshot = await get(child(dbRef, `users/${user.uid}`));
                if (!snapshot.exists() || snapshot.val().status === 'Banned') {
                    throw new Error("User not found in DB or is banned.");
                }
                
                if (isAuthPage) {
                    router.replace('/dashboard');
                }
            } catch (e) {
                await auth.signOut();
                localStorage.removeItem('user');
                if (!isAuthPage) router.replace('/login');
            }
        } else {
            if (!isAuthPage && pathname !== '/') {
                router.replace('/login');
            }
        }
        setIsAuthReady(true);
    });

    return () => unsubscribe();
    
  }, [pathname, router, isSplashScreen]);

  return isAuthReady;
}
