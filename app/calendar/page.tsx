"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function formatNZDate(dateStr: string): string {
  if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: "cron" | "training" | "reminder" | "appointment" | "bill" | "rubbish";
  notes?: string;
  status?: string;
  project?: string;
}

const TYPE_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  cron: { bg: "bg-cyan-500/10", text: "text-cyan-400", border: "border-cyan-500/30", glow: "shadow-[0_0_8px_rgba(6,182,212,0.1)]" },
  training: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/30", glow: "shadow-[0_0_8px_rgba(16,185,129,0.1)]" },
  reminder: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/30", glow: "shadow-[0_0_8px_rgba(245,158,11,0.1)]" },
  appointment: { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/30", glow: "shadow-[0_0_8px_rgba(139,92,246,0.1)]" },
  bill: { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/30", glow: "shadow-[0_0_8px_rgba(244,63,94,0.1)]" },
  rubbish: { bg: "bg-slate-500/10", text: "text-slate-400", border: "border-slate-500/30", glow: "shadow-[0_0_8px_rgba(100,116,139,0.1)]" },
};

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/calendar")
      .then((r) => r.json())
      .then((data) => {
        setEvents(data.events || []);
        setLoading(false);
      });
  }, []);

  // Build week view (today + next 13 days)
  const buildWeekDays = () => {
    const days: { date: string; label: string; isToday: boolean }[] = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-NZ", { weekday: "short", day: "numeric" }),
        isToday: i === 0,
      });
    }
    return days;
  };

  const weekDays = buildWeekDays();

  const eventsForDay = (date: string) => events.filter((e) => e.date === date);

  if (loading) return <div className="p-6 text-muted-foreground">Loading calendar...</div>;

  return (
    <div className="min-h-full bg-background p-6">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">CALENDAR</h1>
          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
            {events.length} events
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Upcoming events, training schedule, cron jobs, and reminders.
        </p>
      </header>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(TYPE_COLORS).map(([type, colors]) => (
          <div key={type} className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${colors.bg} border ${colors.border}`}>
            <div className={`h-1.5 w-1.5 rounded-full ${colors.text} shadow-[0_0_4px_currentColor]`} />
            <span className={`text-[10px] uppercase tracking-wider ${colors.text}`}>{type}</span>
          </div>
        ))}
      </div>

      {/* Week Grid */}
      <div className="grid grid-cols-7 gap-2 mb-6">
        {weekDays.slice(0, 7).map((day) => {
          const dayEvents = eventsForDay(day.date);
          return (
            <button
              key={formatNZDate(day.date)}
              onClick={() => setSelectedDate(day.date === selectedDate ? null : day.date)}
              className={`relative rounded-lg border p-3 text-left transition-all ${
                day.isToday
                  ? "border-cyan-500/40 bg-cyan-500/5 shadow-[0_0_12px_rgba(6,182,212,0.08)]"
                  : selectedDate === day.date
                  ? "border-violet-500/40 bg-violet-500/5"
                  : "border-border/30 bg-card/40 hover:border-border/50"
              }`}
            >
              <div className={`text-[10px] uppercase tracking-wider ${day.isToday ? "text-cyan-400" : "text-muted-foreground"}`}>
                {day.label}
              </div>
              <div className="mt-1 space-y-1">
                {dayEvents.slice(0, 3).map((event) => {
                  const colors = TYPE_COLORS[event.type] || TYPE_COLORS.reminder;
                  return (
                    <div
                      key={event.id}
                      className={`text-[10px] truncate rounded px-1 py-0.5 ${colors.bg} ${colors.text} border ${colors.border}`}
                    >
                      {event.time && <span className="opacity-70 mr-1">{event.time}</span>}
                      {event.title}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] text-muted-foreground">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Second week row */}
      <div className="grid grid-cols-7 gap-2 mb-6">
        {weekDays.slice(7, 14).map((day) => {
          const dayEvents = eventsForDay(day.date);
          return (
            <button
              key={formatNZDate(day.date)}
              onClick={() => setSelectedDate(day.date === selectedDate ? null : day.date)}
              className={`relative rounded-lg border p-3 text-left transition-all ${
                selectedDate === day.date
                  ? "border-violet-500/40 bg-violet-500/5"
                  : "border-border/30 bg-card/40 hover:border-border/50"
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {day.label}
              </div>
              <div className="mt-1 space-y-1">
                {dayEvents.slice(0, 3).map((event) => {
                  const colors = TYPE_COLORS[event.type] || TYPE_COLORS.reminder;
                  return (
                    <div
                      key={event.id}
                      className={`text-[10px] truncate rounded px-1 py-0.5 ${colors.bg} ${colors.text} border ${colors.border}`}
                    >
                      {event.time && <span className="opacity-70 mr-1">{event.time}</span>}
                      {event.title}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] text-muted-foreground">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <Separator className="my-6 bg-border/30" />

      {/* Selected Day Detail or Upcoming List */}
      <Card className="border-border/50 bg-card/60">
        <CardHeader>
          <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
            {selectedDate ? `Events for ${selectedDate}` : "Upcoming Events"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(selectedDate ? eventsForDay(selectedDate) : events.slice(0, 12)).map((event) => {
              const colors = TYPE_COLORS[event.type] || TYPE_COLORS.reminder;
              return (
                <div
                  key={event.id}
                  className={`flex items-start justify-between rounded-lg bg-muted/20 px-3 py-2.5 border-l-2 ${colors.border} ${colors.glow}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{event.title}</span>
                      <Badge variant="outline" className={`text-[10px] ${colors.border} ${colors.text} ${colors.bg}`}>
                        {event.type}
                      </Badge>
                      {event.project && (
                        <span className="text-[10px] text-muted-foreground">{event.project}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                      <span className="font-mono">{formatNZDate(event.date)}</span>
                      {event.time && <span className="font-mono">{event.time}</span>}
                      {event.notes && <span className="truncate">· {event.notes}</span>}
                    </div>
                  </div>
                  {event.status && (
                    <Badge variant="outline" className="text-[10px] border-slate-500/30 text-slate-400 ml-2 shrink-0">
                      {event.status}
                    </Badge>
                  )}
                </div>
              );
            })}
            {(selectedDate ? eventsForDay(selectedDate) : events).length === 0 && (
              <div className="text-sm text-muted-foreground">No events</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
