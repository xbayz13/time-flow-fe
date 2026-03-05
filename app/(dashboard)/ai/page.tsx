"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Send, Check, Loader2, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { format } from "date-fns";
import type { AIProposal, AIActivity } from "@/lib/types";

const EXAMPLES = [
  "Tambah meeting dengan tim pukul 14:00 selama 1 jam",
  "Jadwalkan gym 1 jam di pagi sebelum meeting",
  "Blok waktu deep work 2 jam untuk coding",
  "Istirahat 30 menit setelah meeting",
];

function hasAIAccess(user: { aiAccessEnabled?: boolean; aiAccessExpiresAt?: string | null } | null): boolean {
  if (!user) return false;
  if (user.aiAccessEnabled === false) return false;
  if (user.aiAccessExpiresAt) {
    try {
      return new Date(user.aiAccessExpiresAt) > new Date();
    } catch {
      return false;
    }
  }
  return true;
}

export default function AIPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [proposal, setProposal] = useState<AIProposal | null>(null);
  const [confirming, setConfirming] = useState(false);

  const handlePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setError("");
    setProposal(null);
    setLoading(true);
    try {
      const res = await api.ai.prompt({ prompt: prompt.trim(), date });
      setProposal(res);
    } catch (err) {
      let msg = err instanceof Error ? err.message : "AI gagal memproses";
      if (err instanceof ApiError) {
        if (err.isAIAccessDenied && err.body?.message) {
          msg = err.body.message;
        } else if (err.retryAfterSeconds) {
          msg += ` Coba lagi dalam ${err.retryAfterSeconds} detik.`;
        }
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleOptimize = async () => {
    setError("");
    setProposal(null);
    setLoading(true);
    try {
      const res = await api.ai.optimize(date);
      setProposal(res);
    } catch (err) {
      let msg = err instanceof Error ? err.message : "Optimasi gagal";
      if (err instanceof ApiError) {
        if (err.isAIAccessDenied && err.body?.message) {
          msg = err.body.message;
        } else if (err.retryAfterSeconds) {
          msg += ` Coba lagi dalam ${err.retryAfterSeconds} detik.`;
        }
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!proposal?.data?.new_activities?.length) return;
    setConfirming(true);
    setError("");
    try {
      const activities = proposal.data.new_activities.map((a: AIActivity) => ({
        title: a.title,
        start: a.start,
        end: a.end,
        startTime: a.start,
        endTime: a.end,
        isFixed: a.is_fixed,
        category: a.category,
        priority: a.priority,
      }));
      const res = await api.ai.confirm({ activities });
      toast.success(res.message ?? "Jadwal berhasil disimpan");
      router.push(`/?date=${date}&success=1`);
    } catch (err) {
      const msg = err instanceof ApiError && err.isAIAccessDenied && err.body?.message
        ? err.body.message
        : err instanceof Error ? err.message : "Konfirmasi gagal";
      setError(msg);
      toast.error(msg);
    } finally {
      setConfirming(false);
    }
  };

  const noAccess = !hasAIAccess(user);

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {noAccess && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="font-medium text-amber-200">Akses AI tidak tersedia</p>
            <p className="text-sm text-amber-200/80 mt-1">
              {user?.aiAccessEnabled === false
                ? "Akses AI dinonaktifkan untuk akun Anda. Hubungi admin untuk mengaktifkan."
                : user?.aiAccessExpiresAt
                  ? `Subscription AI Anda telah kedaluwarsa (${format(new Date(user.aiAccessExpiresAt), "d MMM yyyy")}). Perpanjang untuk melanjutkan akses.`
                  : "Anda tidak memiliki akses ke fitur AI."}
            </p>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
            <Sparkles className="w-6 h-6" />
          </div>
          AI Assistant
        </h1>
        <p className="text-zinc-500 text-sm mt-1">
          Jelaskan jadwal dalam bahasa natural, AI akan mengatur untuk kamu
        </p>
      </div>

      <form onSubmit={handlePrompt} className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Tanggal
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full max-w-xs px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Deskripsi jadwal
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Contoh: Tambah meeting dengan tim pukul 14:00 selama 1 jam"
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 resize-none"
          />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading || !prompt.trim() || noAccess}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            {loading ? "Memproses..." : "Generate"}
          </button>
          <button
            type="button"
            onClick={handleOptimize}
            disabled={loading || noAccess}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-medium transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            Optimize Jadwal
          </button>
        </div>
      </form>

      <div className="mb-6">
        <p className="text-sm text-zinc-500 mb-2">Contoh prompt:</p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setPrompt(ex)}
              className="px-3 py-2 rounded-lg bg-zinc-800/80 border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-cyan-500/30 text-sm transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {proposal && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 overflow-hidden">
          <div className="p-4 border-b border-zinc-800 bg-cyan-500/5">
            <p className="text-sm font-medium text-cyan-400">
              {proposal.action.replace(/_/g, " ")}
            </p>
            <p className="text-zinc-300 text-sm mt-1">{proposal.summary}</p>
            {proposal.ai_reasoning && (
              <p className="text-zinc-500 text-xs mt-2 italic">
                {proposal.ai_reasoning}
              </p>
            )}
          </div>

          <div className="p-4 space-y-3">
            <p className="text-sm font-medium text-zinc-400">
              Aktivitas yang akan ditambahkan:
            </p>
            {proposal.data.new_activities.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/80 border border-zinc-800"
              >
                <div>
                  <p className="font-medium text-zinc-100">{a.title}</p>
                  <p className="text-xs text-zinc-500 font-mono">
                    {a.startDisplay ?? format(new Date(a.start), "HH:mm")} – {a.endDisplay ?? format(new Date(a.end), "HH:mm")} • {a.category}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg bg-zinc-800 text-zinc-400">
                  {a.is_fixed ? "Fixed" : "Flexible"}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-zinc-800 flex gap-3">
            <button
              onClick={() => setProposal(null)}
              className="flex-1 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              Batal
            </button>
            <button
              onClick={handleConfirm}
              disabled={confirming || noAccess}
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {confirming ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
              {confirming ? "Menyimpan..." : "Konfirmasi & Simpan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
