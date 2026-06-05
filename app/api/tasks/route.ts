import { NextRequest, NextResponse } from "next/server";
import { getTasks, createTask, Task } from "@/lib/tasks";

export async function GET() {
  const tasks = getTasks();
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, project, state, priority, due, notes } = body;

  if (!title || !project || !state || !priority) {
    return NextResponse.json(
      { error: "Missing required fields: title, project, state, priority" },
      { status: 400 }
    );
  }

  const task = createTask({ title, project, state, priority, due, notes });
  return NextResponse.json({ task }, { status: 201 });
}
