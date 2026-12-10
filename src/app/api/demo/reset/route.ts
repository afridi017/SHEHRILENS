import { NextRequest, NextResponse } from "next/server";
import { clearSimulatedReports, resetSimulatedReports } from "@/db/bootstrap";
import { demoActionSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    let rawBody: unknown = { action: "reset" };
    try {
      rawBody = await req.json();
    } catch {
      rawBody = { action: "reset" };
    }

    const parsed = demoActionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid demo mode action." },
        { status: 400 }
      );
    }

    const { action } = parsed.data;

    if (action === "clear") {
      const result = await clearSimulatedReports();
      return NextResponse.json({
        ok: true,
        action: "clear",
        message: `Removed ${result.deletedSimulated} simulated record(s). ${result.preservedReal} real citizen report(s) preserved untouched.`,
        ...result,
      });
    }

    const result = await resetSimulatedReports();
    return NextResponse.json({
      ok: true,
      action,
      message: `Reset demonstration dataset (${result.insertedSimulated} simulated Peshawar reports loaded). ${result.preservedReal} real citizen report(s) preserved untouched.`,
      ...result,
    });
  } catch (error) {
    console.error("POST /api/demo/reset error:", error);
    return NextResponse.json(
      { error: "Failed to manage demonstration dataset." },
      { status: 500 }
    );
  }
}
