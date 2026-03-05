"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { format, addDays, subDays, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Schedule, BurnoutWarning } from "@/lib/types";
import { ScheduleForm } from "@/components/ScheduleForm";
import { ScheduleCard } from "@/components/ScheduleCard";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const CATEGORY_COLORS: Record<string, string> = {
  deep_work: "bg-violet-500/20 border-violet-500/40 text-violet-300",
  admin: "bg-amber-500/20 border-amber-500/40 text-amber-300",
  health: "bg-emerald-500/20 border-emerald-500/40 text-emerald-300",
  social: "bg-cyan-500/20 border-cyan-500/40 text-cyan-300",
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function getCategoryStyle(category: string) {
  return CATEGORY_COLORS[category] ?? "bg-zinc-500/20 border-zinc-500/40 text-zinc-300";
}

export default function SchedulePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  useAuth();
  const [date, setDate] = useState(new Date());
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [burnoutWarnings, setBurnoutWarnings] = useState<BurnoutWarning[]>([]);
  const [triageSuggestion, setTriageSuggestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [now, setNow] = useState(new Date());

  const dateStr = format(date, "yyyy-MM-dd");
  const viewingToday = dateStr === format(new Date(), "yyyy-MM-dd");

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg("");
    setTimeout(() => setSuccessMsg(""), 3000);
  };
  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 5000);
  };

  useEffect(() => {
    const dateParam = searchParams.get("date");
    const hasSuccess = searchParams.has("success");
    if (dateParam) {
      try {
        const parsed = parseISO(dateParam);
        if (!isNaN(parsed.getTime())) setDate(parsed);
      } catch {
        // ignore invalid date
      }
    }
    // Clean success param from URL after reading (from AI redirect)
    if (hasSuccess) {
      const cleanPath = dateParam ? `/?date=${dateParam}` : "/";
      router.replace(cleanPath);
    }
  }, [searchParams, router]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.schedules.list(dateStr, true);
        setSchedules(res.schedules);
        setBurnoutWarnings(res.burnoutWarnings ?? []);
        setTriageSuggestion(res.triage?.suggestion ?? null);
      } catch {
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [dateStr]);

  const handleDeleteClick = (id: string) => {
    setDeleteTargetId(id);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    const id = deleteTargetId;
    setDeleteTargetId(null);
    try {
      const res = await api.schedules.delete(id);
      setSchedules((s) => s.filter((x) => x.id !== id));
      showSuccess(res.message ?? "Jadwal berhasil dihapus");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  const handleCreated = (newSchedule: Schedule & { message?: string }) => {
    setSchedules((s) => [...s, newSchedule].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()));
    setShowForm(false);
    showSuccess(newSchedule.message ?? "Jadwal berhasil ditambahkan");
  };

  const handleUpdated = (updated: Schedule & { message?: string }) => {
    setSchedules((s) =>
      s.map((x) => (x.id === updated.id ? updated : x)).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    );
    setEditingId(null);
    showSuccess(updated.message ?? "Jadwal berhasil diperbarui");
  };

  const getSchedulePosition = (schedule: Schedule) => {
    const startLocal = new Date(schedule.startTime);
    const endLocal = new Date(schedule.endTime);
    const topPx = (startLocal.getHours() + startLocal.getMinutes() / 60) * 64;
    const durationHours = (endLocal.getHours() + endLocal.getMinutes() / 60) - (startLocal.getHours() + startLocal.getMinutes() / 60);
    const heightPx = Math.max(durationHours * 64, 32);
    return { top: topPx, height: heightPx };
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-50">Schedule</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Kelola jadwal harian dengan time blocking
          </p>
        </div>

          <div className="flex items-center gap-3">
          {!viewingToday && (
            <button
              onClick={() => setDate(new Date())}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-colors text-sm font-medium"
              title="Pindah ke hari ini"
            >
              <Calendar className="w-4 h-4" />
              Hari ini
            </button>
          )}
          <div className="flex items-center gap-2 bg-zinc-900/80 rounded-xl border border-zinc-800 p-1">
            <button
              onClick={() => setDate(subDays(date, 1))}
              className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-4 py-2 min-w-[180px] text-center">
              <span className="font-medium text-zinc-100">
                {format(date, "EEEE, d MMM yyyy", { locale: id })}
              </span>
              {viewingToday && (
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                  Hari ini
                </span>
              )}
            </div>
            <button
              onClick={() => setDate(addDays(date, 1))}
              className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <a
            href="/ai"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-colors text-sm font-medium"
          >
            <Sparkles className="w-4 h-4" />
            AI
          </a>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-semibold text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {errorMsg}
        </div>
      )}

      {(burnoutWarnings.length > 0 || triageSuggestion) && (
        <div className="mb-6 space-y-2">
          {burnoutWarnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200/90 text-sm"
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              {w.suggestion}
            </div>
          ))}
          {triageSuggestion && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-200/90 text-sm">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              {triageSuggestion}
            </div>
          )}
        </div>
      )}

      <div className="relative rounded-2xl border border-zinc-800 bg-zinc-950/50 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-[600px]">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex">
            <div className="w-16 flex-shrink-0 border-r border-zinc-800">
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="h-16 flex items-start justify-end pr-2 pt-1 text-xs text-zinc-500 font-mono"
                >
                  {h.toString().padStart(2, "0")}:00
                </div>
              ))}
            </div>

            <div className="flex-1 relative min-h-[1536px]" style={{ height: HOURS.length * 64 }}>
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="h-16 border-b border-zinc-800/50"
                  style={{ gridRow: h }}
                />
              ))}

              {viewingToday && (() => {
                const nowTop = (now.getHours() + now.getMinutes() / 60) * 64 - 2;
                return (
                  <div
                    className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
                    style={{ top: nowTop }}
                  >
                    <div className="absolute left-2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
                    <div className="absolute left-4 right-0 h-0.5 bg-cyan-500/90" />
                    <span
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-cyan-400 bg-zinc-950/95 px-1.5 py-0.5 rounded border border-cyan-500/30"
                      title="Jam sekarang"
                    >
                      {format(now, "HH:mm")}
                    </span>
                  </div>
                );
              })()}

              {schedules.map((schedule) => {
                const pos = getSchedulePosition(schedule);
                return (
                  <div
                    key={schedule.id}
                    className="absolute left-2 right-2 rounded-lg border overflow-hidden group"
                    style={{
                      top: pos.top,
                      height: pos.height,
                    }}
                  >
                    <ScheduleCard
                      schedule={schedule}
                      categoryStyle={getCategoryStyle(schedule.category)}
                      onEdit={() => setEditingId(schedule.id)}
                      onDelete={() => handleDeleteClick(schedule.id)}
                      compact={pos.height < 48}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {schedules.length === 0 && !loading && (
        <div className="mt-8 text-center py-16 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/30">
          <div className="inline-flex p-4 rounded-2xl bg-zinc-800/50 mb-4">
            <Sparkles className="w-12 h-12 text-zinc-500" />
          </div>
          <p className="text-zinc-500 mb-2">Belum ada jadwal untuk hari ini</p>
          <p className="text-zinc-600 text-sm mb-6">
            Tambah jadwal manual atau gunakan AI untuk membuat jadwal dari deskripsi natural
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-medium text-sm"
            >
              Tambah jadwal
            </button>
            <a
              href="/ai"
              className="px-4 py-2 rounded-xl border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 font-medium text-sm"
            >
              Coba AI
            </a>
          </div>
        </div>
      )}

      {showForm && (
        <ScheduleForm
          date={dateStr}
          onClose={() => setShowForm(false)}
          onSuccess={handleCreated}
        />
      )}

      {editingId && (
        <ScheduleForm
          date={dateStr}
          scheduleId={editingId}
          onClose={() => setEditingId(null)}
          onSuccess={handleUpdated}
        />
      )}

      <ConfirmDialog
        open={!!deleteTargetId}
        title="Hapus jadwal"
        description="Jadwal akan dihapus secara permanen. Lanjutkan?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
