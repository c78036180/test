"use client";

import { useState, useMemo } from "react";
import { CalendarCheck } from "lucide-react";
import { CalendarGrid } from "@/components/calendar-grid";
import { ScheduleCard, type Schedule } from "@/components/schedule-card";
import { AddScheduleModal } from "@/components/add-schedule-modal";
import { FAB } from "@/components/fab";

const initialSchedules: Schedule[] = [
  {
    id: "1",
    time: "09:00",
    title: "팀 스탠드업 미팅",
    category: "회의",
    categoryColor: "meeting",
    notificationEnabled: true,
  },
  {
    id: "2",
    time: "11:30",
    title: "프로젝트 기획서 작성",
    category: "업무",
    categoryColor: "work",
    notificationEnabled: true,
  },
  {
    id: "3",
    time: "14:00",
    title: "점심 후 스트레칭",
    category: "건강",
    categoryColor: "health",
    notificationEnabled: false,
  },
  {
    id: "4",
    time: "16:00",
    title: "온라인 강의 수강",
    category: "학습",
    categoryColor: "study",
    notificationEnabled: true,
  },
  {
    id: "5",
    time: "19:00",
    title: "저녁 약속",
    category: "개인",
    categoryColor: "personal",
    notificationEnabled: true,
  },
];

export default function SmartCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const eventsOnDates = useMemo(() => {
    const today = new Date();
    const set = new Set<string>();
    set.add(`${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`);
    return set;
  }, []);

  const toggleNotification = (id: string) => {
    setSchedules((prev) =>
      prev.map((schedule) =>
        schedule.id === id
          ? { ...schedule, notificationEnabled: !schedule.notificationEnabled }
          : schedule
      )
    );
  };

  const addSchedule = (newSchedule: Omit<Schedule, "id">) => {
    const schedule: Schedule = {
      ...newSchedule,
      id: Date.now().toString(),
    };
    setSchedules((prev) =>
      [...prev, schedule].sort((a, b) => a.time.localeCompare(b.time))
    );
  };

  const formatSelectedDate = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);

    if (selected.getTime() === today.getTime()) {
      return "오늘의 일정";
    }

    const month = selectedDate.getMonth() + 1;
    const date = selectedDate.getDate();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const dayName = days[selectedDate.getDay()];

    return `${month}월 ${date}일 (${dayName}) 일정`;
  };

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/30">
            <CalendarCheck className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">스마트 알림 캘린더</h1>
            <p className="text-xs text-muted-foreground">일정을 스마트하게 관리하세요</p>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Calendar Grid */}
        <CalendarGrid
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
          eventsOnDates={eventsOnDates}
        />

        {/* Today&apos;s Schedule Section */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-4">
            {formatSelectedDate()}
          </h2>
          <div className="space-y-3">
            {schedules.length > 0 ? (
              schedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  onToggleNotification={toggleNotification}
                />
              ))
            ) : (
              <div className="bg-card rounded-xl p-8 text-center border border-border">
                <CalendarCheck className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">등록된 일정이 없습니다</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  우측 하단의 + 버튼을 눌러 일정을 추가하세요
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* FAB */}
      <FAB onClick={() => setIsModalOpen(true)} />

      {/* Add Schedule Modal */}
      <AddScheduleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={addSchedule}
      />
    </main>
  );
}
