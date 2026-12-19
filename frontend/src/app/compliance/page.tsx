"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Loader2,
  ShieldCheck,
} from "lucide-react";

interface ComplianceCheckItem {
  requirement: string;
  status: string;
  finding: string;
  remediation: string;
}

interface ComplianceResponse {
  system_or_policy: string;
  framework: string;
  overall_status: string;
  readiness_score: string;
  summary: string;
  checks: ComplianceCheckItem[];
  priority_remediations: string[];
}

export default function CompliancePage() {
  const [systemOrPolicy, setSystemOrPolicy] = useState(
    "Platform SaaS B2B Nuralyf dengan Penyimpanan Data Pelanggan"
  );
  const [framework, setFramework] = useState(
    "UU PDP (Indonesia) & PSE Komdigi"
  );
  const [currentPractices, setCurrentPractices] = useState(
    "Pengguna sudah menyetujui Terms of Service saat daftar, data disimpan di server cloud region Singapura dengan enkripsi TLS. Namun belum ada kebijakan retensi data otomatis dan belum menunjuk Data Protection Officer (DPO)."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ComplianceResponse | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/compliance/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_or_policy: systemOrPolicy,
          framework,
          current_practices: currentPractices,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal mengecek kepatuhan (HTTP ${res.status})`);
      }

      const data: ComplianceResponse = await res.json();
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

  const statusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("non-compliant")) return "bg-red-600 text-white";
    if (s.includes("needs") || s.includes("partially"))
      return "bg-amber-400 text-[#2b180a]";
    return "bg-emerald-600 text-white";
  };

  const statusIcon = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("non-compliant"))
      return <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />;
    if (s.includes("needs"))
      return (
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      );
    return (
      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
    );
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
            compliance · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <ShieldCheck className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Compliance — Regulatory Checks
            </h1>
            <p className="text-slate-100/90 text-sm">
              Evaluasi kepatuhan sistem dan kebijakan terhadap regulasi (UU PDP,
              PSE, GDPR, ISO) lengkap dengan rencana remediasi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCheck}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Parameter Audit
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Sistem / Kebijakan
                </label>
                <input
                  type="text"
                  required
                  value={systemOrPolicy}
                  onChange={(e) => setSystemOrPolicy(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Regulasi / Framework
                </label>
                <input
                  type="text"
                  required
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Praktik Saat Ini
                </label>
                <textarea
                  rows={5}
                  required
                  value={currentPractices}
                  onChange={(e) => setCurrentPractices(e.target.value)}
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
                    Memeriksa Kepatuhan...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Run Compliance Check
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
                <ShieldCheck className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada hasil pengecekan
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Isi praktik saat ini di panel kiri lalu klik{" "}
                  <span className="font-semibold">Run Compliance Check</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-6 border-2 border-[#e5c294] shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${statusBadge(
                        result.overall_status
                      )}`}
                    >
                      {result.overall_status}
                    </span>
                    <span className="text-xs font-extrabold px-3 py-0.5 rounded-full bg-slate-200 text-slate-900">
                      Readiness: {result.readiness_score}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#2b180a]">
                    {result.system_or_policy}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#6b4423]">
                    Acuan: {result.framework}
                  </p>
                  <p className="text-xs text-[#4a2e16] mt-2">
                    {result.summary}
                  </p>
                </div>

                <div className="space-y-3">
                  {result.checks.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#fff3df] p-4 border-2 border-[#e5c294] shadow-md flex gap-3"
                    >
                      {statusIcon(item.status)}
                      <div className="w-full text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="font-extrabold text-[#2b180a]">
                            {item.requirement}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-[#4a2e16] mb-1.5">
                          <strong>Temuan:</strong> {item.finding}
                        </p>
                        <p className="text-emerald-900 bg-white border border-[#e8cfa9] rounded-lg px-2.5 py-1.5">
                          <strong>Remediasi:</strong> {item.remediation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-900 text-slate-100 p-5 text-xs shadow-md">
                  <div className="font-bold mb-2">
                    Prioritas Remediasi Utama
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-200">
                    {result.priority_remediations.map((rem, idx) => (
                      <li key={idx}>{rem}</li>
                    ))}
                  </ol>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}