import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const WORKSPACE = "/home/matt/.openclaw/workspace";

export function formatNZDate(dateStr: string): string {
  if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}



export interface Project {
  name: string;
  status: string;
  lastActivity: string;
  nextAction: string;
  category: string;
  description?: string;
  metrics?: { label: string; value: string }[];
}

export function getProjectsFromMemory(): Project[] {
  const projects: Project[] = [
    {
      name: "Dunedin Half Marathon",
      status: "active",
      lastActivity: "2026-05-07",
      nextAction: "Knee recovery assessment — decide on Saturday long run",
      category: "fitness",
      description: "Training for the Dunedin Half Marathon on 13 September 2026. Currently Week 5 of baseline build. Target time: 2:30:00.",
      metrics: [
        { label: "Current Weight", value: "102.6 kg" },
        { label: "Long Run Distance", value: "6.73 km" },
        { label: "Current Pace", value: "7'39\"/km" },
        { label: "Target Pace", value: "7'07\"/km" },
        { label: "Weeks to Race", value: "18" },
      ],
    },
    {
      name: "Home Assistant",
      status: "active",
      lastActivity: "2026-04-15",
      nextAction: "Monitor — configs stable",
      category: "smart-home",
      description: "Smart home automation platform. YAML configs, automations, and device integrations running stably.",
    },
    {
      name: "Mission Control",
      status: "building",
      lastActivity: "2026-05-09",
      nextAction: "Phase 3 — Calendar + Projects views",
      category: "development",
      description: "This dashboard. Operational visibility and control interface for OpenClaw. Currently building Calendar and Projects deep-dive views.",
    },
    {
      name: "Vector (Work Instance)",
      status: "active",
      lastActivity: "2026-05-02",
      nextAction: "Bill monitoring handoff complete",
      category: "work",
      description: "Separate OpenClaw instance for work-related tasks and bill monitoring. Handed off from Nexus on 2026-05-02.",
    },
    {
      name: "Ledger",
      status: "setting-up",
      lastActivity: "2026-05-02",
      nextAction: "Cloudflare tunnel + cron jobs on 192.168.42.98",
      category: "finance",
      description: "Finance tracking and bill management instance. Cloudflare tunnel active. Need to migrate cron jobs and bill monitoring.",
    },
  ];

  // Try to enrich with data from memory files
  try {
    const memoryRaw = fs.readFileSync(path.join(WORKSPACE, "MEMORY.md"), "utf-8");
    // Could parse for additional project context
  } catch { /* ignore */ }

  return projects;
}

// ─────────────────────────────────────────────────────────────
// Weight Log
// ─────────────────────────────────────────────────────────────
export interface WeightEntry {
  date: string;
  weight: number;
}

export function getWeightLog(): WeightEntry[] {
  const file = path.join(WORKSPACE, "weight-log.md");
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8");
  const lines = raw.split("\n");
  const entries: WeightEntry[] = [];

  let inTable = false;
  for (const line of lines) {
    if (line.trim().startsWith("| Date")) { inTable = true; continue; }
    if (inTable && line.trim().startsWith("|--")) continue;
    if (inTable && line.trim().startsWith("|")) {
      const cols = line.split("|").map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 2) {
        const date = cols[0];
        const weight = parseFloat(cols[1]);
        if (/\d{4}-\d{2}-\d{2}/.test(date) && !isNaN(weight)) {
          entries.push({ date, weight });
        }
      }
    }
  }
  return entries;
}

// ─────────────────────────────────────────────────────────────
// Training History
// ─────────────────────────────────────────────────────────────
export interface TrainingEntry {
  date: string;
  activity: string;
  duration: string;
  distance: string;
  pace: string;
  hr: string;
}

export function getTrainingHistory(): TrainingEntry[] {
  const file = path.join(WORKSPACE, "training-history.md");
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8");
  const lines = raw.split("\n");
  const entries: TrainingEntry[] = [];

  let inTable = false;
  for (const line of lines) {
    if (line.includes("| Date") && line.includes("Activity")) { inTable = true; continue; }
    if (inTable && line.trim().startsWith("|--")) continue;
    if (inTable && line.trim().startsWith("|")) {
      const cols = line.split("|").map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 5) {
        const date = cols[0];
        if (/\d{4}-\d{2}-\d{2}/.test(date)) {
          entries.push({
            date,
            activity: cols[1] ?? "—",
            duration: cols[2] ?? "—",
            distance: cols[3] ?? "—",
            pace: cols[4] ?? "—",
            hr: cols[5] ?? "—",
          });
        }
      }
    }
  }
  return entries;
}

// ─────────────────────────────────────────────────────────────
// Daily Log
// ─────────────────────────────────────────────────────────────
export function getLatestDailyLog(): string | null {
  const today = new Date().toISOString().slice(0, 10);
  const file = path.join(WORKSPACE, "memory", `${today}.md`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf-8");
}

// ─────────────────────────────────────────────────────────────
// System Status (cached — 2 min during day, no cache overnight 22:00–07:00 NZT)
// ─────────────────────────────────────────────────────────────
let _statusCache: { data: any; ts: number } | null = null;
const CACHE_MS = 2 * 60 * 1000; // 2 minutes

function isNightTimeNZ(): boolean {
  const now = new Date();
  const nzHour = parseInt(
    now.toLocaleString("en-NZ", { timeZone: "Pacific/Auckland", hour: "numeric", hour12: false })
  );
  return nzHour >= 22 || nzHour < 7;
}

export function getSystemStatus() {
  // No cache during night hours
  if (isNightTimeNZ()) {
    _statusCache = null;
  }

  // Return cached if fresh
  if (_statusCache && Date.now() - _statusCache.ts < CACHE_MS) {
    return _statusCache.data;
  }

  // Fetch fresh
  try {
    const raw = execSync("openclaw status --json", {
      encoding: "utf-8",
      timeout: 5000,
    });
    const data = JSON.parse(raw);
    _statusCache = { data, ts: Date.now() };
    return data;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Cron Jobs
// ─────────────────────────────────────────────────────────────
export interface CronJob {
  id: string;
  name: string;
  expr: string;
  enabled: boolean;
}

export function getCronJobs(): CronJob[] {
  try {
    const raw = fs.readFileSync("/home/matt/.openclaw/cron/jobs.json", "utf-8");
    const data = JSON.parse(raw);
    return (data.jobs || []).map((j: any) => ({
      id: j.id,
      name: j.name,
      expr: j.schedule?.expr ?? j.expr ?? "",
      enabled: j.enabled !== false,
    }));
  } catch {
    return [];
  }
}
