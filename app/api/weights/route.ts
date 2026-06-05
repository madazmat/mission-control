import { NextResponse } from "next/server";
import { getWeightLog } from "@/lib/data";

export async function GET() {
  const weights = getWeightLog();
  return NextResponse.json({ weights });
}
