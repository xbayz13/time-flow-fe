"use client";

import { useState, useEffect } from "react";
import { Settings, Save, Loader2, Sparkles, CheckCircle, XCircle, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import type { UserProfile } from "@/lib/types";

export default function SettingsPage() {
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [timezone, setTimezone] = useState("Asia/Jakarta");
  const [sleepStart, setSleepStart] = useState("22:00");
  const [aiAccess, setAiAccess] = useState<Pick<UserProfile, "aiAccessEnabled" | "aiAccessExpiresAt" | "aiAccessPermanent"> | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setFetching(true);
    api.user
      .profile()
      .then((p) => {
        setBufferMinutes(p.bufferMinutes);
        setTimezone(p.timezone);
        setSleepStart(p.sleepStart);
        setAiAccess({
          aiAccessEnabled: p.aiAccessEnabled,
          aiAccessExpiresAt: p.aiAccessExpiresAt,
          aiAccessPermanent: p.aiAccessPermanent,
        });
      })
      .catch(() => setError("Gagal memuat pengaturan"))
      .finally(() => setFetching(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    setError("");
    try {
      await api.user.settings({ bufferMinutes, timezone, sleepStart });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
            <Settings className="w-6 h-6" />
          </div>
          Settings
        </h1>
        <p className="text-zinc-500 text-sm mt-1">
          Buffer waktu, timezone, dan waktu tidur untuk optimasi AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {fetching && (
          <div className="flex items-center gap-2 py-4 text-zinc-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin" />
            Memuat pengaturan...
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}
        {!fetching && (
        <>
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Buffer antar aktivitas (menit)
          </label>
          <p className="text-xs text-zinc-500 mb-2">
            Waktu jeda minimum antara jadwal. 5–45 menit.
          </p>
          <input
            type="number"
            min={5}
            max={45}
            value={bufferMinutes}
            onChange={(e) => setBufferMinutes(Number(e.target.value))}
            className="w-full max-w-[200px] px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="Asia/Jakarta">Asia/Jakarta</option>
            <option value="Asia/Singapore">Asia/Singapore</option>
            <option value="UTC">UTC</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Waktu mulai tidur (HH:mm)
          </label>
          <p className="text-xs text-zinc-500 mb-2">
            AI akan menghindari jadwal di waktu tidur
          </p>
          <input
            type="time"
            value={sleepStart}
            onChange={(e) => setSleepStart(e.target.value)}
            className="w-full max-w-[200px] px-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        {aiAccess && (
          <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="font-medium text-zinc-200">Status Akses AI</h3>
            </div>
            <div className="space-y-2 text-sm">
              {aiAccess.aiAccessEnabled === false ? (
                <div className="flex items-center gap-2 text-amber-400">
                  <XCircle className="w-4 h-4" />
                  <span>Akses AI dinonaktifkan. Hubungi admin untuk mengaktifkan.</span>
                </div>
              ) : aiAccess.aiAccessPermanent ? (
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle className="w-4 h-4" />
                  <span>Akses permanen</span>
                </div>
              ) : aiAccess.aiAccessExpiresAt ? (
                (() => {
                  const expiresAt = new Date(aiAccess.aiAccessExpiresAt);
                  const isExpired = expiresAt < new Date();
                  return (
                    <div className={`flex items-center gap-2 ${isExpired ? "text-amber-400" : ""}`}>
                      <Clock className="w-4 h-4" />
                      <span>
                        {isExpired
                          ? `Subscription kedaluwarsa pada ${format(expiresAt, "d MMMM yyyy", { locale: id })}. Perpanjang untuk melanjutkan akses.`
                          : (
                            <>
                              Berlangganan hingga{" "}
                              <span className="font-medium text-zinc-100">
                                {format(expiresAt, "d MMMM yyyy", { locale: id })}
                              </span>
                            </>
                          )}
                      </span>
                    </div>
                  );
                })()
              ) : (
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle className="w-4 h-4" />
                  <span>Akses AI aktif</span>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || fetching}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-900 font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Save className="w-5 h-5" />
          )}
          {saved ? "Pengaturan tersimpan!" : loading ? "Menyimpan..." : "Simpan"}
        </button>
        </>
        )}
      </form>
    </div>
  );
}
