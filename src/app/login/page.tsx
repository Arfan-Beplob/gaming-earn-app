import { LoginForm } from '@/components/auth/login-form';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
       <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-white to-white -z-10"></div>
      <Suspense fallback={<div>লোড হচ্ছে...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
