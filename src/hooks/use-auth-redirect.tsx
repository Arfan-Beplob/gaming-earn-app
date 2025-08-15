
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ref, get, child } from 'firebase/database';
import { db } from '@/lib/firebase';

export function useAuthRedirect(isAdminRoute = false, isSplashScreen = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
        const userStr = localStorage.getItem('user');

        if (isSplashScreen) {
             if (!userStr) {
                setTimeout(() => router.replace('/login'), 2500); // Wait for splash animations
             } else {
                 try {
                    const localUser = JSON.parse(userStr);
                     if (localUser.uid) {
                        if (localUser.isAdmin === true) {
                           setTimeout(() => router.replace('/admin/dashboard'), 2500);
                        } else {
                           setTimeout(() => router.replace('/dashboard'), 2500);
                        }
                    } else {
                        setTimeout(() => router.replace('/login'), 2500);
                    }
                 } catch (e) {
                     setTimeout(() => router.replace('/login'), 2500);
                 }
             }
             // Don't set isAuth here for splash, let it finish.
             return;
        }

        // Handle public pages: /login, /register
        if (['/login', '/register'].includes(pathname)) {
            if (userStr) {
                try {
                    const localUser = JSON.parse(userStr);
                    if (localUser.uid) {
                       if (localUser.isAdmin === true) {
                           router.replace('/admin/dashboard');
                       } else {
                           router.replace('/dashboard');
                       }
                       return;
                    }
                } catch (e) { /* Ignore */ }
            }
            setIsAuth(true); 
            return;
        }

        // Handle protected routes
        if (!userStr) {
            router.replace('/login');
            return;
        }

        try {
            const localUser = JSON.parse(userStr);
            if (!localUser.uid) {
                throw new Error("No UID found in localStorage");
            }
            
            // Admin doesn't have a DB entry, so we trust localStorage for them.
            if (localUser.isAdmin) {
                if (isAdminRoute) {
                    setIsAuth(true);
                } else {
                    router.replace('/admin/dashboard');
                }
                return;
            }

            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${localUser.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                
                if (dbUser.status === 'Banned') {
                    throw new Error("User is banned. Logging out.");
                }

                // Update local storage with fresh data from DB
                localStorage.setItem('user', JSON.stringify({ uid: localUser.uid, ...dbUser }));
                
                const userIsAdmin = dbUser.isAdmin === true;

                if (isAdminRoute && !userIsAdmin) {
                    router.replace('/dashboard');
                    return;
                }
                if (!isAdminRoute && userIsAdmin) {
                    router.replace('/admin/dashboard');
                    return;
                }
                
                setIsAuth(true);
            } else {
                 throw new Error("User not found in DB. Logging out.");
            }
        } catch (e) {
            console.error("Auth check failed:", e);
            localStorage.removeItem('user');
            router.replace('/login');
        }
    }
    
    checkAuth();
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  return isAuth;
}
