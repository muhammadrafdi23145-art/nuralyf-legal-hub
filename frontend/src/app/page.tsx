import Link from "next/link";
import {
  FileText,
  Lock,
  ShieldAlert,
  CheckCircle2,
  FileEdit,
  Database,
  ArrowRight,
  Scale,
} from "lucide-react";

const modules = [
  {
    id: "contract-review",
    title: "Contract Review",
    desc: "Clause-by-clause review",
    href: "/contract-review",
    status: "ACTIVE",
    icon: FileText,
  },
  {
    id: "nda-triage",
    title: "NDA Triage",
    desc: "Auto-triage NDAs",
    href: "/nda-triage",
    status: "ACTIVE",
    icon: Lock,
  },
  {
    id: "legal-risk",
    title: "Legal Risk",
    desc: "Flags legal exposure",
    href: "/legal-risk",
    status: "ACTIVE",
    icon: ShieldAlert,
  },
  {
    id: "compliance",
    title: "Compliance",
    desc: "Regulatory checks",
    href: "/compliance",
    status: "ACTIVE",
    icon: CheckCircle2,
  },
  {
    id: "docx",
    title: "DOCX",
    desc: "Word docs, tracked changes",
    href: "/docx",
    status: "ACTIVE",
    icon: FileEdit,
  },
  {
    id: "sql-queries",
    title: "SQL Queries",
    desc: "Pull records with SQL",
    href: "/sql-queries",
    status: "ACTIVE",
    icon: Database,
  },
];

export default function LegalHubHome() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#4c2612] via-[#6b3416] to-[#3c1d0d] text-[#2b180a] p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="flex items-center gap-5 mb-10 text-slate-50">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg border-2 border-white/80">
            <Scale className="w-8 h-8 text-[#1e293b]" />
          </div>
          <div>
            <span className="inline-block text-[11px] font-bold tracking-widest uppercase px-3 py-0.5 rounded-full bg-black/30 border border-slate-300/40 text-slate-200 mb-1.5">
              Department 07 / 07
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight">Legal</h1>
            <p className="text-slate-100/90 text-sm mt-0.5">
              Read the fine print for you. — Nuralyf Group
            </p>
          </div>
        </header>

        {/* Grid 6 Modul */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isActive = mod.status === "ACTIVE";
            const CardWrapper = isActive ? Link : "div";

            return (
              <CardWrapper
                key={mod.id}
                href={mod.href}
                className={`rounded-2xl p-6 border-2 transition-all shadow-md ${
                  isActive
                    ? "bg-[#fff3df] border-[#e5c294] hover:border-slate-300 hover:-translate-y-0.5 cursor-pointer"
                    : "bg-[#d8be9f]/85 border-[#b89772] opacity-85"
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isActive
                          ? "bg-slate-200 text-slate-900"
                          : "bg-[#c7a884] text-[#4a2e16]"
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#2b180a]">
                        {mod.title}
                      </h2>
                      <p className="text-xs text-[#6b4423]">{mod.desc}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-slate-800 text-slate-100"
                        : "bg-[#c9ab80] text-[#5c3a1a]"
                    }`}
                  >
                    {mod.status}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#e0be8c]/70 text-xs font-semibold text-[#6b4423]">
                  <span>FastAPI + Gemini AI</span>
                  <span className="inline-flex items-center gap-1">
                    {isActive ? "Buka Modul" : "Segera Hadir"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </CardWrapper>
            );
          })}
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-100/80 text-xs">
          <span className="px-4 py-1.5 rounded-full bg-slate-300 text-[#0f172a] font-bold shadow">
            Your legal desk
          </span>
          <span>Powered by Next.js · FastAPI · Gemini AI</span>
        </footer>
      </div>
    </main>
  );
}