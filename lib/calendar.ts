import fs from "fs";
import path from "path";

const WORKSPACE = "/home/matt/.openclaw/workspace";
const CRON_JOBS = "/home/matt/.openclaw/cron/jobs.json";

export function formatNZDate(dateStr: string): string {
  if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}



export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  type: "cron" | "training" | "reminder" | "appointment" | "bill" | "rubbish";
  notes?: string;
  status?: string;
  project?: string;
}

function parseDateFromExpr(expr: string): string {
  // Simple cron parser — returns next occurrence date
  const parts = expr.split(" ");
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCalendarEvents(): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const today = new Date().toISOString().slice(0, 10);

  // 1. Cron jobs as recurring events
  try {
    const raw = fs.readFileSync(CRON_JOBS, "utf-8");
    const data = JSON.parse(raw);
    for (const job of data.jobs || []) {
      if (!job.enabled) continue;
      events.push({
        id: `cron-${job.id}`,
        title: job.name,
        date: today,
        type: "cron",
        notes: job.schedule?.expr,
        status: "scheduled",
      });
    }
  } catch { /* ignore */ }

  // 2. Training plan from training-plan.md
  try {
    const raw = fs.readFileSync(path.join(WORKSPACE, "training-plan.md"), "utf-8");
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const todayDay = dayNames[new Date().getDay()];
    
    // Parse weekly schedule table
    const lines = raw.split("\n");
    for (const line of lines) {
      const match = line.match(/^\|\s*(\w{3})\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|/);
      if (match) {
        const [_, day, activity, duration] = match;
        // Find the date for this day (current week)
        const dayIndex = dayNames.indexOf(day);
        if (dayIndex !== -1) {
          const eventDate = getDateForDayThisWeek(dayIndex);
          events.push({
            id: `training-${day}`,
            title: activity.trim(),
            date: eventDate,
            type: "training",
            notes: duration.trim(),
            project: "Dunedin Half Marathon",
            status: eventDate === today ? "today" : "upcoming",
          });
        }
      }
    }
  } catch { /* ignore */ }

  // 3. Scheduled events from scheduled-events.md
  try {
    const raw = fs.readFileSync(path.join(WORKSPACE, "scheduled-events.md"), "utf-8");
    const lines = raw.split("\n");
    
    // Parse upcoming events table
    for (const line of lines) {
      const match = line.match(/^\|\s*(\w{3}\s+\d{1,2}\s+\w{3}\s+\d{4})\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|/);
      if (match) {
        const [_, dateStr, time, event, location, status] = match;
        const parsedDate = parseHumanDate(dateStr);
        if (parsedDate) {
          events.push({
            id: `event-${parsedDate}-${event.trim()}`,
            title: event.trim(),
            date: parsedDate,
            time: time.trim(),
            type: status.includes("Done") ? "reminder" : "appointment",
            notes: location.trim(),
            status: status.trim(),
          });
        }
      }
    }

    // Parse rubbish reminders
    const todayObj = new Date();
    for (let i = 0; i < 14; i++) {
      const checkDate = new Date(todayObj);
      checkDate.setDate(todayObj.getDate() + i);
      if (checkDate.getDay() === 3) { // Wednesday
        const dateStr = checkDate.toISOString().slice(0, 10);
        // Simple week A/B detection based on week number
        const weekNum = getWeekNumber(checkDate);
        const isWeekA = weekNum % 2 === 1;
        events.push({
          id: `rubbish-${dateStr}`,
          title: `Bins out — ${isWeekA ? "Week A (Green/Yellow)" : "Week B (Red/Green/Blue)"}`,
          date: dateStr,
          time: "22:00",
          type: "rubbish",
          notes: "Put bins out by 22:00",
          status: "scheduled",
        });
      }
    }
  } catch { /* ignore */ }

  // Filter out past events (only keep today and future)
  const filtered = events.filter((e) => e.date >= today);

  // Sort by date
  return filtered.sort((a, b) => a.date.localeCompare(b.date));
}

function getDateForDayThisWeek(dayIndex: number): string {
  const today = new Date();
  const currentDay = today.getDay();
  const diff = dayIndex - currentDay;
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + diff);
  return targetDate.toISOString().slice(0, 10);
}

function parseHumanDate(dateStr: string): string | null {
  // "Thu 30 Apr 2026" → "2026-04-30"
  const months: Record<string, string> = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
  };
  const match = dateStr.match(/\w{3}\s+(\d{1,2})\s+(\w{3})\s+(\d{4})/);
  if (match) {
    const [_, day, month, year] = match;
    const monthNum = months[month];
    if (monthNum) {
      return `${year}-${monthNum}-${day.padStart(2, "0")}`;
    }
  }
  return null;
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function getEventsForDate(date: string): CalendarEvent[] {
  return getCalendarEvents().filter((e) => e.date === date);
}

export function getEventsByType(type: CalendarEvent["type"]): CalendarEvent[] {
  return getCalendarEvents().filter((e) => e.type === type);
}
