import fs from "fs";
import path from "path";

const TASKS_FILE = path.join(process.cwd(), "..", "mission-control-tasks.json");

export interface Task {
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

function readTasks(): Task[] {
  try {
    if (!fs.existsSync(TASKS_FILE)) return [];
    const raw = fs.readFileSync(TASKS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeTasks(tasks: Task[]) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

export function getTasks(): Task[] {
  return readTasks();
}

export function getTasksByState(state: Task["state"]): Task[] {
  return readTasks().filter((t) => t.state === state);
}

export function createTask(task: Omit<Task, "id" | "created">): Task {
  const tasks = readTasks();
  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    created: new Date().toISOString().slice(0, 10),
  };
  tasks.push(newTask);
  writeTasks(tasks);
  return newTask;
}

export function updateTask(id: string, updates: Partial<Omit<Task, "id" | "created">>): Task | null {
  const tasks = readTasks();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates };
  if (updates.state === "done" && !tasks[idx].completedAt) {
    tasks[idx].completedAt = new Date().toISOString();
  }
  writeTasks(tasks);
  return tasks[idx];
}

export function deleteTask(id: string): boolean {
  const tasks = readTasks();
  const filtered = tasks.filter((t) => t.id !== id);
  if (filtered.length === tasks.length) return false;
  writeTasks(filtered);
  return true;
}

export function getProjects(): string[] {
  const tasks = readTasks();
  const projects = new Set(tasks.map((t) => t.project));
  return Array.from(projects).sort();
}
