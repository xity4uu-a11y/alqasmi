import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { getAllRoadmapTasks, getDb, mapTaskRow } from "@/lib/db";

const createSchema = z.object({
  phase: z.string().min(2),
  week_label: z.string().min(2),
  title: z.string().min(3),
  description: z.string().min(5),
  category: z.string().min(2),
  due_day: z.number().int().min(1).max(365),
});

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["pending", "in_progress", "done"]).optional(),
  owner_note: z.string().nullable().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ tasks: getAllRoadmapTasks() });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid task payload" }, { status: 400 });
    }
    const d = parsed.data;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO roadmap_tasks (phase, week_label, title, description, category, status, due_day, owner_note)
         VALUES (?, ?, ?, ?, ?, 'pending', ?, '')`
      )
      .run(d.phase, d.week_label, d.title, d.description, d.category, d.due_day);
    const created = db.prepare("SELECT * FROM roadmap_tasks WHERE id = ?").get(Number(res.lastInsertRowid));
    return NextResponse.json({ task: mapTaskRow(created!) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/roadmap error:", err);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid task update" }, { status: 400 });
    }
    const db = getDb();
    const row = db.prepare("SELECT * FROM roadmap_tasks WHERE id = ?").get(parsed.data.id);
    if (!row) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    const current = mapTaskRow(row);
    db.prepare("UPDATE roadmap_tasks SET status = ?, owner_note = ? WHERE id = ?").run(
      parsed.data.status ?? current.status,
      parsed.data.owner_note !== undefined ? parsed.data.owner_note : current.owner_note,
      current.id
    );
    const updated = db.prepare("SELECT * FROM roadmap_tasks WHERE id = ?").get(current.id);
    return NextResponse.json({ task: mapTaskRow(updated!) });
  } catch (err) {
    console.error("PATCH /api/admin/roadmap error:", err);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}
