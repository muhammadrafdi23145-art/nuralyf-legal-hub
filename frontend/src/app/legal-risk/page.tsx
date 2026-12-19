"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldAlert,
  Sparkles,
  Loader2,
  CheckSquare,
} from "lucide-react";

interface RiskItem {
  category: string;
  severity: string;
  exposure_summary: string;
  mitigation_plan: string;
}

interface LegalRiskResponse {
  initiative_title: string;
  overall_exposure_level: string;
  executive_summary: string;
  flagged_risks: RiskItem[];
  immediate_actions: string[];
}

export default function LegalRiskPage() {
  const [initiativeTitle, setInitiativeTitle] = useState(
    "Peluncuran Fitur AI Voice Cloning & Penyimpanan Data Suara Pengguna"
  );
  const [jurisdiction, setJurisdiction] = useState(
    "Indonesia (UU PDP & Komdigi)"
  );
  const [description, setDescription] = useState(
    "Aplikasi merekam suara pengguna untuk membuat kloning suara otomatis. Data audio disimpan di server pihak ketiga di luar negeri dan berpotensi digunakan untuk melatih model AI internal."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<LegalRiskResponse | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/legal-risk/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initiative_title: initiativeTitle,
          jurisdiction,
          description,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal menganalisis risiko hukum (HTTP ${res.status})`);
      }

      const data: LegalRiskResponse = await res.json();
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

  const severityBadge = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("critical")) return "bg-red-700 text-white";
    if (l.includes("high")) return "bg-red-500 text-white";
    if (l.includes("medium")) return "bg-amber-400 text-[#2b180a]";
    return "bg-emerald-600 text-white";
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
            legal-risk · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <ShieldAlert className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Legal Risk — Flags Legal Exposure
            </h1>
            <p className="text-slate-100/90 text-sm">
              Deteksi eksposur hukum, privasi data, dan tanggung jawab platform
              beserta rencana mitigasi sebelum rilis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Detail Inisiatif
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Nama Inisiatif / Fitur
                </label>
                <input
                  type="text"
                  required
                  value={initiativeTitle}
                  onChange={(e) => setInitiativeTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Yurisdiksi / Regulasi Acuan
                </label>
                <input
                  type="text"
                  required
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Deskripsi Alur &amp; Data
                </label>
                <textarea
                  rows={5}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                    Memetakan Risiko...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Flag Legal Exposure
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
                <ShieldAlert className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada pemetaan risiko hukum
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Isi detail fitur atau inisiatif di panel kiri lalu klik{" "}
                  <span className="font-semibold">Flag Legal Exposure</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-6 border-2 border-[#e5c294] shadow-md">
                  <span
                    className={`inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full mb-2 ${severityBadge(
                      result.overall_exposure_level
                    )}`}
                  >
                    Overall Exposure: {result.overall_exposure_level}
                  </span>
                  <h2 className="text-xl font-extrabold text-[#2b180a]">
                    {result.initiative_title}
                  </h2>
                  <p className="text-xs text-[#4a2e16] mt-1">
                    {result.executive_summary}
                  </p>
                </div>

                <div className="space-y-3">
                  {result.flagged_risks.map((risk, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-sm font-extrabold text-[#2b180a]">
                          {risk.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${severityBadge(
                            risk.severity
                          )}`}
                        >
                          {risk.severity}
                        </span>
                      </div>
                      <p className="text-xs text-[#4a2e16] mb-2">
                        <strong>Eksposur:</strong> {risk.exposure_summary}
                      </p>
                      <div className="rounded-xl bg-white border border-[#e8cfa9] p-3 text-xs text-emerald-900">
                        <strong>Mitigasi:</strong> {risk.mitigation_plan}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-900 text-slate-100 p-5 text-xs shadow-md">
                  <div className="font-bold flex items-center gap-1.5 mb-2">
                    <CheckSquare className="w-4 h-4 text-slate-300" />
                    Tindakan Segera Sebelum Rilis
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-200">
                    {result.immediate_actions.map((action, idx) => (
                      <li key={idx}>{action}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}