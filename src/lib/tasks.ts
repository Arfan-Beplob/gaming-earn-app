
import { RotateCw, Puzzle, Gift, BrainCircuit, BookOpen, Lightbulb, CircleDollarSign, Keyboard, Type, Users, ShoppingCart } from "lucide-react";

export const allEarningCards = [
    { id: 'spin', title: "স্পিন হুইল", description: "আপনার ভাগ্য পরীক্ষা করে দেখুন আর জিতে নিন আকর্ষণীয় পুরস্কার!", icon: RotateCw, href: "/tasks/spin", bgColor: "bg-teal-500/10", iconColor: "text-teal-500" },
    { id: 'math', title: "ম্যাথ কুইজ", description: "গণিতের সমাধান করে বুদ্ধির বিকাশ ঘটান আর আয় করুন!", icon: Puzzle, href: "/tasks/math", bgColor: "bg-blue-500/10", iconColor: "text-blue-500" },
    { id: 'scratch', title: "স্ক্র্যাচ কার্ড", description: "প্রতিটি স্ক্র্যাচে রয়েছে নিশ্চিত পুরস্কার জেতার সুযোগ!", icon: Gift, href: "/tasks/scratch", bgColor: "bg-rose-500/10", iconColor: "text-rose-500" },
    { id: 'memory-match', title: "মেমরি ম্যাচ", description: "স্মৃতিশক্তি পরীক্ষা করুন এবং প্রতিটি সঠিক জোড়ে জিতুন!", icon: BrainCircuit, href: "/tasks/memory-match", bgColor: "bg-pink-500/10", iconColor: "text-pink-500" },
    { id: 'islamic-knowledge', title: "ইসলামিক জ্ঞান", description: "ইসলামিক জ্ঞান চর্চা করে আপনার জ্ঞান বৃদ্ধি করুন ও পুরস্কার জিতুন!", icon: BookOpen, href: "/tasks/islamic-knowledge", bgColor: "bg-green-500/10", iconColor: "text-green-500" },
    { id: 'general-knowledge', title: "সাধারণ জ্ঞান", description: "সাধারণ জ্ঞানের প্রশ্নের উত্তর দিয়ে আপনার জ্ঞান যাচাই করুন!", icon: Lightbulb, href: "/tasks/general-knowledge", bgColor: "bg-yellow-500/10", iconColor: "text-yellow-500" },
    { id: 'video', title: "ভিডিও দেখুন", description: "মজাদার এবং শিক্ষণীয় ভিডিও দেখে সময় কাটান আর আয় করুন!", icon: CircleDollarSign, href: "/tasks/video", bgColor: "bg-sky-500/10", iconColor: "text-sky-500" },
    { id: 'captcha', title: "ক্যাপচা পূরণ", description: "সহজ ক্যাপচা পূরণ করে আপনার আয় নিশ্চিত করুন!", icon: Keyboard, href: "/tasks/captcha", bgColor: "bg-slate-500/10", iconColor: "text-slate-500" },
    { id: 'word-learning', title: "শব্দ শিখি", description: "নতুন ইংরেজি শব্দ শিখে আপনার দক্ষতা বাড়ান এবং আয় করুন!", icon: Type, href: "/tasks/word-learning", bgColor: "bg-purple-500/10", iconColor: "text-purple-500" },
    { id: 'refer', title: "রেফার করুন", description: "আপনার বন্ধুদের আমন্ত্রণ জানিয়ে আকর্ষণীয় বোনাস জিতুন!", icon: Users, href: "/refer", bgColor: "bg-indigo-500/10", iconColor: "text-indigo-500" },
    { id: 'offers', title: "অন্যান্য", description: "বিশেষ অফার এবং সার্ভে সম্পন্ন করে অতিরিক্ত আয় করুন!", icon: ShoppingCart, href: "/tasks/offers", bgColor: "bg-amber-500/10", iconColor: "text-amber-500" },
];
