'use client';

import { suggestPersonalizedTasks } from "@/ai/flows/personalized-task-suggestions";
import { useEffect, useState } from "react";
import type { Task } from "@/lib/types";
import { TaskCard } from "./task-card";
import { BrainCircuit } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";

const mockUserData = {
    userInterests: 'games, design, social sharing',
    earningHistory: 'Survey: 50, Game: 100',
};

export function PersonalizedTasks({ availableTasks }: { availableTasks: Task[] }) {
    const [suggestedTasks, setSuggestedTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getSuggestions = async () => {
            setLoading(true);
            try {
                const availableTasksString = availableTasks.map(t => `${t.title}: ${t.description}`).join(', ');
                const result = await suggestPersonalizedTasks({
                    ...mockUserData,
                    availableTasks: availableTasksString,
                });
                const suggestedTitles = result.suggestedTasks.split(',').map(s => s.trim().toLowerCase());
                const filteredTasks = availableTasks.filter(task => suggestedTitles.includes(task.title.toLowerCase()));
                setSuggestedTasks(filteredTasks.slice(0, 3));
            } catch (error) {
                console.error("Failed to get personalized tasks:", error);
                setSuggestedTasks(availableTasks.slice(0, 3));
            } finally {
                setLoading(false);
            }
        };

        getSuggestions();
    }, [availableTasks]);

    if (loading) {
        return (
            <div>
                <h2 className="text-2xl font-bold font-headline mb-6 flex items-center">
                    <BrainCircuit className="mr-3 text-primary h-7 w-7" />
                    বিশেষভাবে আপনার জন্য
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Skeleton className="h-48 rounded-lg" />
                    <Skeleton className="h-48 rounded-lg" />
                    <Skeleton className="h-48 rounded-lg" />
                </div>
            </div>
        );
    }
    
    if (suggestedTasks.length === 0) {
        return null;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold font-headline mb-6 flex items-center">
                <BrainCircuit className="mr-3 text-primary h-7 w-7" />
                বিশেষভাবে আপনার জন্য
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                    {suggestedTasks.map((task, index) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                            <TaskCard task={task} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
