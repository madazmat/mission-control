import { NextResponse } from "next/server";
import { getSystemStatus } from "@/lib/data";

export async function GET() {
  const status = getSystemStatus();
  return NextResponse.json(status);
}
