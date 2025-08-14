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
        // Public routes
        if (['/login', '/register', '/'].includes(pathname)) {
            setIsAuth(true);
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
                throw new Error("No UID found");
            }

            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${localUser.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                 // Merge fresh data from DB with local data, just in case
                localStorage.setItem('user', JSON.stringify({ ...localUser, ...dbUser }));
                
                if (isAdminRoute && !dbUser.isAdmin) {
                    router.replace('/dashboard');
                    return;
                }
                if (!isAdminRoute && dbUser.isAdmin) {
                    router.replace('/admin/dashboard');
                    return;
                }
                setIsAuth(true);
            } else {
                 throw new Error("User not found in DB");
            }
        } catch (e) {
            console.error("Auth check failed:", e);
            localStorage.removeItem('user');
            router.replace('/login');
        }
    }
    checkAuth();
  }, [router, isAdminRoute, pathname]);

  // For protected routes, we return auth status. For public, we can just return true.
  if (['/login', '/register', '/'].includes(pathname)) {
    return true;
  }

  return isAuth;
}
