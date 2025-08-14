import type { LucideIcon, icons } from "lucide-react";

type IconName = keyof typeof icons;

export interface Task {
  id: string;
  title: string;
  description: string;
  earning: number;
  timeToComplete: string;
  iconName: IconName;
  category: string;
}

export interface User {
  name: string;
  email: string;
  isAdmin: boolean;
  earnings: number;
  interests: string[];
}
