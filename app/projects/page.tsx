"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Project {
  name: string;
  status: string;
  lastActivity: string;
  nextAction: string;
  category: string;
  description?: string;
  metrics?: { label: string; value: string }[];
}

const PROJECT_ACCENT: Record<string, { border: string; glow: string; bg: string; text: string }> = {
  "Dunedin Half Marathon": { border: "border-emerald-500/30", glow: "shadow-[0_0_12px_rgba(16,185,129,0.08)]", bg: "bg-emerald-500/5", text: "text-emerald-400" },
  "Home Assistant": { border: "border-amber-500/30", glow: "shadow-[0_0_12px_rgba(245,158,11,0.08)]", bg: "bg-amber-500/5", text: "text-amber-400" },
  "Mission Control": { border: "border-cyan-500/30", glow: "shadow-[0_0_12px_rgba(6,182,212,0.08)]", bg: "bg-cyan-500/5", text: "text-cyan-400" },
  "Vector (Work Instance)": { border: "border-violet-500/30", glow: "shadow-[0_0_12px_rgba(139,92,246,0.08)]", bg: "bg-violet-500/5", text: "text-violet-400" },
  Ledger: { border: "border-rose-500/30", glow: "shadow-[0_0_12px_rgba(244,63,94,0.08)]", bg: "bg-rose-500/5", text: "text-rose-400" },
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/tasks").then((r) => r.json()),
    ]).then(([projectsData, tasksData]) => {
      setProjects(projectsData.projects || []);
      setTasks(tasksData.tasks || []);
      setLoading(false);
    });
  }, []);

  const tasksForProject = (name: string) => tasks.filter((t) => t.project === name && t.state !== "done");

  const statusOrder: Record<string, number> = {
    building: 0,
    active: 1,
    "setting-up": 2,
  };

  const sortedProjects = [...projects].sort((a, b) => {
    return (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99);
  });

  if (loading) return <div className="p-6 text-muted-foreground">Loading projects...</div>;

  return (
    <div className="min-h-full bg-background p-6">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">PROJECTS</h1>
          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
            {projects.length} active
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Strategic initiatives, current status, and next actions.
        </p>
      </header>

      <div className="space-y-4">
        {sortedProjects.map((project) => {
          const accent = PROJECT_ACCENT[project.name] || PROJECT_ACCENT["Mission Control"];
          const projectTasks = tasksForProject(project.name);

          return (
            <Card
              key={project.name}
              className={`border-border/50 bg-card/60 ${accent.glow}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-1 h-8 rounded-full ${accent.bg} ${accent.border} border`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{project.name}</span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${accent.border} ${accent.text} ${accent.bg}`}
                        >
                          {project.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Last activity: {project.lastActivity}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {projectTasks.length} active tasks
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Next Action */}
                  <div className="rounded-lg bg-muted/20 px-3 py-2.5 border border-border/30">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                      Next Action
                    </div>
                    <div className="text-sm">{project.nextAction}</div>
                  </div>

                  {/* Active Tasks */}
                  {projectTasks.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Active Tasks
                      </div>
                      {projectTasks.map((task: any) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between rounded-md bg-muted/20 px-2 py-1.5 border border-border/30"
                        >
                          <span className="text-xs truncate">{task.title}</span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              task.priority === "P0"
                                ? "border-rose-500/30 text-rose-400"
                                : task.priority === "P1"
                                ? "border-amber-500/30 text-amber-400"
                                : "border-cyan-500/30 text-cyan-400"
                            }`}
                          >
                            {task.priority}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Description if available */}
                  {project.description && (
                    <div className="text-sm text-muted-foreground">{project.description}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
