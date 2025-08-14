'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthRedirect(isAdminRoute = false) {
  const router = useRouter();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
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
  }, [router, isAdminRoute]);

  return isAuth;
}
