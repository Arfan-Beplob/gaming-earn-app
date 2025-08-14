
'use client';

import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { motion } from 'framer-motion';
import { Award, LogOut, Shield, Settings } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/admin/dashboard', label: 'ড্যাশবোর্ড', icon: Shield },
    { href: '/admin/settings', label: 'সেটিংস', icon: Settings },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = useAuthRedirect(true);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!isAuth) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen">
        <aside className="w-64 bg-slate-900 text-slate-50 flex flex-col p-4">
            <div className="flex items-center gap-2 p-4 border-b border-slate-700">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-xl font-bold font-headline">অ্যাডমিন প্যানেল</h1>
            </div>
            <nav className="flex-1 mt-6 space-y-2">
                {navItems.map((item) => (
                     <Link key={item.label} href={item.href} className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800",
                        pathname === item.href && "bg-slate-800 text-slate-50"
                        )}>
                        <item.icon className="h-4 w-4" />
                        {item.label}
                    </Link>
                ))}
            </nav>
            <div className="mt-auto">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800">
                    <LogOut className="h-4 w-4" />
                    <span>লগ আউট</span>
                </button>
            </div>
        </aside>
      <main className="flex-1 bg-background">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="p-8"
            >
            {children}
        </motion.div>
      </main>
    </div>
  );
}
