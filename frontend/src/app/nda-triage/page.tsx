"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
} from "lucide-react";

interface NdaCheckItem {
  criterion: string;
  status: string;
  note: string;
}

interface NdaTriageResponse {
  counterparty_name: string;
  triage_verdict: string;
  detected_direction: string;
  summary: string;
  checklist: NdaCheckItem[];
  red_flags: string[];
  recommended_next_step: string;
}

export default function NdaTriagePage() {
  const [counterpartyName, setCounterpartyName] = useState(
    "PT Mitra Teknologi Nusantara"
  );
  const [ndaTypeHint, setNdaTypeHint] = useState("Auto-detect");
  const [ndaText, setNdaText] = useState(
    "Perjanjian ini bersifat satu arah di mana Penerima wajib menjaga seluruh informasi selamanya tanpa pengecualian hukum, serta menyetujui klausul non-solicitation selama 5 tahun dan yurisdiksi pengadilan di luar negeri."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<NdaTriageResponse | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/nda-triage/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          counterparty_name: counterpartyName,
          nda_type_hint: ndaTypeHint,
          nda_text: ndaText,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal melakukan triase NDA (HTTP ${res.status})`);
      }

      const data: NdaTriageResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const verdictBadge = (verdict: string) => {
    const v = verdict.toLowerCase();
    if (v.includes("red")) return "bg-red-600 text-white";
    if (v.includes("yellow")) return "bg-amber-400 text-[#2b180a]";
    return "bg-emerald-600 text-white";
  };

  const statusIcon = (status: string) => {
    const s = status.toLowerCase();
    if (s === "pass") return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />;
    if (s === "review") return <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />;
    return <XCircle className="w-4 h-4 text-red-600 shrink-0" />;
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#4c2612] via-[#6b3416] to-[#3c1d0d] text-[#2b180a] p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6 text-slate-50">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Legal Hub
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-200 text-[#0f172a]">
            nda-triage · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <Lock className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              NDA Triage — Auto-Triage NDAs
            </h1>
            <p className="text-slate-100/90 text-sm">
              Klasifikasi otomatis NDA (GREEN / YELLOW / RED), cek checklist
              kerahasiaan standar, dan deteksi klausul tersembunyi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Detail NDA
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Nama Counterparty / Mitra
                </label>
                <input
                  type="text"
                  required
                  value={counterpartyName}
                  onChange={(e) => setCounterpartyName(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Jenis NDA (Hint)
                </label>
                <select
                  value={ndaTypeHint}
                  onChange={(e) => setNdaTypeHint(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                  <option>Auto-detect</option>
                  <option>Mutual NDA</option>
                  <option>One-Way NDA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Teks / Poin NDA
                </label>
                <textarea
                  rows={6}
                  required
                  value={ndaText}
                  onChange={(e) => setNdaText(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 px-4 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menilai NDA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Run NDA Triage
                  </>
                )}
              </button>

              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-100 border border-red-200 rounded-lg p-3">
                  {error}
                </p>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-5">
            {!result ? (
              <div className="rounded-2xl bg-[#fff3df]/95 p-10 text-center border-2 border-dashed border-[#e5c294]">
                <Lock className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada hasil triase NDA
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Tempelkan teks NDA di panel kiri lalu klik{" "}
                  <span className="font-semibold">Run NDA Triage</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-6 border-2 border-[#e5c294] shadow-md">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${verdictBadge(
                        result.triage_verdict
                      )}`}
                    >
                      {result.triage_verdict}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
                      {result.detected_direction}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#2b180a]">
                    {result.counterparty_name}
                  </h2>
                  <p className="text-xs text-[#4a2e16] mt-1">
                    {result.summary}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md">
                  <h3 className="text-xs font-extrabold uppercase text-[#6b4423] mb-3">
                    Checklist Triase
                  </h3>
                  <div className="space-y-2.5">
                    {result.checklist.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex gap-3 rounded-xl bg-white border border-[#e8cfa9] p-3 text-xs"
                      >
                        {statusIcon(item.status)}
                        <div>
                          <div className="font-bold text-[#2b180a]">
                            {item.criterion}{" "}
                            <span className="font-normal text-[#6b4423]">
                              ({item.status})
                            </span>
                          </div>
                          <div className="text-[#4a2e16] mt-0.5">
                            {item.note}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {result.red_flags.length > 0 && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-900">
                    <div className="font-bold flex items-center gap-1.5 mb-1.5">
                      <ShieldAlert className="w-4 h-4 text-red-700" />
                      Red Flags Terdeteksi
                    </div>
                    <ul className="list-disc list-inside space-y-1">
                      {result.red_flags.map((rf, idx) => (
                        <li key={idx}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs font-bold shadow-md">
                  Rekomendasi Langkah Berikutnya: {result.recommended_next_step}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}