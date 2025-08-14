'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ref, get, child } from 'firebase/database';
import { db } from '@/lib/firebase';

export function useAuthRedirect(isAdminRoute = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
        if (['/login', '/register', '/'].includes(pathname)) {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const localUser = JSON.parse(userStr);
                    if (localUser.uid) {
                       if (localUser.isAdmin === true) {
                           router.replace('/admin/dashboard');
                       } else {
                           router.replace('/dashboard');
                       }
                       // Don't set isAuth(true) here, let the redirect happen.
                       return;
                    }
                } catch (e) {
                    // Ignore parsing errors, let them proceed to the public page
                }
            }
            setIsAuth(true); // Allow rendering of public page
            return;
        }

        const userStr = localStorage.getItem('user');
        if (!userStr) {
            router.replace('/login');
            return;
        }

        try {
            const localUser = JSON.parse(userStr);
            if (!localUser.uid) {
                throw new Error("No UID found in localStorage");
            }

            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${localUser.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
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
  }, [router, isAdminRoute, pathname]);

  if (['/login', '/register', '/'].includes(pathname)) {
    return true;
  }

  return isAuth;
}
