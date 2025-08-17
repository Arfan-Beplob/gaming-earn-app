
'use client';

import { motion } from 'framer-motion';
import { Award, LogOut, Shield, Settings, LayoutDashboard, Menu, Users, Activity, Banknote, TrendingUp, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import React from 'react';
import { AppProvider, useAppContext } from '@/contexts/AppContext';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';


const navItems = [
    { href: '/admin/dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { href: '/admin/users', label: 'ব্যবহারকারীগণ', icon: Users },
    { href: '/admin/new-users', label: 'আজকের ব্যবহারকারী', icon: UserPlus },
    { href: '/admin/earnings', label: 'উপার্জন', icon: TrendingUp },
    { href: '/admin/tasks', label: 'কাজসমূহ', icon: Activity },
    { href: '/admin/withdrawals', label: 'উইথড্রল', icon: Banknote },
    { href: '/admin/settings', label: 'সেটিংস', icon: Settings },
]

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
    useAuthRedirect();
    const { loading } = useAppContext();
    const router = useRouter();
    const pathname = usePathname();
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    const handleLogout = () => {
        localStorage.removeItem('user');
        router.push('/login');
    };
    
    if (loading) {
        return (
             <div className="flex items-center justify-center min-h-screen bg-slate-100">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar for Desktop */}
            <aside className="w-64 bg-slate-900 text-slate-50 flex-col p-4 hidden md:flex">
                <div className="flex items-center gap-2 p-4 mb-4 border-b border-slate-700">
                    <Shield className="h-8 w-8 text-primary" />
                    <h1 className="text-xl font-bold">অ্যাডমিন প্যানেল</h1>
                </div>
                <nav className="flex-1 space-y-2">
                    {navItems.map((item) => (
                         <Link key={item.label} href={item.href} className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800",
                            pathname.startsWith(item.href) && "bg-primary text-slate-50"
                            )}>
                            <item.icon className="h-5 w-5" />
                            <span className="text-md">{item.label}</span>
                        </Link>
                    ))}
                </nav>
                <div className="mt-auto">
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800">
                        <LogOut className="h-5 w-5" />
                        <span className="text-md">লগ আউট</span>
                    </button>
                </div>
            </aside>
          
            <div className="flex-1 flex flex-col">
                {/* Header for Mobile */}
                <header className="md:hidden sticky top-0 bg-white/80 backdrop-blur-sm z-10 border-b">
                    <div className="container flex items-center justify-between h-20">
                         <div className="flex items-center gap-2">
                            <Shield className="h-7 w-7 text-primary" />
                            <h1 className="text-lg font-bold text-slate-800">অ্যাডমিন</h1>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                            <Menu className="h-6 w-6" />
                        </Button>
                    </div>
                </header>
    
                {/* Mobile Sidebar */}
                {isSidebarOpen && (
                     <div className="md:hidden fixed inset-0 bg-black/50 z-20" onClick={() => setIsSidebarOpen(false)}>
                        <aside className="w-64 bg-slate-900 text-slate-50 h-full flex flex-col p-4">
                            <div className="flex items-center gap-2 p-4 mb-4 border-b border-slate-700">
                                <Shield className="h-8 w-8 text-primary" />
                                <h1 className="text-xl font-bold">অ্যাডমিন প্যানেল</h1>
                            </div>
                            <nav className="flex-1 space-y-2">
                                {navItems.map((item) => (
                                    <Link key={item.label} href={item.href} onClick={() => setIsSidebarOpen(false)} className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800",
                                        pathname.startsWith(item.href) && "bg-primary text-slate-50"
                                        )}>
                                        <item.icon className="h-5 w-5" />
                                        <span className="text-md">{item.label}</span>
                                    </Link>
                                ))}
                            </nav>
                            <div className="mt-auto">
                                <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300 transition-all hover:text-slate-50 hover:bg-slate-800">
                                    <LogOut className="h-5 w-5" />
                                    <span className="text-md">লগ আউট</span>
                                </button>
                            </div>
                        </aside>
                     </div>
                )}
    
                <main className="flex-1">
                    <motion.div
                        key={pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="p-4 md:p-8"
                        >
                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
      );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    return (
        <AppProvider>
            <AdminLayoutContent>{children}</AdminLayoutContent>
        </AppProvider>
    )
}
