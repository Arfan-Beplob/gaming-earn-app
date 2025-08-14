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
        // Public routes that don't need auth check
        if (['/login', '/register', '/'].includes(pathname)) {
            // If a logged-in user tries to access login/register, redirect them
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const localUser = JSON.parse(userStr);
                    if (localUser.isAdmin) {
                        router.replace('/admin/dashboard');
                    } else {
                        router.replace('/dashboard');
                    }
                } catch (e) {
                    // Ignore parsing errors, let them proceed
                }
            }
            setIsAuth(true); // Allow rendering of public page
            return;
        }

        // Protected routes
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
                 // Merge fresh data from DB with local data
                localStorage.setItem('user', JSON.stringify({ uid: localUser.uid, ...dbUser }));
                
                // Route protection logic
                if (isAdminRoute && !dbUser.isAdmin) {
                    // Non-admin trying to access admin route
                    router.replace('/dashboard');
                    return;
                }
                if (!isAdminRoute && dbUser.isAdmin) {
                    // Admin trying to access non-admin route
                    router.replace('/admin/dashboard');
                    return;
                }
                // Correct user in correct route type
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

  // For protected routes, rendering depends on isAuth state.
  // For public routes, we can always return true to prevent loading spinners.
  if (['/login', '/register', '/'].includes(pathname)) {
    return true;
  }

  return isAuth;
}
