"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Task {
  id: string;
  title: string;
  project: string;
  state: "backlog" | "today" | "in-progress" | "done" | "blocked";
  priority: "P0" | "P1" | "P2" | "P3";
  created: string;
  due?: string;
  notes?: string;
  completedAt?: string;
}

const COLUMNS: { key: Task["state"]; label: string; color: string }[] = [
  { key: "backlog", label: "BACKLOG", color: "text-slate-400" },
  { key: "today", label: "TODAY", color: "text-cyan-400" },
  { key: "in-progress", label: "IN PROGRESS", color: "text-amber-400" },
  { key: "done", label: "DONE", color: "text-emerald-400" },
  { key: "blocked", label: "BLOCKED", color: "text-rose-400" },
];

const PRIORITY_COLORS: Record<string, string> = {
  P0: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  P1: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  P2: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  P3: "bg-slate-500/20 text-slate-400 border-slate-500/30",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState({
    title: "",
    project: "Mission Control",
    state: "backlog" as Task["state"],
    priority: "P2" as Task["priority"],
    notes: "",
  });

  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => {
        setTasks(data.tasks || []);
        setLoading(false);
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTask),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks([...tasks, data.task]);
      setNewTask({
        title: "",
        project: "Mission Control",
        state: "backlog",
        priority: "P2",
        notes: "",
      });
    }
  };

  const moveTask = async (id: string, state: Task["state"]) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks(tasks.map((t) => (t.id === id ? data.task : t)));
    }
  };

  const deleteTask = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTasks(tasks.filter((t) => t.id !== id));
    }
  };

  const tasksByColumn = (state: Task["state"]) =>
    tasks.filter((t) => t.state === state);

  if (loading) return <div className="p-6 text-muted-foreground">Loading tasks...</div>;

  return (
    <div className="min-h-full bg-background p-6">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">TASKS</h1>
          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
            {tasks.length} total
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Operational task board. Move tasks between states, set priorities, track what
          matters.
        </p>
      </header>

      {/* New Task Form */}
      <Card className="mb-6 border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-sm font-medium uppercase tracking-wider">
            New Task
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs text-muted-foreground block mb-1">Title</label>
              <input
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full rounded-md bg-muted/50 border border-border px-3 py-2 text-sm"
                placeholder="What needs doing?"
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Project</label>
              <select
                value={newTask.project}
                onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                className="rounded-md bg-muted/50 border border-border px-3 py-2 text-sm"
              >
                <option>Mission Control</option>
                <option>Dunedin Half Marathon</option>
                <option>Home Assistant</option>
                <option>Ledger</option>
                <option>General</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Priority</label>
              <select
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask({ ...newTask, priority: e.target.value as Task["priority"] })
                }
                className="rounded-md bg-muted/50 border border-border px-3 py-2 text-sm"
              >
                <option value="P0">P0 — Critical</option>
                <option value="P1">P1 — High</option>
                <option value="P2">P2 — Normal</option>
                <option value="P3">P3 — Low</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">State</label>
              <select
                value={newTask.state}
                onChange={(e) =>
                  setNewTask({ ...newTask, state: e.target.value as Task["state"] })
                }
                className="rounded-md bg-muted/50 border border-border px-3 py-2 text-sm"
              >
                <option value="backlog">Backlog</option>
                <option value="today">Today</option>
                <option value="in-progress">In Progress</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
            <button
              type="submit"
              className="rounded-md bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 px-4 py-2 text-sm font-medium hover:bg-cyan-500/30 transition-colors"
            >
              Create Task
            </button>
          </form>
        </CardContent>
      </Card>

      <Separator className="my-6 bg-border/50" />

      {/* Kanban Board */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-3 lg:grid-cols-5">
        {COLUMNS.map((col) => (
          <div key={col.key} className="flex flex-col gap-2">
            <div className={`text-xs font-medium uppercase tracking-wider ${col.color}`}>
              {col.label} · {tasksByColumn(col.key).length}
            </div>
            {tasksByColumn(col.key).map((task) => (
              <Card
                key={task.id}
                className="border-border/50 bg-card/60 hover:bg-card/80 transition-colors"
              >
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium leading-tight">{task.title}</span>
                    <Badge
                      variant="outline"
                      className={`text-xs ${PRIORITY_COLORS[task.priority]}`}
                    >
                      {task.priority}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">{task.project}</div>
                  {task.notes && (
                    <div className="text-xs text-muted-foreground line-clamp-2">
                      {task.notes}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {COLUMNS.filter((c) => c.key !== task.state).map((c) => (
                      <button
                        key={c.key}
                        onClick={() => moveTask(task.id, c.key)}
                        className="text-[10px] rounded px-1.5 py-0.5 bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                      >
                        → {c.label}
                      </button>
                    ))}
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-[10px] rounded px-1.5 py-0.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors ml-auto"
                    >
                      ×
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
