import { NextResponse } from "next/server";
import { getCronJobs } from "@/lib/data";

export async function GET() {
  const jobs = getCronJobs();
  return NextResponse.json({ jobs });
}
