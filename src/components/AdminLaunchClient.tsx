"use client";

import React, { useMemo, useState } from "react";
import { Check, CheckCircle2, Circle, Clock, Plus, Save } from "lucide-react";
import { formatPKR } from "@/lib/constants";
import type { BudgetItem, RoadmapTask, TaskStatus } from "@/lib/types";

export function AdminLaunchClient({
  initialTasks,
  initialBudget,
}: {
  initialTasks: RoadmapTask[];
  initialBudget: BudgetItem[];
}) {
  const [tasks, setTasks] = useState<RoadmapTask[]>(initialTasks);
  const [budget, setBudget] = useState<BudgetItem[]>(initialBudget);
  const [budgetMode, setBudgetMode] = useState<"standard" | "lean">("standard");
  const [actualEdits, setActualEdits] = useState<Record<number, number>>({});
  const [savedBudgetId, setSavedBudgetId] = useState<number | null>(null);

  // Add Task state
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskPhase, setTaskPhase] = useState("Phase 2");
  const [taskWeek, setTaskWeek] = useState("Week 3–4");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progressPct = Math.round((doneCount / Math.max(1, tasks.length)) * 100);

  const phases = useMemo(() => {
    const groups: Record<string, RoadmapTask[]> = {};
    for (const t of tasks) {
      const key = `${t.phase} · ${t.week_label}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    }
    return Object.entries(groups);
  }, [tasks]);

  const cycleTaskStatus = async (task: RoadmapTask) => {
    const next: TaskStatus =
      task.status === "pending"
        ? "in_progress"
        : task.status === "in_progress"
        ? "done"
        : "pending";
    const res = await fetch("/api/admin/roadmap", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, status: next }),
    });
    const data = await res.json();
    if (res.ok && data.task) {
      setTasks((prev) => prev.map((x) => (x.id === task.id ? data.task : x)));
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phase: taskPhase,
        week_label: taskWeek,
        title: taskTitle,
        description: taskDesc,
        category: "Execution",
        due_day: 45,
      }),
    });
    const data = await res.json();
    if (res.ok && data.task) {
      setTasks((prev) => [...prev, data.task]);
      setTaskTitle("");
      setTaskDesc("");
      setShowAddTask(false);
    }
  };

  const saveBudgetRow = async (item: BudgetItem, newStatus?: BudgetItem["status"]) => {
    const actual_pkr = actualEdits[item.id] ?? item.actual_pkr;
    const status = newStatus ?? item.status;
    const res = await fetch("/api/admin/budget", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, actual_pkr, status }),
    });
    const data = await res.json();
    if (res.ok && data.item) {
      setBudget((prev) => prev.map((b) => (b.id === item.id ? data.item : b)));
      setSavedBudgetId(item.id);
      setTimeout(() => setSavedBudgetId(null), 1400);
    }
  };

  const totalTargetBudget = budget.reduce(
    (s, b) => s + (budgetMode === "standard" ? b.planned_pkr : b.lean_pkr),
    0
  );
  const totalActualSpent = budget.reduce(
    (s, b) => s + (actualEdits[b.id] ?? b.actual_pkr),
    0
  );

  return (
    <div className="space-y-10">
      {/* Startup Budget Tracker */}
      <section className="border border-[#E5E2DA] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E2DA] pb-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F5132]">
              Startup Capital Planner (PKR)
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
              Launch Budget &amp; Spend Tracker
            </h2>
          </div>

          <div className="flex border border-[#D8D4CA] bg-[#FAFAF8] p-1 text-xs">
            <button
              type="button"
              onClick={() => setBudgetMode("standard")}
              className={`px-3.5 py-1.5 font-medium transition-colors ${
                budgetMode === "standard"
                  ? "bg-[#111111] text-white"
                  : "text-[#5C5B56] hover:text-[#111111]"
              }`}
            >
              Standard 200 pcs (~Rs 728k)
            </button>
            <button
              type="button"
              onClick={() => setBudgetMode("lean")}
              className={`px-3.5 py-1.5 font-medium transition-colors ${
                budgetMode === "lean"
                  ? "bg-[#111111] text-white"
                  : "text-[#5C5B56] hover:text-[#111111]"
              }`}
            >
              Lean 100-pc Test (~Rs 358k)
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="bg-[#F3F2EE] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
              Target Capital ({budgetMode === "standard" ? "200 pcs" : "100 pcs"})
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
              {formatPKR(totalTargetBudget)}
            </p>
          </div>
          <div className="bg-[#F3F2EE] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
              Actual Spent To Date
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#0F5132]">
              {formatPKR(totalActualSpent)}
            </p>
          </div>
          <div className="bg-[#F3F2EE] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
              Remaining Capital Runway
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
              {formatPKR(Math.max(0, totalTargetBudget - totalActualSpent))}
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DA] text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                <th className="py-3 pr-3">Line Item</th>
                <th className="px-3 py-3">Target ({budgetMode})</th>
                <th className="px-3 py-3">Actual Spent (PKR)</th>
                <th className="px-3 py-3">Status</th>
                <th className="pl-3 py-3 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DA]">
              {budget.map((b) => {
                const target = budgetMode === "standard" ? b.planned_pkr : b.lean_pkr;
                const val = actualEdits[b.id] ?? b.actual_pkr;
                return (
                  <tr key={b.id} className="hover:bg-[#FAFAF8]">
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-[#111111]">{b.item_name}</p>
                      <p className="text-[11px] text-[#5C5B56]">{b.notes}</p>
                    </td>
                    <td className="px-3 py-3.5 font-mono font-medium text-[#111111]">
                      {formatPKR(target)}
                    </td>
                    <td className="px-3 py-3.5">
                      <input
                        type="number"
                        min={0}
                        value={val}
                        onChange={(e) =>
                          setActualEdits((prev) => ({ ...prev, [b.id]: Number(e.target.value) }))
                        }
                        className="w-28 border border-[#D8D4CA] bg-white px-2.5 py-1.5 font-mono text-xs outline-none focus:border-[#111111]"
                      />
                    </td>
                    <td className="px-3 py-3.5">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          saveBudgetRow(b, e.target.value as BudgetItem["status"])
                        }
                        className="border border-[#D8D4CA] bg-white px-2 py-1.5 text-[11px] uppercase"
                      >
                        <option value="planned">Planned</option>
                        <option value="committed">Committed</option>
                        <option value="paid">Paid</option>
                      </select>
                    </td>
                    <td className="pl-3 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => saveBudgetRow(b)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          savedBudgetId === b.id
                            ? "bg-[#0F5132] text-white"
                            : "bg-[#111111] text-white"
                        }`}
                      >
                        {savedBudgetId === b.id ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Save className="h-3 w-3" />
                        )}
                        {savedBudgetId === b.id ? "Saved" : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 90-Day Interactive Execution Plan */}
      <section className="border border-[#E5E2DA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] pb-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
              Interactive Playbook · Click any milestone to toggle status
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
              90-Day Launch Roadmap ({doneCount}/{tasks.length} Done · {progressPct}%)
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowAddTask((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Milestone
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full bg-[#F3F2EE]">
          <div
            className="h-full bg-[#0F5132] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {showAddTask && (
          <form
            onSubmit={handleAddTask}
            className="mt-5 grid grid-cols-1 gap-3 border border-[#E5E2DA] bg-[#FAFAF8] p-4 sm:grid-cols-4"
          >
            <select
              value={taskPhase}
              onChange={(e) => setTaskPhase(e.target.value)}
              className="border border-[#D8D4CA] bg-white px-3 py-2 text-xs"
            >
              <option value="Phase 1">Phase 1</option>
              <option value="Phase 2">Phase 2</option>
              <option value="Phase 3">Phase 3</option>
              <option value="Phase 4">Phase 4</option>
              <option value="Phase 5">Phase 5</option>
            </select>
            <input
              required
              placeholder="Timeline (e.g. Week 3–4)"
              value={taskWeek}
              onChange={(e) => setTaskWeek(e.target.value)}
              className="border border-[#D8D4CA] bg-white px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Milestone Title *"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="border border-[#D8D4CA] bg-white px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              required
              placeholder="Action details *"
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="border border-[#D8D4CA] bg-white px-3 py-2 text-xs sm:col-span-3"
            />
            <button
              type="submit"
              className="bg-[#111111] py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              Add Task
            </button>
          </form>
        )}

        <div className="mt-6 space-y-7">
          {phases.map(([phaseLabel, phaseTasks]) => (
            <div key={phaseLabel}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
                {phaseLabel}
              </h3>
              <div className="mt-3 space-y-2.5">
                {phaseTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => cycleTaskStatus(t)}
                    className={`flex w-full items-start gap-3.5 border p-4 text-left transition-colors ${
                      t.status === "done"
                        ? "border-[#0F5132]/25 bg-[#0F5132]/5"
                        : t.status === "in_progress"
                        ? "border-amber-300 bg-amber-50/50"
                        : "border-[#E5E2DA] bg-white hover:border-[#111111]"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {t.status === "done" ? (
                        <CheckCircle2 className="h-4 w-4 text-[#0F5132]" />
                      ) : t.status === "in_progress" ? (
                        <Clock className="h-4 w-4 text-amber-700" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#A3A19A]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            t.status === "done"
                              ? "text-[#0F5132] line-through"
                              : "text-[#111111]"
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5B56]">
                          {t.category} · {t.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5C5B56]">{t.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
