import { NextResponse } from "next/server";
import fs from "fs";

const PROJECTS_FILE = "/home/matt/.openclaw/workspace/mission-control-projects.json";

// Seed with default projects if file doesn't exist
function seedProjects(): any[] {
  return [
    { name: "Dunedin Half Marathon", status: "active", lastActivity: "2026-05-07", nextAction: "Knee recovery assessment — decide on Saturday long run", category: "fitness", description: "Training for the Dunedin Half Marathon on 13 September 2026. Currently Week 5 of baseline build. Target time: 2:30:00." },
    { name: "Home Assistant", status: "active", lastActivity: "2026-04-15", nextAction: "Monitor — configs stable", category: "smart-home", description: "Smart home automation platform. YAML configs, automations, and device integrations running stably." },
    { name: "Mission Control", status: "building", lastActivity: "2026-05-09", nextAction: "Phase 3 — Calendar + Projects views", category: "development", description: "This dashboard. Operational visibility and control interface for OpenClaw." },
    { name: "Vector (Work Instance)", status: "active", lastActivity: "2026-05-02", nextAction: "Bill monitoring handoff complete", category: "work", description: "Separate OpenClaw instance for work-related tasks and bill monitoring." },
    { name: "Ledger", status: "setting-up", lastActivity: "2026-05-02", nextAction: "Cloudflare tunnel + cron jobs on 192.168.42.98", category: "finance", description: "Finance tracking and bill management instance. Cloudflare tunnel active." },
  ];
}

function readProjects(): any[] {
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    const seeded = seedProjects();
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(seeded, null, 2));
    return seeded;
  }
}

function writeProjects(projects: any[]) {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2));
}

export async function GET() {
  const projects = readProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const { name, status, nextAction, description } = await request.json();
  const projects = readProjects();

  const now = new Date().toISOString().slice(0, 10);
  const newProject = {
    name,
    status: status || "active",
    lastActivity: now,
    nextAction: nextAction || "",
    category: "general",
    description: description || "",
  };

  const existing = projects.find((p) => p.name === name);
  if (existing) {
    return NextResponse.json({ error: "Project exists" }, { status: 409 });
  }

  projects.push(newProject);
  writeProjects(projects);
  return NextResponse.json({ project: newProject });
}

export async function PATCH(request: Request) {
  const { name, updates } = await request.json();
  const projects = readProjects();
  const idx = projects.findIndex((p) => p.name === name);

  if (idx === -1) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  projects[idx] = { ...projects[idx], ...updates, lastActivity: new Date().toISOString().slice(0, 10) };
  writeProjects(projects);
  return NextResponse.json({ project: projects[idx] });
}
