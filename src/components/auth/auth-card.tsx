'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const AuthCard = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <Card className="w-full max-w-sm shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20">
        {children}
      </Card>
    </motion.div>
  );
};

const AuthCardHeader = ({ children }: { children: React.ReactNode }) => (
  <CardHeader className="text-center">{children}</CardHeader>
);

const AuthCardTitle = ({ children }: { children: React.ReactNode }) => (
  <CardTitle className="text-2xl font-headline">{children}</CardTitle>
);

const AuthCardContent = ({ children }: { children: React.ReactNode }) => (
  <CardContent>{children}</CardContent>
);

const AuthCardFooter = ({ children }: { children: React.ReactNode }) => (
  <CardFooter className="flex justify-center">{children}</CardFooter>
);

export { AuthCard, AuthCardHeader, AuthCardTitle, AuthCardContent, AuthCardFooter };
