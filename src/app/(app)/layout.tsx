'use client';

import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { motion } from 'framer-motion';
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Award, Home, User, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppHeader } from '@/components/app/app-header';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = useAuthRedirect(false);
  const pathname = usePathname();

  if (!isAuth) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
  }

  return (
    <SidebarProvider>
        <div className="flex min-h-screen bg-background">
            <Sidebar collapsible="icon" className="border-r border-sidebar-border">
                <div className="p-4 border-b border-sidebar-border flex items-center justify-center">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <Award className="w-8 h-8 text-primary" />
                        <span className="text-xl font-bold group-data-[collapsible=icon]:hidden">Task Achiever</span>
                    </Link>
                </div>
                <SidebarMenu className="flex-1 p-2">
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/dashboard'} tooltip={{children: 'ড্যাশবোর্ড'}}>
                            <Link href="/dashboard">
                                <Home />
                                <span className="group-data-[collapsible=icon]:hidden">ড্যাশবোর্ড</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                     <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/wallet'} tooltip={{children: 'ওয়ালেট'}}>
                            <Link href="/wallet">
                                <Wallet />
                                <span className="group-data-[collapsible=icon]:hidden">ওয়ালেট</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/profile'} tooltip={{children: 'প্রোফাইল'}}>
                            <Link href="/profile">
                                <User />
                                <span className="group-data-[collapsible=icon]:hidden">প্রোফাইল</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </Sidebar>
            <SidebarInset className="flex flex-col">
                <AppHeader />
                <motion.main
                    className="flex-1 p-4 md:p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {children}
                </motion.main>
            </SidebarInset>
        </div>
    </SidebarProvider>
  );
}
