import { NextResponse } from "next/server";
import { requireAuth } from "@/app/lib/auth";
import { getSchedules } from "@/app/lib/db";

export async function GET(req: Request) {
  try {
    const userId = await requireAuth();

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (!start || !end) {
      return NextResponse.json(
        { schedules: [] },
        { status: 400 }
      );
    }

    const schedules = await getSchedules(
      userId,
      new Date(start),
      new Date(end)
    );

    return NextResponse.json({ schedules });
  } catch (err) {
    return NextResponse.json(
      { schedules: [] },
      { status: 500 }
    );
  }
}
