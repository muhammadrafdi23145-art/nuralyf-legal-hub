# ⚖️ Nuralyf Group — Legal Hub

> **Read the fine print for you. — Your legal desk.**  
> Platform otomasi legal dan kepatuhan *full-stack* berbasis arsitektur **Vercel Multi-Service (Next.js + FastAPI)** dan **Gemini AI** untuk meninjau kontrak pasal demi pasal, melakukan triase NDA otomatis, memetakan eksposur risiko hukum, mengecek kepatuhan regulasi, menyusun draf revisi ala Word *Tracked Changes*, hingga membuat query SQL *read-only* untuk kebutuhan audit & legal ops.

🌐 **Live Demo:** [https://nuralyf-legal-hub.vercel.app/](https://nuralyf-legal-hub.vercel.app/)

---

## ✨ Fitur Utama (6 Modul Aktif)

| Modul | Route | Fungsi Utama |
| :--- | :--- | :--- |
| **Contract Review** | `/contract-review` | Tinjau draf kontrak pasal demi pasal (*clause-by-clause*), tandai tingkat risiko (*Low/Medium/High*), & berikan saran *redline* siap negosiasi |
| **NDA Triage** | `/nda-triage` | Triase cepat NDA (*GREEN / YELLOW / RED*), deteksi arah (*Mutual/One-Way*), cek checklist kerahasiaan standar, & *red flags* |
| **Legal Risk** | `/legal-risk` | Petakan potensi eksposur risiko hukum dari fitur/inisiatif baru lengkap dengan tingkat keparahan & rencana mitigasi |
| **Compliance** | `/compliance` | Evaluasi kepatuhan sistem/kebijakan terhadap regulasi (UU PDP, PSE Komdigi, GDPR, ISO) lengkap dengan skor kesiapan & remediasi |
| **DOCX** | `/docx` | Simulasi *Word Tracked Changes* (teks terhapus/ditambah + komentar hukum) & ekspor langsung ke file **`.doc`** |
| **SQL Queries** | `/sql-queries` | Ubah permintaan data legal/audit menjadi query SQL *read-only* siap pakai untuk PostgreSQL, MySQL, atau SQLite |

---

## 🏗️ Arsitektur & Tech Stack

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
* **Backend:** Python, FastAPI, Pydantic
* **AI Orchestrator:** Google GenAI SDK (`gemini-3.5-flash-lite`) dengan *Structured JSON Output* & *Graceful Fallback*
* **Deployment:** Vercel Multi-Service (`vercel.json` routing `/api/(.*)` → FastAPI & `/(.*)` → Next.js)

---

## 📁 Struktur Proyek

```text
nuralyf-legal-hub/
├── backend/
│   └── app/
│       ├── main.py
│       ├── agents/          # Logika Gemini AI untuk 6 modul
│       └── schemas/         # Validasi Pydantic request/response
├── frontend/
│   └── src/app/
│       ├── page.tsx         # Halaman utama Legal Hub
│       ├── contract-review/
│       ├── nda-triage/
│       ├── legal-risk/
│       ├── compliance/
│       ├── docx/
│       └── sql-queries/
├── requirements.txt
└── vercel.json              # Konfigurasi Vercel Multi-Service (object-based)
```

---

## 🚀 Menjalankan Secara Lokal

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r ../requirements.txt
uvicorn app.main:app --reload
```
Tambahkan file `backend/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Tambahkan file `frontend/.env.local`:
```env
NEXT_PUBLIC_API_BASE=[http://127.0.0.1:8000](http://127.0.0.1:8000)
```

Buka **`http://localhost:3000`** di browser.

---

## 📦 Deployment (Vercel)

Proyek ini menggunakan **Vercel Multi-Service** melalui `vercel.json` berformat *object*.  
Pastikan environment variable **`GEMINI_API_KEY`** sudah ditambahkan di **Project Settings → Environment Variables** di Vercel agar seluruh modul menggunakan Gemini AI secara langsung.

---

Built for **Nuralyf Group** · Department 07 / 07 — Legal
