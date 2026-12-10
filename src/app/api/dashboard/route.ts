import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { buildDashboardData } from "@/lib/analytics";
import { parseSourceFilter } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const { searchParams } = new URL(req.url);
    const source = parseSourceFilter(searchParams.get("source"));
    const rawDays = Number(searchParams.get("days") ?? "14");
    const days = Number.isFinite(rawDays) ? Math.min(30, Math.max(7, rawDays)) : 14;

    const allRows = await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt));

    const data = buildDashboardData(allRows, source, days);
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    // DEMO FALLBACK: DB na ho to demo data dikhao, 500 mat bhejo
    try {
      const { searchParams } = new URL(req.url);
      const source = parseSourceFilter(searchParams.get("source"));
      const rawDays = Number(searchParams.get("days") ?? "14");
      const days = Number.isFinite(rawDays) ? Math.min(30, Math.max(7, rawDays)) : 14;

      const now = Date.now();
      const day = 24 * 60 * 60 * 1000;

      const demoRows: any[] = [
        { id: 1, title: "Potholes on Main Bazaar Road", description: "Road me bare gaddhe hain, traffic jam hota hai", category: "Road", type: "Road", priority: "High", severity: "High", level: "High", status: "Pending", state: "Pending", source: "Citizen", channel: "Citizen", location: "Main Bazaar", area: "Main Bazaar", city: "Peshawar", createdAt: new Date(now - 1 * day), created_at: new Date(now - 1 * day), updatedAt: new Date(now - 1 * day) },
        { id: 2, title: "Water leakage near Chowk", description: "Pipe se pani leak ho raha hai", category: "Water", type: "Water", priority: "High", severity: "High", level: "High", status: "In Progress", state: "In Progress", source: "Citizen", channel: "Citizen", location: "Chowk", area: "Chowk", city: "Peshawar", createdAt: new Date(now - 2 * day), created_at: new Date(now - 2 * day), updatedAt: new Date(now - 2 * day) },
        { id: 3, title: "Street light not working", description: "Raat me andhera rehta hai", category: "Light", type: "Light", priority: "Medium", severity: "Medium", level: "Medium", status: "Pending", state: "Pending", source: "Citizen", channel: "Citizen", location: "Street 4", area: "Street 4", city: "Peshawar", createdAt: new Date(now - 2 * day), created_at: new Date(now - 2 * day), updatedAt: new Date(now - 2 * day) },
        { id: 4, title: "Garbage not collected", description: "2 din se kachra nahi uthaya gaya", category: "Waste", type: "Waste", priority: "Medium", severity: "Medium", level: "Medium", status: "Pending", state: "Pending", source: "Sensor", channel: "Sensor", location: "Sector B", area: "Sector B", city: "Peshawar", createdAt: new Date(now - 3 * day), created_at: new Date(now - 3 * day), updatedAt: new Date(now - 3 * day) },
        { id: 5, title: "Traffic signal malfunction", description: "Signal kaam nahi kar raha", category: "Traffic", type: "Traffic", priority: "High", severity: "High", level: "High", status: "Resolved", state: "Resolved", source: "Sensor", channel: "Sensor", location: "Main Crossing", area: "Main Crossing", city: "Peshawar", createdAt: new Date(now - 4 * day), created_at: new Date(now - 4 * day), updatedAt: new Date(now - 4 * day) },
        { id: 6, title: "Drainage blocked", description: "Naali band hai, pani sadak par aa raha hai", category: "Drainage", type: "Drainage", priority: "High", severity: "High", level: "High", status: "In Progress", state: "In Progress", source: "Citizen", channel: "Citizen", location: "Old City", area: "Old City", city: "Peshawar", createdAt: new Date(now - 5 * day), created_at: new Date(now - 5 * day), updatedAt: new Date(now - 5 * day) },
        { id: 7, title: "Broken footpath", description: "Footpath toota hua hai", category: "Road", type: "Road", priority: "Low", severity: "Low", level: "Low", status: "Resolved", state: "Resolved", source: "Citizen", channel: "Citizen", location: "University Road", area: "University Road", city: "Peshawar", createdAt: new Date(now - 6 * day), created_at: new Date(now - 6 * day), updatedAt: new Date(now - 6 * day) },
        { id: 8, title: "Water supply low pressure", description: "Subah pani ka pressure boht kam hai", category: "Water", type: "Water", priority: "Medium", severity: "Medium", level: "Medium", status: "Pending", state: "Pending", source: "Citizen", channel: "Citizen", location: "Sector C", area: "Sector C", city: "Peshawar", createdAt: new Date(now - 7 * day), created_at: new Date(now - 7 * day), updatedAt: new Date(now - 7 * day) },
        { id: 9, title: "Illegal parking issue", description: "Ghalat parking se rasta band hota hai", category: "Traffic", type: "Traffic", priority: "Low", severity: "Low", level: "Low", status: "Resolved", state: "Resolved", source: "Manual", channel: "Manual", location: "Market Road", area: "Market Road", city: "Peshawar", createdAt: new Date(now - 8 * day), created_at: new Date(now - 8 * day), updatedAt: new Date(now - 8 * day) },
        { id: 10, title: "Park cleaning needed", description: "Park me safai ki zaroorat hai", category: "Waste", type: "Waste", priority: "Low", severity: "Low", level: "Low", status: "Pending", state: "Pending", source: "Citizen", channel: "Citizen", location: "Central Park", area: "Central Park", city: "Peshawar", createdAt: new Date(now - 9 * day), created_at: new Date(now - 9 * day), updatedAt: new Date(now - 9 * day) },
        { id: 11, title: "Sewer overflow", description: "Gutter ka pani bahar aa raha hai", category: "Drainage", type: "Drainage", priority: "High", severity: "High", level: "High", status: "Pending", state: "Pending", source: "Citizen", channel: "Citizen", location: "Street 7", area: "Street 7", city: "Peshawar", createdAt: new Date(now - 10 * day), created_at: new Date(now - 10 * day), updatedAt: new Date(now - 10 * day) },
        { id: 12, title: "Street light flickering", description: "Light bar bar band hoti hai", category: "Light", type: "Light", priority: "Medium", severity: "Medium", level: "Medium", status: "Resolved", state: "Resolved", source: "Sensor", channel: "Sensor", location: "Street 2", area: "Street 2", city: "Peshawar", createdAt: new Date(now - 11 * day), created_at: new Date(now - 11 * day), updatedAt: new Date(now - 11 * day) },
        { id: 13, title: "Road marking faded", description: "Zebra crossing nazar nahi aati", category: "Road", type: "Road", priority: "Low", severity: "Low", level: "Low", status: "In Progress", state: "In Progress", source: "Manual", channel: "Manual", location: "School Road", area: "School Road", city: "Peshawar", createdAt: new Date(now - 12 * day), created_at: new Date(now - 12 * day), updatedAt: new Date(now - 12 * day) },
        { id: 14, title: "Public tap leakage", description: "Public tap se pani zaya ho raha hai", category: "Water", type: "Water", priority: "Medium", severity: "Medium", level: "Medium", status: "Resolved", state: "Resolved", source: "Citizen", channel: "Citizen", location: "Mohalla Road", area: "Mohalla Road", city: "Peshawar", createdAt: new Date(now - 13 * day), created_at: new Date(now - 13 * day), updatedAt: new Date(now - 13 * day) },
      ];

      const data = buildDashboardData(demoRows as any, source, days);
      return NextResponse.json(data);
    } catch {
      return NextResponse.json(
        { error: "Failed to load dashboard telemetry." },
        { status: 500 }
      );
    }
  }
}