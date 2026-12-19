"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  Sparkles,
  Loader2,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";

interface SqlQueryResponse {
  query_title: string;
  dialect: string;
  sql_query: string;
  explanation: string;
  safety_notes: string[];
  expected_columns: string[];
}

export default function SqlQueriesPage() {
  const [naturalRequest, setNaturalRequest] = useState(
    "Tampilkan semua kontrak vendor yang akan habis masa berlakunya dalam 30 hari ke depan dan memiliki nilai di atas Rp 50 juta"
  );
  const [dialect, setDialect] = useState("PostgreSQL");
  const [schemaHint, setSchemaHint] = useState(
    "contracts(id, vendor_name, contract_type, value_idr, status, start_date, end_date, owner_email)"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SqlQueryResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "";
      const res = await fetch(`${baseUrl}/api/v1/sql-queries/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          natural_request: naturalRequest,
          dialect,
          schema_hint: schemaHint,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gagal membuat query SQL (HTTP ${res.status})`);
      }

      const data: SqlQueryResponse = await res.json();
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

  const handleCopySql = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.sql_query);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            sql-queries · Active Module
          </span>
        </div>

        <div className="flex items-center gap-4 mb-8 text-slate-50">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <Database className="w-7 h-7 text-[#1e293b]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              SQL Queries — Pull Records with SQL
            </h1>
            <p className="text-slate-100/90 text-sm">
              Ubah permintaan data legal/audit menjadi query SQL read-only siap
              jalankan di PostgreSQL, MySQL, atau SQLite.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-4 rounded-2xl bg-[#fff3df] p-6 shadow-md border-2 border-[#e5c294] h-fit"
          >
            <h2 className="text-lg font-bold mb-4 text-[#2b180a]">
              Permintaan Data
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Deskripsi Data yang Dicari
                </label>
                <textarea
                  rows={4}
                  required
                  value={naturalRequest}
                  onChange={(e) => setNaturalRequest(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Dialek SQL
                </label>
                <select
                  value={dialect}
                  onChange={(e) => setDialect(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                  <option>PostgreSQL</option>
                  <option>MySQL</option>
                  <option>SQLite</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6b4423] mb-1">
                  Schema Tabel (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={schemaHint}
                  onChange={(e) => setSchemaHint(e.target.value)}
                  className="w-full rounded-xl border border-[#d6b180] bg-white px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-slate-500"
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
                    Menyusun Query...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate SQL Query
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
                <Database className="w-10 h-10 mx-auto text-slate-700 mb-3" />
                <h3 className="text-lg font-bold text-[#2b180a]">
                  Belum ada query SQL
                </h3>
                <p className="text-sm text-[#6b4423] mt-1">
                  Jelaskan data yang ingin ditarik di panel kiri lalu klik{" "}
                  <span className="font-semibold">Generate SQL Query</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-100">
                      {result.dialect} · Read-Only
                    </span>
                    <h2 className="text-lg font-extrabold text-[#2b180a] mt-1.5">
                      {result.query_title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy SQL
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-2xl bg-[#0f172a] p-5 border-2 border-slate-700 shadow-md overflow-x-auto">
                  <pre className="text-xs font-mono text-slate-100 leading-relaxed whitespace-pre">
                    {result.sql_query}
                  </pre>
                </div>

                <div className="rounded-2xl bg-[#fff3df] p-5 border-2 border-[#e5c294] shadow-md text-xs text-[#4a2e16] space-y-3">
                  <div>
                    <strong className="block text-[#2b180a] mb-0.5">
                      Penjelasan Query
                    </strong>
                    {result.explanation}
                  </div>
                  <div>
                    <strong className="block text-[#2b180a] mb-1">
                      Kolom Hasil
                    </strong>
                    <div className="flex flex-wrap gap-1.5">
                      {result.expected_columns.map((col, idx) => (
                        <span
                          key={idx}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-200 text-slate-900"
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900">
                  <div className="font-bold flex items-center gap-1.5 mb-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    Catatan Keamanan &amp; Performa
                  </div>
                  <ul className="list-disc list-inside space-y-1">
                    {result.safety_notes.map((note, idx) => (
                      <li key={idx}>{note}</li>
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