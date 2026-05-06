"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DAYS_KR = ["일", "월", "화", "수", "목", "금", "토"];

interface CalendarGridProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  eventsOnDates?: Set<string>;
}

export function CalendarGrid({
  selectedDate,
  onDateSelect,
  eventsOnDates = new Set(),
}: CalendarGridProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const formatDateKey = (date: Date) => {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  };

  const days: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const isToday = (day: number) => {
    return (
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === day
    );
  };

  const isSelected = (day: number) => {
    return (
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month &&
      selectedDate.getDate() === day
    );
  };

  const hasEvent = (day: number) => {
    const dateKey = formatDateKey(new Date(year, month, day));
    return eventsOnDates.has(dateKey);
  };

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="이전 달"
        >
          <ChevronLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h2 className="text-lg font-semibold text-foreground">
          {year}년 {month + 1}월
        </h2>
        <button
          onClick={nextMonth}
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="다음 달"
        >
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS_KR.map((day, index) => (
          <div
            key={day}
            className={cn(
              "text-center text-xs font-medium py-2",
              index === 0
                ? "text-destructive"
                : index === 6
                  ? "text-primary"
                  : "text-muted-foreground"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <button
            key={index}
            disabled={day === null}
            onClick={() => day && onDateSelect(new Date(year, month, day))}
            className={cn(
              "relative aspect-square flex items-center justify-center text-sm rounded-full transition-all",
              day === null && "invisible",
              day !== null && "hover:bg-muted",
              day !== null && isToday(day) && !isSelected(day) && "bg-accent text-accent-foreground font-semibold",
              day !== null && isSelected(day) && "bg-primary text-primary-foreground font-semibold shadow-md",
              day !== null &&
                !isToday(day) &&
                !isSelected(day) &&
                index % 7 === 0 &&
                "text-destructive/70",
              day !== null &&
                !isToday(day) &&
                !isSelected(day) &&
                index % 7 === 6 &&
                "text-primary/70"
            )}
          >
            {day}
            {day !== null && hasEvent(day) && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
