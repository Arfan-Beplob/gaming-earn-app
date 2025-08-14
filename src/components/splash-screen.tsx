'use client';

import { useEffect, useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Progress } from './ui/progress';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';

export default function SplashScreen() {
  const [progress, setProgress] = useState(0);
  const isAuthReady = useAuthRedirect(false, true); // Pass true to indicate it's the splash screen call

  useEffect(() => {
    // Simulate loading progress while auth check happens
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 5;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    if (isAuthReady) {
        setProgress(100);
    }
  }, [isAuthReady])


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-primary/20 via-white to-white">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 20,
          duration: 1.5,
        }}
      >
        <div className="p-6 bg-white rounded-full shadow-lg">
           <div className="p-5 bg-primary/20 rounded-full">
                <div className="text-primary bg-white p-4 rounded-full shadow-inner">
                    <Gamepad2 className="w-20 h-20" />
                </div>
           </div>
        </div>
      </motion.div>
      <motion.h1 
        className="mt-8 text-5xl font-bold text-slate-800 tracking-wider"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        গেমিং আর্ন
      </motion.h1>
      <motion.p 
        className="mt-2 text-lg text-slate-600"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        >
        আপনার উপার্জনের বিশ্ব
      </motion.p>
      
      <AnimatePresence>
        <motion.div 
            className="absolute bottom-16 w-full max-w-xs px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
        >
            <Progress value={progress} className="h-2" />
        </motion.div>
      </AnimatePresence>

    </div>
  );
}
