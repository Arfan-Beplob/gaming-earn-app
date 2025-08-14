'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export function useAuthRedirect(isAdminRoute = false) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    // These are public routes that don't need authentication
    if (['/login', '/register', '/'].includes(pathname)) {
        setIsAuth(true); // Allow access
        return;
    }
    
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.replace('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (isAdminRoute && !user.isAdmin) {
        router.replace('/dashboard');
        return;
      }
      if (!isAdminRoute && user.isAdmin) {
        router.replace('/admin/dashboard');
        return;
      }
      setIsAuth(true);
    } catch (e) {
      localStorage.removeItem('user');
      router.replace('/login');
    }
  }, [router, isAdminRoute, pathname]);

  // For protected routes, we return auth status. For public, we can just return true.
  if (['/login', '/register', '/'].includes(pathname)) {
    return true;
  }

  return isAuth;
}
