import { NextResponse } from "next/server";
import { getTrainingHistory } from "@/lib/data";

export async function GET() {
  const training = getTrainingHistory();
  return NextResponse.json({ training });
}
