'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/login');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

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
    </div>
  );
}
