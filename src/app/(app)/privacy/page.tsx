
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/contexts/AppContext";

export default function PrivacyPolicyPage() {
    const { settings } = useAppContext();
    const supportEmail = settings?.appInfo?.supportEmail || 'support@gamearn.com';

    return (
        <div className="bg-slate-50 min-h-screen">
             <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm">
                <div className="container flex h-20 items-center justify-between">
                    <Link href="/profile">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-800">প্রাইভেসি পলিসি</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="container py-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>গেমিং আর্ন প্রাইভেসি পলিসি</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-slate-700 leading-relaxed">
                        <p><strong>শেষ আপডেট:</strong> {new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

                        <p>গেমিং আর্ন ("আমরা", "আমাদের") আপনার গোপনীয়তাকে সম্মান করে এবং আপনার ব্যক্তিগত তথ্য সুরক্ষায় প্রতিশ্রুতিবদ্ধ। এই প্রাইভেসি পলিসি ব্যাখ্যা করে যে আমরা কীভাবে আপনার তথ্য সংগ্রহ, ব্যবহার, প্রকাশ এবং সুরক্ষিত করি যখন আপনি আমাদের মোবাইল অ্যাপ্লিকেশন ব্যবহার করেন।</p>
                        
                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">১. আমরা যে তথ্য সংগ্রহ করি</h3>
                            <p>আমরা আপনার কাছ থেকে বিভিন্ন ধরনের তথ্য সংগ্রহ করতে পারি, যার মধ্যে রয়েছে:</p>
                            <ul className="list-disc list-inside space-y-1 pl-4">
                                <li><strong>ব্যক্তিগত শনাক্তকরণ তথ্য:</strong> আপনার নাম, ইমেল ঠিকানা, এবং প্রোফাইল ছবি (যদি আপনি প্রদান করেন)।</li>
                                <li><strong>আর্থিক তথ্য:</strong> টাকা তোলার অনুরোধ করার সময় আপনার পেমেন্ট অ্যাকাউন্টের বিবরণ (যেমন: বিকাশ, নগদ, রকেট নম্বর)।</li>
                                <li><strong>লেনদেনের তথ্য:</strong> আপনার উপার্জন, বোনাস সংগ্রহ এবং টাকা তোলার অনুরোধসহ সকল লেনদেনের ইতিহাস।</li>
                                <li><strong>ব্যবহারের ডেটা:</strong> আপনি কোন গেম খেলছেন, কতক্ষণ খেলছেন এবং অ্যাপের বিভিন্ন ফিচারের সাথে আপনার মিথস্ক্রিয়া সম্পর্কিত তথ্য।</li>
                            </ul>
                        </div>

                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">২. আমরা কীভাবে আপনার তথ্য ব্যবহার করি</h3>
                            <p>আপনার কাছ থেকে সংগৃহীত তথ্য আমরা নিম্নলিখিত উদ্দেশ্যে ব্যবহার করি:</p>
                            <ul className="list-disc list-inside space-y-1 pl-4">
                                <li>আপনার অ্যাকাউন্ট তৈরি এবং পরিচালনা করতে।</li>
                                <li>আপনাকে আমাদের পরিষেবা প্রদান এবং ব্যক্তিগতকৃত করতে।</li>
                                <li>আপনার টাকা তোলার অনুরোধ প্রক্রিয়া করতে।</li>
                                <li>প্রতারণামূলক কার্যকলাপ প্রতিরোধ এবং নিরাপত্তা উন্নত করতে।</li>
                                <li>আপনাকে গুরুত্বপূর্ণ নোটিফিকেশন এবং আপডেট পাঠাতে।</li>
                                <li>আমাদের অ্যাপের পারফরম্যান্স বিশ্লেষণ এবং উন্নত করতে।</li>
                            </ul>
                        </div>
                        
                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৩. তথ্য প্রকাশ</h3>
                            <p>আমরা আপনার ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দেই না। তবে, নিম্নলিখিত ক্ষেত্রে আমরা আপনার তথ্য প্রকাশ করতে পারি:</p>
                            <ul className="list-disc list-inside space-y-1 pl-4">
                                <li><strong>পরিষেবা প্রদানকারী:</strong> আমরা আমাদের অ্যাপ হোস্টিং (Firebase) এবং অন্যান্য পরিষেবা প্রদানকারীদের সাথে তথ্য শেয়ার করতে পারি, যারা আমাদের অ্যাপ পরিচালনায় সহায়তা করে।</li>
                                <li><strong>আইনি বাধ্যবাধকতা:</strong> আইনানুগ অনুরোধ বা আদালতের আদেশের প্রতিক্রিয়া হিসাবে আমরা তথ্য প্রকাশ করতে পারি।</li>
                            </ul>
                        </div>

                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৪. ডেটা নিরাপত্তা</h3>
                            <p>আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে অত্যন্ত গুরুত্বপূর্ণ। আমরা আপনার ডেটা সুরক্ষিত রাখতে শিল্প-মানসম্মত নিরাপত্তা ব্যবস্থা (যেমন: এনক্রিপশন) ব্যবহার করি। তবে, মনে রাখবেন যে ইন্টারনেটের মাধ্যমে কোনো ডেটা ট্রান্সমিশন ১০০% সুরক্ষিত নয়।</p>
                        </div>
                        
                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৫. আপনার অধিকার</h3>
                            <p>আপনার ব্যক্তিগত তথ্যের উপর আপনার নিয়ন্ত্রণ রয়েছে। আপনি আপনার প্রোফাইল তথ্য অ্যাপের মধ্যে থেকে পরিবর্তন করতে পারেন। আপনি যদি আপনার অ্যাকাউন্ট এবং সংশ্লিষ্ট ডেটা মুছে ফেলতে চান, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন: <a href={`mailto:${supportEmail}`} className="text-primary hover:underline">{supportEmail}</a></p>
                        </div>

                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৬. শিশুদের গোপনীয়তা</h3>
                            <p>আমাদের পরিষেবাটি ১৩ বছরের কম বয়সী শিশুদের জন্য ಉದ್ದೇಶিত নয়। আমরা জেনেশুনে ১৩ বছরের কম বয়সী শিশুদের কাছ থেকে ব্যক্তিগত শনাক্তকরণযোগ্য তথ্য সংগ্রহ করি না।</p>
                        </div>

                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৭. এই প্রাইভেসি পলিসির পরিবর্তন</h3>
                            <p>আমরা সময়ে সময়ে এই প্রাইভেসি পলিসি আপডেট করতে পারি। যেকোনো পরিবর্তনের ক্ষেত্রে আমরা আপনাকে অ্যাপের মাধ্যমে বা অন্য কোনো উপযুক্ত উপায়ে অবহিত করব।</p>
                        </div>

                        <div className="space-y-2 pt-4">
                            <h3 className="text-lg font-bold text-slate-800">৮. আমাদের সাথে যোগাযোগ</h3>
                            <p>এই প্রাইভেসি পলিসি সম্পর্কে আপনার কোনো প্রশ্ন বা উদ্বেগ থাকলে, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন: <a href={`mailto:${supportEmail}`} className="text-primary hover:underline">{supportEmail}</a></p>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
