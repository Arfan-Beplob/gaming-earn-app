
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
    
    // Most important check: If the user is an admin according to localStorage, trust it.
    // This prevents the onAuthStateChanged from redirecting the admin to /login
    // because the admin account doesn't exist in Firebase Auth.
    if (localUser?.isAdmin) {
        if (isSplashScreen) {
            setTimeout(() => router.replace('/admin/dashboard'), 2500);
            return; // Stop further execution
        }
        if (isAdminRoute) {
            setIsAuth(true); // Already on an admin route, allow access
        } else {
             // If admin is on a non-admin app page, redirect to their dashboard
            if (!['/login', '/register'].includes(pathname)) {
                router.replace('/admin/dashboard');
            } else {
                setIsAuth(true); // Allow staying on login/register if needed
            }
        }
        return; // Stop further checks for admin
    }


    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (isSplashScreen) {
            // Admin case is handled above. This is only for regular users.
            if (user && user.emailVerified) {
                 setTimeout(() => router.replace('/dashboard'), 2500);
            } else {
                 setTimeout(() => router.replace('/login'), 2500);
            }
             return;
        }

        if (['/login', '/register'].includes(pathname)) {
            if (user && user.emailVerified) {
                // Should not be an admin because that case is handled above.
                router.replace('/dashboard');
                return;
            }
            setIsAuth(true); 
            return;
        }

        // For all other protected routes
        if (!user) {
            router.replace('/login');
            return;
        }
        
        if (!user.emailVerified) {
             console.log("Email not verified, redirecting to login.");
             // To prevent redirect loop if toast shows up, we can also just do nothing
             // and let the login page show the error. But redirect is safer.
             await auth.signOut();
             localStorage.removeItem('user');
             router.replace('/login');
             return
        }

        // If user is logged in via Firebase Auth, verify their data in RTDB
        try {
            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${user.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                
                if (dbUser.isAdmin) {
                    // This is a user who is also an admin. This case is unlikely with the current flow
                    // but good to handle. Log them out from user flow and let them log in as admin.
                    await auth.signOut();
                    localStorage.removeItem('user');
                    router.replace('/login');
                    return;
                }
                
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
