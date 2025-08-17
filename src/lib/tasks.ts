import { RotateCw, Puzzle, Gift, BrainCircuit, BookOpen, Lightbulb, CircleDollarSign, Keyboard, Type, Users, ShoppingCart } from "lucide-react";

export const allEarningCards = [
    { id: 'spin', title: "স্পিন হুইল", description: "ভাগ্য পরীক্ষা করুন", icon: RotateCw, href: "/tasks/spin", bgColor: "bg-teal-500/10", iconColor: "text-teal-500" },
    { id: 'math', title: "ম্যাথ কুইজ", description: "গণিতের সমাধান করুন", icon: Puzzle, href: "/tasks/math", bgColor: "bg-blue-500/10", iconColor: "text-blue-500" },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", description: "কার্ড ঘষে জিতুন", icon: Gift, href: "/tasks/scratch", bgColor: "bg-rose-500/10", iconColor: "text-rose-500" },
    { id: 'memory-match', title: "মেমরি ম্যাচ", description: "কার্ড মিলান করুন", icon: BrainCircuit, href: "/tasks/memory-match", bgColor: "bg-pink-500/10", iconColor: "text-pink-500" },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান", description: "জ্ঞান পরীক্ষা করুন", icon: BookOpen, href: "/tasks/islamic-knowledge", bgColor: "bg-green-500/10", iconColor: "text-green-500" },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান", description: "জ্ঞান বাড়ান", icon: Lightbulb, href: "/tasks/general-knowledge", bgColor: "bg-yellow-500/10", iconColor: "text-yellow-500" },
    { id: 'video', title: "ভিডিও দেখুন", description: "ভিডিও দেখে আয়", icon: CircleDollarSign, href: "/tasks/video", bgColor: "bg-sky-500/10", iconColor: "text-sky-500" },
    { id: 'captcha', title: "ক্যাপচা পূরণ", description: "টাইপ করে আয়", icon: Keyboard, href: "/tasks/captcha", bgColor: "bg-slate-500/10", iconColor: "text-slate-500" },
    { id: 'word-learning', title: "শব্দ শিখি", description: "নতুন শব্দ শিখুন", icon: Type, href: "/tasks/word-learning", bgColor: "bg-purple-500/10", iconColor: "text-purple-500" },
    { id: 'refer', title: "রেফার করুন", description: "বন্ধুদের আমন্ত্রণ", icon: Users, href: "/refer", bgColor: "bg-indigo-500/10", iconColor: "text-indigo-500" },
    { id: 'offers', title: "অন্যান্য", description: "অফার সম্পন্ন করুন", icon: ShoppingCart, href: "/tasks/offers", bgColor: "bg-amber-500/10", iconColor: "text-amber-500" },
];
