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
        // Handle public pages: /, /login, /register
        if (['/login', '/register', '/'].includes(pathname)) {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const localUser = JSON.parse(userStr);
                    if (localUser.uid) {
                       // If user is already logged in, redirect them away from public pages
                       if (localUser.isAdmin === true) {
                           router.replace('/admin/dashboard');
                       } else {
                           router.replace('/dashboard');
                       }
                       // Let the redirect happen, don't set isAuth(true) yet.
                       return;
                    }
                } catch (e) {
                    // Ignore parsing errors, user will stay on public page
                }
            }
            // If no user in storage, it's safe to render the public page
            setIsAuth(true); 
            return;
        }

        // Handle protected routes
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
            
            // For admin, the user data might not be in the DB
            if (localUser.isAdmin) {
                if (isAdminRoute) {
                    setIsAuth(true); // Authorize admin for admin routes
                } else {
                    router.replace('/admin/dashboard'); // Redirect admin from user routes
                }
                return;
            }

            const dbRef = ref(db);
            const snapshot = await get(child(dbRef, `users/${localUser.uid}`));

            if (snapshot.exists()) {
                const dbUser = snapshot.val();
                // Persist the latest user data to localStorage
                localStorage.setItem('user', JSON.stringify({ uid: localUser.uid, ...dbUser }));
                
                const userIsAdmin = dbUser.isAdmin === true;

                if (isAdminRoute && !userIsAdmin) {
                    // Trying to access admin route as a normal user
                    router.replace('/dashboard');
                    return;
                }
                if (!isAdminRoute && userIsAdmin) {
                     // Trying to access normal user route as an admin
                    router.replace('/admin/dashboard');
                    return;
                }
                
                // If all checks pass, authorize rendering
                setIsAuth(true);
            } else {
                 // User is in localStorage but not in DB. This is an invalid state.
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

  // For public routes, we can authorize rendering immediately if no redirect is happening
  if (['/login', '/register', '/'].includes(pathname)) {
    return true;
  }

  // For protected routes, rendering depends on the async auth check
  return isAuth;
}
