import { NextResponse } from "next/server";
import { getCalendarEvents } from "@/lib/calendar";

export async function GET() {
  const events = getCalendarEvents();
  return NextResponse.json({ events });
}
