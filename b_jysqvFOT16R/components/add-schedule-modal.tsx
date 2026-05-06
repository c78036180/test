"use client";

import { useState } from "react";
import { X, Bell, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Schedule } from "./schedule-card";

interface AddScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (schedule: Omit<Schedule, "id">) => void;
}

const categories = [
  { value: "work", label: "업무", color: "work" },
  { value: "personal", label: "개인", color: "personal" },
  { value: "meeting", label: "회의", color: "meeting" },
  { value: "health", label: "건강", color: "health" },
  { value: "study", label: "학습", color: "study" },
];

export function AddScheduleModal({ isOpen, onClose, onAdd }: AddScheduleModalProps) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [notificationEnabled, setNotificationEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time) return;

    onAdd({
      title: title.trim(),
      time,
      category: category.label,
      categoryColor: category.color,
      notificationEnabled,
    });

    setTitle("");
    setTime("");
    setCategory(categories[0]);
    setNotificationEnabled(true);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-card rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 shadow-xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">새 일정 추가</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-foreground mb-2"
            >
              일정 제목
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="일정을 입력하세요"
              className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              required
            />
          </div>

          <div>
            <label
              htmlFor="time"
              className="block text-sm font-medium text-foreground mb-2"
            >
              시간
            </label>
            <input
              type="time"
              id="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              카테고리
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all",
                    category.value === cat.value
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div className="flex items-center gap-3">
              {notificationEnabled ? (
                <Bell className="w-5 h-5 text-primary" />
              ) : (
                <BellOff className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-sm font-medium text-foreground">알림 설정</span>
            </div>
            <button
              type="button"
              onClick={() => setNotificationEnabled(!notificationEnabled)}
              className={cn(
                "relative w-12 h-7 rounded-full transition-colors",
                notificationEnabled ? "bg-primary" : "bg-border"
              )}
              aria-label={notificationEnabled ? "알림 끄기" : "알림 켜기"}
            >
              <span
                className={cn(
                  "absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform",
                  notificationEnabled ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30"
          >
            일정 추가
          </button>
        </form>
      </div>
    </div>
  );
}
