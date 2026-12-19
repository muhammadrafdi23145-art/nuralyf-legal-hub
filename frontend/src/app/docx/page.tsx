"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileEdit,
  Sparkles,
  Loader2,
  Download,
  Copy,
  Check,
} from "lucide-react";

interface TrackedChange {
  section: string;
  deleted_text: string;
  inserted_text: string;
  comment_reason: string;
}

interface DocxResponse {
  document_title: string;
  summary: string;
  tracked_changes: TrackedChange[];
  clean_final_text: string;
}

export default function DocxPage() {
  const [documentTitle, setDocumentTitle] = useState(
    "Addendum Perjanjian Kerahasiaan (NDA) — Versi Revisi"
  );
  const [revisionGoal, setRevisionGoal] = useState(
    "Seimbangkan hak kedua belah pihak & batasi risiko tanggung jawab"
  );
  const [originalText, setOriginalText] = useState(
    "Pihak Penerima wajib menjaga kerahasiaan seluruh informasi tanpa batas waktu dan menanggung seluruh kerugian yang timbul tanpa batasan nilai."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DocxResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/docx/redline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_title: documentTitle,
          revision_goal: revisionGoal,
          original_text: originalText,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal membuat tracked changes (HTTP ${res.status})`);
      }

      const data: DocxResponse = await res.json();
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

  const handleCopyClean = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.clean_final_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadDoc = () => {
    if (!result) return;
    const html = `
      <html><head><meta charset="utf-8"><title>${result.document_title}</title></head>
      <body style="font-family: Calibri, sans-serif; line-height: 1.5;">
        <h1>${result.document_title}</h1>
        <p>${result.summary}</p>
        <h2>Tracked Changes</h2>
        <ul>
          ${result.tracked_changes
            .map(
              (tc) =>
                `<li><strong>${tc.section}:</strong> <del style="color:red;">${tc.deleted_text}</del> <ins style="color:green;">${tc.inserted_text}</ins><br/><em>Catatan: ${tc.comment_reason}</em></li>`
            )
            .join("")}
        </ul>
        <h2>Versi Final (Clean Text)</h2>
        <p>${result.clean_final_text.replace(/\n/g, "<br/>")}</p>
      </body></html>
    `;
    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.document_title.replace(/\s+/g, "_")}.doc`;
    a.click();
    URL.revokeObjectURL(url);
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
            docx · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <FileEdit className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              DOCX — Word Docs, Tracked Changes
            </h1>
            <p className="text-slate-100/90 text-sm">
              Buat revisi dokumen legal ala Tracked Changes lengkap dengan
              komentar hukum dan unduh sebagai file Word (`.doc`).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Dokumen Asli
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Judul Dokumen
                </label>
                <input
                  type="text"
                  required
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Tujuan Revisi
                </label>
                <input
                  type="text"
                  required
                  value={revisionGoal}
                  onChange={(e) => setRevisionGoal(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Teks Asli
                </label>
                <textarea
                  rows={6}
                  required
                  value={originalText}
                  onChange={(e) => setOriginalText(e.target.value)}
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
                    Membuat Tracked Changes...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Redline &amp; DOCX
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
                <FileEdit className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada revisi dokumen
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Tempelkan teks asli di panel kiri lalu klik{" "}
                  <span className="font-semibold">
                    Generate Redline &amp; DOCX
                  </span>
                  .
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#2b180a]">
                      {result.document_title}
                    </h2>
                    <p className="text-xs text-[#4a2e16] mt-0.5">
                      {result.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadDoc}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .DOC
                  </button>
                </div>

                <div className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md">
                  <h3 className="text-xs font-extrabold uppercase text-[#6b4423] mb-3">
                    Tracked Changes (Redline View)
                  </h3>
                  <div className="space-y-3">
                    {result.tracked_changes.map((tc, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-white border border-[#e8cfa9] p-3.5 text-xs"
                      >
                        <div className="font-bold text-[#2b180a] mb-1">
                          {tc.section}
                        </div>
                        <p className="mb-1.5 leading-relaxed">
                          <span className="line-through bg-red-100 text-red-800 px-1 rounded mr-1">
                            {tc.deleted_text}
                          </span>
                          <span className="bg-emerald-100 text-emerald-900 font-semibold px-1 rounded">
                            {tc.inserted_text}
                          </span>
                        </p>
                        <div className="text-[11px] text-[#6b4423] italic">
                          Komentar: {tc.comment_reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-5 border-2 border-[#e5c294] shadow-md">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-extrabold uppercase text-[#6b4423]">
                      Versi Final (Clean Text)
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyClean}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3" /> Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy Clean Text
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-[#2b180a] whitespace-pre-wrap leading-relaxed">
                    {result.clean_final_text}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}