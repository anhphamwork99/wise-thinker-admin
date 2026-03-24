# 🔧 Wise Thinker Admin

Internal control-plane UI for [Wise Thinker](https://github.com/anhphamwork99/wise-thinker) — the canvas-first AI experiment workspace.

---

## ✨ Features

- **Dashboard Overview** — System health, user activity, and workspace metrics at a glance
- **User Management** — Browse, search, and manage user accounts with role-based access
- **Workspace Monitoring** — View all workspaces, canvas activity, and resource usage
- **Asset Management** — Browse and manage uploaded assets across workspaces
- **Observability** — Run logs, error tracking, and performance metrics
- **Audit Logs** — Track administrative actions and system events
- **System Configuration** — Manage API keys, provider settings, and system parameters

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **UI** | React 19, Radix UI Themes |
| **Icons** | Lucide React |
| **Auth** | Supabase SSR |
| **Backend** | Shared with Wise Thinker (FastAPI on port 8000) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- [Wise Thinker backend](https://github.com/anhphamwork99/wise-thinker) running on port 8000

### Setup

```bash
git clone https://github.com/anhphamwork99/wise-thinker-admin.git
cd wise-thinker-admin
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
npm run dev
```

The admin UI runs on [http://localhost:3100](http://localhost:3100).

---

## 📁 Project Structure

```
wise-thinker-admin/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # React components
│   └── lib/              # Utilities and API client
├── .env.example          # Environment template
├── package.json
└── README.md
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [USER-GUIDE.md](./USER-GUIDE.md) | User-facing guide for operators and admins |
| [ADMIN-UI-TRACKER.md](./ADMIN-UI-TRACKER.md) | Implementation status tracker |

---

## 🔑 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-key
```

---

## 📄 License

This project is for personal use. All rights reserved.

---

<p align="center">
  Admin control plane for <a href="https://github.com/anhphamwork99/wise-thinker">Wise Thinker</a>
</p>
