'use client';

import type { Task } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Timer, ArrowRight, LucideIcon, icons } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

type IconName = keyof typeof icons;

const Icon = ({ name, ...props }: { name: IconName } & React.ComponentProps<LucideIcon>) => {
  const LucideIcon = icons[name];
  if (!LucideIcon) {
    return null; // Or return a default icon
  }
  return <LucideIcon {...props} />;
};


export function TaskCard({ task }: { task: Task }) {
  const { toast } = useToast();
  
  const handleStartTask = () => {
    toast({
        title: `"${task.title}" শুরু হয়েছে`,
        description: "কাজটি সম্পন্ন করে আয় করুন!",
    });
  };

  return (
    <motion.div
      whileHover={{ y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.1)" }}
      transition={{ type: "spring", stiffness: 300 }}
    >
        <Card className="h-full flex flex-col overflow-hidden">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                    {task.iconName && <Icon name={task.iconName as IconName} className="w-6 h-6 text-primary" />}
                </div>
                <div className="flex-1">
                    <CardTitle className="text-lg font-headline">{task.title}</CardTitle>
                    <CardDescription className="mt-1">{task.description}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="flex-1">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <Timer className="mr-1 h-4 w-4" />
                        {task.timeToComplete}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-4 flex justify-between items-center">
                <Badge variant="outline" className="text-lg border-accent text-accent py-1 px-3">৳{task.earning}</Badge>
                <Button onClick={handleStartTask} size="sm" variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                    শুরু করুন
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    </motion.div>
  );
}
