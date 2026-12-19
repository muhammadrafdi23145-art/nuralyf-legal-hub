"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Sparkles,
  Loader2,
  ShieldAlert,
  Copy,
  Check,
} from "lucide-react";

interface ClauseReview {
  clause_name: string;
  risk_level: string;
  issue_summary: string;
  suggested_redline: string;
}

interface ContractReviewResponse {
  contract_title: string;
  overall_risk: string;
  executive_summary: string;
  clauses: ClauseReview[];
  missing_protections: string[];
}

export default function ContractReviewPage() {
  const [contractTitle, setContractTitle] = useState(
    "Perjanjian Jasa Pengembangan Software (MSA)"
  );
  const [ourRole, setOurRole] = useState("Vendor / Penyedia Jasa");
  const [contractText, setContractText] = useState(
    "Pasal 4: Pembayaran dilakukan 90 hari setelah invoice diterima. Pasal 7: Vendor menanggung ganti rugi tak terbatas atas segala kerugian tidak langsung."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ContractReviewResponse | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/contract-review/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contract_title: contractTitle,
          our_role: ourRole,
          contract_text: contractText,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal meninjau kontrak (HTTP ${res.status})`);
      }

      const data: ContractReviewResponse = await res.json();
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

  const riskBadge = (level: string) => {
    const l = level.toLowerCase();
    if (l.includes("high")) return "bg-red-600 text-white";
    if (l.includes("medium")) return "bg-amber-400 text-[#2b180a]";
    return "bg-emerald-600 text-white";
  };

  const handleCopy = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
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
            contract-review · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <FileText className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Contract Review — Clause-by-Clause
            </h1>
            <p className="text-slate-100/90 text-sm">
              Tinjau draf kontrak pasal demi pasal, identifikasi risiko, dan
              dapatkan saran redline siap negosiasi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Draf Kontrak
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Judul Kontrak
                </label>
                <input
                  type="text"
                  required
                  value={contractTitle}
                  onChange={(e) => setContractTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Posisi / Peran Kita
                </label>
                <input
                  type="text"
                  required
                  value={ourRole}
                  onChange={(e) => setOurRole(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Teks / Kutipan Pasal
                </label>
                <textarea
                  rows={6}
                  required
                  value={contractText}
                  onChange={(e) => setContractText(e.target.value)}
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
                    Meninjau Pasal...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Review Contract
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
                <FileText className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada hasil review
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Tempelkan isi atau kutipan pasal kontrak di panel kiri lalu
                  klik <span className="font-semibold">Review Contract</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-6 border-2 border-[#e5c294] shadow-md">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${riskBadge(
                        result.overall_risk
                      )}`}
                    >
                      Overall Risk: {result.overall_risk}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#2b180a]">
                    {result.contract_title}
                  </h2>
                  <p className="text-xs text-[#4a2e16] mt-1">
                    {result.executive_summary}
                  </p>
                </div>

                <div className="space-y-4">
                  {result.clauses.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-sm font-extrabold text-[#2b180a]">
                          {c.clause_name}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${riskBadge(
                            c.risk_level
                          )}`}
                        >
                          {c.risk_level} Risk
                        </span>
                      </div>
                      <p className="text-xs text-[#4a2e16] mb-3">
                        <strong>Temuan:</strong> {c.issue_summary}
                      </p>
                      <div className="rounded-xl bg-white border border-[#e8cfa9] p-3 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-emerald-800">
                            Saran Redline
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(c.suggested_redline, idx)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                          >
                            {copiedIdx === idx ? (
                              <>
                                <Check className="w-3 h-3" /> Disalin
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[#2b180a]">{c.suggested_redline}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
                  <div className="font-bold flex items-center gap-1.5 mb-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    Klausul Perlindungan yang Belum Terlihat
                  </div>
                  <ul className="list-disc list-inside space-y-1">
                    {result.missing_protections.map((m, idx) => (
                      <li key={idx}>{m}</li>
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