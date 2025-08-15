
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
    // This function runs on every route change.

    // PRIORITY 1: Check for a local admin session.
    const localUserStr = localStorage.getItem('user');
    let localUser = null;
    if (localUserStr) {
        try {
            localUser = JSON.parse(localUserStr);
        } catch (e) { /* ignore malformed JSON */ }
    }

    // If local storage has an admin user, trust it and stop further checks.
    // This is the key to preventing the auth listener from overriding the admin session.
    if (localUser?.isAdmin) {
        setIsAuth(true); // Authorize the session.
        if (isSplashScreen) {
            // On splash, redirect to admin dashboard.
            setTimeout(() => router.replace('/admin/dashboard'), 1500);
        } else if (!isAdminRoute && !['/login', '/register'].includes(pathname)) {
            // If admin is on a non-admin page, redirect them.
            router.replace('/admin/dashboard');
        }
        return; // IMPORTANT: Stop execution to prevent auth listener from running.
    }
    
    // PRIORITY 2: If not an admin session, set up the Firebase Auth listener.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        const isAuthPage = ['/login', '/register'].includes(pathname);

        if (isSplashScreen) {
            // On splash, redirect based on regular user auth state.
            const targetPath = (user && user.emailVerified) ? '/dashboard' : '/login';
            setTimeout(() => router.replace(targetPath), 1500);
            return;
        }

        if (user && user.emailVerified) {
            // User is logged in and verified.
             try {
                const dbRef = ref(db);
                const snapshot = await get(child(dbRef, `users/${user.uid}`));
                if (!snapshot.exists() || snapshot.val().status === 'Banned') {
                    throw new Error("User not found in DB or is banned.");
                }
                
                // User is valid.
                setIsAuth(true);
                if (isAuthPage) {
                    router.replace('/dashboard'); // If on login/register, redirect to dashboard.
                } else if (isAdminRoute) {
                    router.replace('/dashboard'); // If a regular user tries to access admin route.
                }
                // Otherwise, let them stay on the page they are on.
                
            } catch (e) {
                console.error("Auth check failed, logging out:", e);
                await auth.signOut();
                localStorage.removeItem('user');
                setIsAuth(false);
                if (!isAuthPage) router.replace('/login');
            }

        } else {
            // User is not logged in or not verified.
            setIsAuth(false);
            if (!isAuthPage) {
                router.replace('/login'); // If on a protected route, redirect to login.
            }
             // On login/register page, we can just stay there.
        }
    });

    return () => {
        if (typeof unsubscribe === 'function') {
            unsubscribe();
        }
    };
    
  }, [router, isAdminRoute, pathname, isSplashScreen]);

  // isAuth is mainly for rendering children components, the redirection logic handles the routing.
  // We can initially set it to false and let the useEffect handle the correct state.
  // For protected routes, it's better to show a loader until auth state is confirmed.
  // The layout already does this, so returning isAuth is fine.
  return isAuth;
}
