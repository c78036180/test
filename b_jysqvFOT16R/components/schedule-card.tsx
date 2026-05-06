"use client";

import { Bell, BellOff, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Schedule {
  id: string;
  time: string;
  title: string;
  category: string;
  categoryColor: string;
  notificationEnabled: boolean;
}

interface ScheduleCardProps {
  schedule: Schedule;
  onToggleNotification?: (id: string) => void;
}

const categoryColors: Record<string, { bg: string; text: string }> = {
  work: { bg: "bg-blue-100", text: "text-blue-700" },
  personal: { bg: "bg-green-100", text: "text-green-700" },
  meeting: { bg: "bg-purple-100", text: "text-purple-700" },
  health: { bg: "bg-orange-100", text: "text-orange-700" },
  study: { bg: "bg-yellow-100", text: "text-yellow-700" },
  default: { bg: "bg-gray-100", text: "text-gray-700" },
};

export function ScheduleCard({ schedule, onToggleNotification }: ScheduleCardProps) {
  const colorSet = categoryColors[schedule.categoryColor] || categoryColors.default;

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm font-medium text-muted-foreground">
              {schedule.time}
            </span>
          </div>
          <h3 className="font-semibold text-foreground text-base mb-2 truncate">
            {schedule.title}
          </h3>
          <span
            className={cn(
              "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
              colorSet.bg,
              colorSet.text
            )}
          >
            {schedule.category}
          </span>
        </div>
        <button
          onClick={() => onToggleNotification?.(schedule.id)}
          className={cn(
            "p-2 rounded-full transition-colors flex-shrink-0",
            schedule.notificationEnabled
              ? "bg-primary/10 text-primary hover:bg-primary/20"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          )}
          aria-label={schedule.notificationEnabled ? "알림 끄기" : "알림 켜기"}
        >
          {schedule.notificationEnabled ? (
            <Bell className="w-5 h-5" />
          ) : (
            <BellOff className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
}
