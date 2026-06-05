"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Task {
  id: string;
  title: string;
  state: string;
  priority: string;
  project: string;
}

interface WeightEntry {
  date: string;
  weight: number;
}

interface TrainingEntry {
  date: string;
  activity: string;
  duration: string;
  distance: string;
  pace: string;
  hr: string;
}

interface Project {
  name: string;
  status: string;
  lastActivity: string;
  nextAction: string;
  category: string;
  description?: string;
}

interface SystemStatus {
  tasks?: { succeeded: number; total: number };
  sessions?: { count: number };
  heartbeat?: string;
}

interface CronJob {
  id: string;
  name: string;
  enabled: boolean;
  schedule?: { expr?: string };
  expr?: string;
}

const PROJECT_ACCENT: Record<string, { border: string; glow: string; bg: string; text: string }> = {
  "Dunedin Half Marathon": { border: "border-emerald-500/30", glow: "shadow-[0_0_12px_rgba(16,185,129,0.08)]", bg: "bg-emerald-500/5", text: "text-emerald-400" },
  "Home Assistant": { border: "border-amber-500/30", glow: "shadow-[0_0_12px_rgba(245,158,11,0.08)]", bg: "bg-amber-500/5", text: "text-amber-400" },
  "Mission Control": { border: "border-cyan-500/30", glow: "shadow-[0_0_12px_rgba(6,182,212,0.08)]", bg: "bg-cyan-500/5", text: "text-cyan-400" },
  "Vector (Work Instance)": { border: "border-violet-500/30", glow: "shadow-[0_0_12px_rgba(139,92,246,0.08)]", bg: "bg-violet-500/5", text: "text-violet-400" },
  Ledger: { border: "border-rose-500/30", glow: "shadow-[0_0_12px_rgba(244,63,94,0.08)]", bg: "bg-rose-500/5", text: "text-rose-400" },
};

const PRIORITY_BADGE: Record<string, string> = {
  P0: "border-rose-500/30 text-rose-400 bg-rose-500/10",
  P1: "border-amber-500/30 text-amber-400 bg-amber-500/10",
  P2: "border-cyan-500/30 text-cyan-400 bg-cyan-500/10",
  P3: "border-slate-500/30 text-slate-400 bg-slate-500/10",
};

function formatNZDate(dateStr: string): string {
  if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}

export default function MissionControlPage() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [training, setTraining] = useState<TrainingEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit modal state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editForm, setEditForm] = useState({ name: "", status: "", nextAction: "", description: "" });

  const fetchData = useCallback(async () => {
    try {
      const [statusRes, jobsRes, weightsRes, trainingRes, projectsRes, tasksRes] = await Promise.all([
        fetch("/api/status"),
        fetch("/api/cron"),
        fetch("/api/weights"),
        fetch("/api/training"),
        fetch("/api/projects"),
        fetch("/api/tasks"),
      ]);

      const [statusData, jobsData, weightsData, trainingData, projectsData, tasksData] = await Promise.all([
        statusRes.json(),
        jobsRes.json(),
        weightsRes.json(),
        trainingRes.json(),
        projectsRes.json(),
        tasksRes.json(),
      ]);

      setStatus(statusData);
      setJobs(jobsData.jobs || []);
      setWeights(weightsData.weights || []);
      setTraining(trainingData.training || []);
      setProjects(projectsData.projects || []);
      setTasks(tasksData.tasks || []);
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeJobs = jobs.filter((j) => j.enabled);
  const activeTasks = tasks.filter((t) => t.state !== "done");
  const latestWeight = weights[0];
  const latestTraining = training[0];

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setEditForm({
      name: project.name,
      status: project.status,
      nextAction: project.nextAction,
      description: project.description || "",
    });
  };

  const handleSaveProject = async () => {
    if (!editingProject) return;

    await fetch("/api/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingProject.name,
        updates: {
          status: editForm.status,
          nextAction: editForm.nextAction,
          description: editForm.description,
        },
      }),
    });

    setEditingProject(null);
    fetchData();
  };

  const handleCreateProject = async () => {
    if (!editForm.name.trim()) return;

    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editForm.name,
        status: editForm.status || "active",
        nextAction: editForm.nextAction,
        description: editForm.description,
      }),
    });

    setEditForm({ name: "", status: "active", nextAction: "", description: "" });
    setEditingProject(null);
    fetchData();
  };

  if (loading) return <div className="p-6 text-muted-foreground">Loading dashboard...</div>;

  return (
    <div className="min-h-full bg-background p-6 relative">
      {/* Edit Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setEditingProject(null)}>
          <div className="w-full max-w-md rounded-xl border border-border/50 bg-card/90 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{editingProject.name === "__NEW__" ? "New Project" : "Edit Project"}</h2>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Name</label>
                <input
                  className="w-full rounded-md border border-border/50 bg-background px-3 py-2 text-sm"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  disabled={editingProject.name !== "__NEW__"}
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Status</label>
                <select
                  className="w-full rounded-md border border-border/50 bg-background px-3 py-2 text-sm"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="active">active</option>
                  <option value="building">building</option>
                  <option value="setting-up">setting-up</option>
                  <option value="paused">paused</option>
                  <option value="complete">complete</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Action</label>
                <input
                  className="w-full rounded-md border border-border/50 bg-background px-3 py-2 text-sm"
                  value={editForm.nextAction}
                  onChange={(e) => setEditForm({ ...editForm, nextAction: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Description</label>
                <textarea
                  className="w-full rounded-md border border-border/50 bg-background px-3 py-2 text-sm min-h-[80px]"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                className="flex-1 rounded-md bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 px-4 py-2 text-sm hover:bg-cyan-500/30 transition-colors"
                onClick={editingProject.name === "__NEW__" ? handleCreateProject : handleSaveProject}
              >
                {editingProject.name === "__NEW__" ? "Create" : "Save"}
              </button>
              <button
                className="flex-1 rounded-md bg-muted/20 border border-border/30 px-4 py-2 text-sm hover:bg-muted/30 transition-colors"
                onClick={() => setEditingProject(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">DASHBOARD</h1>
          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
            {new Date().toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" })}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Operational overview — system status, health metrics, and active priorities.</p>
      </header>

      {/* Status Tiles */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className={`border-border/50 bg-card/60 ${PROJECT_ACCENT["Mission Control"].glow}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            {status ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Runtime</span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.6)]" />
                    <span className="text-xs text-emerald-400">Online</span>
                  </div>
                </div>
                <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Tasks</span><span className="text-xs font-mono text-foreground">{status.tasks?.succeeded ?? 0}/{status.tasks?.total ?? 0}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Sessions</span><span className="text-xs font-mono text-foreground">{status.sessions?.count ?? 0}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Heartbeat</span><span className="text-xs font-mono text-foreground">30m</span></div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No status</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(16,185,129,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Latest Weight</CardTitle>
          </CardHeader>
          <CardContent>
            {latestWeight ? (
              <div className="space-y-1">
                <div className="text-3xl font-bold">{latestWeight.weight}<span className="text-sm font-normal text-muted-foreground ml-1">kg</span></div>
                <div className="text-xs text-muted-foreground font-mono">{formatNZDate(latestWeight.date)}</div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No data</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(16,185,129,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Last Training</CardTitle>
          </CardHeader>
          <CardContent>
            {latestTraining ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{latestTraining.activity}</span>
                  <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-400">{latestTraining.date.slice(0, 3)}</Badge>
                </div>
                <div className="text-xs text-muted-foreground font-mono">{formatNZDate(latestTraining.date)}</div>
                <div className="flex gap-2 text-xs font-mono text-muted-foreground">
                  <span>{latestTraining.duration}</span><span>·</span><span>{latestTraining.distance}</span><span>·</span><span>{latestTraining.pace}</span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No data</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(6,182,212,0.08)]">
          <CardHeader className="pb-2 flex items-center justify-between">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Active Tasks</CardTitle>
            <a href="/tasks" className="text-[10px] text-cyan-400 hover:text-cyan-300 transition-colors">View All →</a>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {activeTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="flex items-center justify-between rounded-md bg-muted/20 px-2 py-1.5 border border-border/30">
                  <span className="text-xs truncate flex-1">{task.title}</span>
                  <Badge variant="outline" className={`text-[10px] ml-2 ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</Badge>
                </div>
              ))}
              {activeTasks.length === 0 && <div className="text-sm text-muted-foreground">No active tasks</div>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row — Projects + Automations */}
      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Active Projects</CardTitle>
            <button
              onClick={() => handleEditProject({ name: "__NEW__", status: "active", lastActivity: "", nextAction: "", category: "general", description: "" })}
              className="text-[10px] text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              + New
            </button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {projects.map((project) => {
                const accent = PROJECT_ACCENT[project.name] || PROJECT_ACCENT["Mission Control"];
                return (
                  <div
                    key={project.name}
                    className={`flex items-start justify-between rounded-lg bg-muted/20 px-3 py-2.5 border-l-2 ${accent.border} ${accent.glow} cursor-pointer hover:bg-muted/30 transition-colors`}
                    onClick={() => handleEditProject(project)}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">{project.name}</span>
                        <Badge variant="outline" className={`text-[10px] ${accent.border} ${accent.text} ${accent.bg}`}>{project.status}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 truncate">{project.nextAction}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader>
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Scheduled Automations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {activeJobs.slice(0, 6).map((job) => (
                <div key={job.id} className="flex items-center justify-between rounded-md bg-muted/20 px-3 py-2 border border-border/30">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_4px_rgba(6,182,212,0.6)]" />
                    <span className="text-sm">{job.name}</span>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">{job.schedule?.expr || job.expr}</div>
                </div>
              ))}
              {activeJobs.length === 0 && <div className="text-sm text-muted-foreground">No active jobs</div>}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6 bg-border/30" />

      {/* Bottom — Weight + Training */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/50 bg-card/60">
          <CardHeader>
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Weight Trend (Last 7)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {weights.slice(0, 7).map((entry) => (
                <div key={entry.date} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground font-mono text-xs">{formatNZDate(entry.date)}</span>
                  <div className="flex items-center gap-2 flex-1 mx-3">
                    <div className="flex-1 h-1.5 rounded-full bg-muted/40 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500/60" style={{ width: `${Math.max(15, (entry.weight / 130) * 100)}%` }} />
                    </div>
                  </div>
                  <span className="font-mono text-xs w-10 text-right">{entry.weight}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader>
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">Recent Training</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {training.slice(0, 5).map((entry) => (
                <div key={`${entry.date}-${entry.activity}`} className="flex items-center justify-between text-sm border-b border-border/20 pb-2 last:border-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-sm">{entry.activity}</div>
                    <div className="text-xs text-muted-foreground font-mono">{formatNZDate(entry.date)}</div>
                  </div>
                  <div className="text-xs font-mono text-muted-foreground ml-2 whitespace-nowrap">{entry.distance} · {entry.pace}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
