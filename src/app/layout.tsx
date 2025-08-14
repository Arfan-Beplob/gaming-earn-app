import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { Noto_Sans_Bengali } from 'next/font/google'

const noto_sans_bengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sans-bengali'
})

export const metadata: Metadata = {
  title: 'গেমিং আর্ন',
  description: 'আপনার উপার্জনের বিশ্ব',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${noto_sans_bengali.variable}`}>
       <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
