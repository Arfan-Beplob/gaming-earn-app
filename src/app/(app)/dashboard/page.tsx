import { PersonalizedTasks } from "@/components/app/personalized-tasks";
import { TaskCard } from "@/components/app/task-card";
import type { Task } from "@/lib/types";
import { Gamepad2, PenSquare, Rocket } from "lucide-react";

const availableTasks: Task[] = [
  {
    id: "1",
    title: "সার্ভে পূরণ করুন",
    description: "আমাদের নতুন পণ্য সম্পর্কে আপনার মতামত দিন।",
    earning: 50,
    timeToComplete: "5 মিনিট",
    icon: PenSquare,
    category: "Survey"
  },
  {
    id: "2",
    title: "স্পেস শুটার খেলুন",
    description: "স্কোর করুন এবং পয়েন্ট অর্জন করুন।",
    earning: 100,
    timeToComplete: "10 মিনিট",
    icon: Gamepad2,
    category: "Game"
  },
  {
    id: "3",
    title: "অ্যাপটি শেয়ার করুন",
    description: "আপনার বন্ধুদের আমন্ত্রণ জানান এবং বোনাস পান।",
    earning: 200,
    timeToComplete: "2 মিনিট",
    icon: Rocket,
    category: "Social"
  },
    {
    id: "4",
    title: "লোগো ডিজাইন প্রতিযোগিতা",
    description: "আমাদের নতুন ব্র্যান্ডের জন্য একটি লোগো তৈরি করুন।",
    earning: 500,
    timeToComplete: "১ ঘন্টা",
    icon: PenSquare,
    category: "Design"
  },
];

export default function DashboardPage() {
  return (
    <div className="container py-8">
      <div className="space-y-4 mb-12">
        <h1 className="text-3xl font-bold font-headline tracking-tight">ড্যাশবোর্ড</h1>
        <p className="text-muted-foreground">এখানে আপনার জন্য প্রস্তাবিত এবং উপলব্ধ কাজগুলো দেখুন।</p>
      </div>
      
      <PersonalizedTasks availableTasks={availableTasks} />

      <div className="mt-12">
        <h2 className="text-2xl font-bold font-headline mb-6">সকল কাজ</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {availableTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </div>
    </div>
  );
}
