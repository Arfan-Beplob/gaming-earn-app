'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const AuthCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-full max-w-md"
    >
      <Card className={`shadow-xl bg-white/80 backdrop-blur-sm border-none ${className}`}>
        {children}
      </Card>
    </motion.div>
  );
};

const AuthCardHeader = ({ children }: { children: React.ReactNode }) => (
  <CardHeader className="text-center pb-4">{children}</CardHeader>
);

const AuthCardTitle = ({ children }: { children: React.ReactNode }) => (
  <CardTitle className="text-3xl font-bold text-slate-800">{children}</CardTitle>
);

const AuthCardContent = ({ children }: { children: React.ReactNode }) => (
  <CardContent className="px-6 pb-6">{children}</CardContent>
);

const AuthCardFooter = ({ children }: { children: React.ReactNode }) => (
  <CardFooter className="flex flex-col items-center justify-center px-6 pb-6 gap-4">{children}</CardFooter>
);

export { AuthCard, AuthCardHeader, AuthCardTitle, AuthCardContent, AuthCardFooter };
