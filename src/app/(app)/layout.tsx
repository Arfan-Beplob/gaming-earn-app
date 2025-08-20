
'use client';

import { motion } from 'framer-motion';
import { Home, History, Wallet, User, Gamepad2, TrendingUp, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppHeader } from '@/components/app/app-header';
import { cn } from '@/lib/utils';
import { AppProvider, useAppContext } from '@/contexts/AppContext';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import AdPlaceholder from '@/components/app/ad-placeholder';

const BottomNavItem = ({ href, icon: Icon, label, isActive }: { href: string; icon: React.ElementType; label: string; isActive: boolean }) => (
    <Link href={href} className="flex flex-col items-center gap-1 text-center w-16">
        <div className={cn("p-2 rounded-full transition-colors", isActive ? "bg-primary/10" : "bg-transparent")}>
            <Icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-slate-500")} />
        </div>
        <span className={cn("text-xs font-medium", isActive ? "text-primary" : "text-slate-500")}>{label}</span>
    </Link>
);

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  useAuthRedirect();
  const { loading, settings } = useAppContext();
  const pathname = usePathname();
  
  const adsEnabled = settings?.ads?.enabled !== false;
  const adUnits = settings?.ads?.adUnits;
  
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AppHeader />
       {adsEnabled && <div className="sticky top-[80px] z-30 p-2 bg-slate-100"><AdPlaceholder key={`top-${pathname}`} adUnitId={adUnits?.bannerTop} type='banner' className='h-14' /></div>}
      <main className="flex-1 overflow-y-auto pb-24">
        <motion.div
          className="container py-6"
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {children}
        </motion.div>
      </main>
      <footer className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)] border-t">
        {adsEnabled && <div className="p-2 bg-slate-100"><AdPlaceholder key={`bottom-${pathname}`} adUnitId={adUnits?.bannerBottom} type='banner' className='h-14' /></div>}
        <nav className="container flex justify-around items-center h-20">
          <BottomNavItem href="/dashboard" label="হোম" icon={Home} isActive={pathname === '/dashboard'} />
          <BottomNavItem href="/tasks" label="গেমস" icon={Gamepad2} isActive={pathname.startsWith('/tasks')} />
          <BottomNavItem href="/wallet" label="ওয়ালেট" icon={Wallet} isActive={pathname === '/wallet'} />
          <BottomNavItem href="/history" label="হিস্ট্রি" icon={History} isActive={pathname === '/history'} />
          <BottomNavItem href="/profile" label="প্রোফাইল" icon={UserCircle} isActive={pathname === '/profile'} />
        </nav>
      </footer>
    </div>
  );
}


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
    </AppProvider>
  );
}
