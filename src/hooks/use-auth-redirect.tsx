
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
    if (localUserStr) {
        try {
            const localUser = JSON.parse(localUserStr);
            if (localUser?.isAdmin) {
                setIsAuth(true);
                if (pathname !== '/admin/dashboard' && isAdminRoute) {
                    router.replace('/admin/dashboard');
                }
                // For admin users, we don't need to check Firebase Auth state.
                // We trust the local session. This is the key change.
                return;
            }
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
    
    // This part now only runs for NON-ADMIN users.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const isAuthPage = ['/login', '/register'].includes(pathname);

        if (isSplashScreen) {
            const targetPath = (user && user.emailVerified) ? '/dashboard' : '/login';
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
