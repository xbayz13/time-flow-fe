"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { format } from "date-fns";
import type { Schedule, ScheduleCategory } from "@/lib/types";

const CATEGORIES: { value: ScheduleCategory; label: string }[] = [
  { value: "deep_work", label: "Deep Work" },
  { value: "admin", label: "Admin" },
  { value: "health", label: "Health" },
  { value: "social", label: "Social" },
];

interface ScheduleFormProps {
  date: string;
  scheduleId?: string | null;
  onClose: () => void;
  onSuccess: (schedule: Schedule) => void;
}

export function ScheduleForm({
  date,
  scheduleId,
  onClose,
  onSuccess,
}: ScheduleFormProps) {
  const [title, setTitle] = useState("");
  const [isFixed, setIsFixed] = useState(false);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [category, setCategory] = useState<ScheduleCategory>("admin");
  const [priority, setPriority] = useState(3);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose]);

  useEffect(() => {
    if (scheduleId) {
      setFetching(true);
      api.schedules
        .list(date)
        .then((res) => {
          const s = res.schedules.find((x) => x.id === scheduleId);
          if (s) {
            setTitle(s.title);
            setIsFixed(s.isFixed);
            setStartTime(format(new Date(s.startTime), "HH:mm"));
            setEndTime(format(new Date(s.endTime), "HH:mm"));
            setCategory(s.category);
            setPriority(s.priority);
          }
        })
        .catch(console.error)
        .finally(() => setFetching(false));
    }
  }, [scheduleId, date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const startStr = `${date}T${startTime}:00`;
    const endStr = `${date}T${endTime}:00`;
    const startUtc = new Date(startStr);
    const endUtc = new Date(endStr);

    try {
      if (scheduleId) {
        const updated = await api.schedules.update(scheduleId, {
          title,
          isFixed,
          startTime: startUtc.toISOString(),
          endTime: endUtc.toISOString(),
          category,
          priority,
        });
        onSuccess(updated);
      } else {
        const created = await api.schedules.create({
          title,
          isFixed,
          startTime: startUtc.toISOString(),
          endTime: endUtc.toISOString(),
          category,
          priority,
        });
        onSuccess(created);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.body?.message ?? err.message
          : err instanceof Error
            ? err.message
            : "Terjadi kesalahan";
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-100">
            {scheduleId ? "Edit Jadwal" : "Tambah Jadwal"}
          </h2>
          <button
            onClick={handleClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {fetching && (
            <div className="flex items-center justify-center py-8 gap-2 text-zinc-400 text-sm">
              <Loader2 className="w-5 h-5 animate-spin" />
              Memuat data...
            </div>
          )}
          {!fetching && error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Judul
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Meeting, gym, dll"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Mulai
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Selesai
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Prioritas (1–5)
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <p className="text-xs text-zinc-500 mt-1">{priority}</p>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isFixed}
              onChange={(e) => setIsFixed(e.target.checked)}
              className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-cyan-500 focus:ring-cyan-500/50"
            />
            <span className="text-sm text-zinc-400">
              Jadwal tetap (tidak bisa di-overlap)
            </span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan...
                </>
              ) : scheduleId ? (
                "Simpan"
              ) : (
                "Tambah"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
