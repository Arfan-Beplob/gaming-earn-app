import type { LucideIcon } from "lucide-react";

export interface Task {
  id: string;
  title: string;
  description: string;
  earning: number;
  timeToComplete: string;
  icon: LucideIcon;
  category: string;
}

export interface User {
  name: string;
  email: string;
  isAdmin: boolean;
  earnings: number;
  interests: string[];
}
