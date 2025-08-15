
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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const localUserStr = localStorage.getItem('user');
        let localUser = null;
        if(localUserStr) {
            try {
                localUser = JSON.parse(localUserStr);
            } catch (e) { /* ignore */ }
        }

        if (isSplashScreen) {
            if (user && user.emailVerified) {
                if (localUser?.isAdmin) {
                    setTimeout(() => router.replace('/admin/dashboard'), 2500);
                } else {
                    setTimeout(() => router.replace('/dashboard'), 2500);
                }
            } else {
                 setTimeout(() => router.replace('/login'), 2500);
            }
             // Don't set isAuth here for splash, let it finish.
             return;
        }

         // Handle public pages: /login, /register
        if (['/login', '/register'].includes(pathname)) {
            if (user && user.emailVerified) {
                if (localUser?.isAdmin) {
                    router.replace('/admin/dashboard');
                } else {
                    router.replace('/dashboard');
                }
                return;
            }
            setIsAuth(true); 
            return;
        }

        // Handle protected routes
        if (!user || !user.emailVerified) {
            router.replace('/login');
            return;
        }

        try {
            // Handle Admin
            if (localUser?.isAdmin) {
                if (isAdminRoute) {
                    setIsAuth(true);
                } else {
                    router.replace('/admin/dashboard');
                }
                return;
            }
            
            // Handle regular user
            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${user.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                
                if (dbUser.status === 'Banned') {
                    throw new Error("User is banned. Logging out.");
                }

                localStorage.setItem('user', JSON.stringify({ uid: user.uid, ...dbUser }));
                
                if (isAdminRoute) { // A non-admin user trying to access admin routes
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

    return () => unsubscribe();
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  return isAuth;
}
