# Time Flow — Frontend

Frontend untuk **Time Flow**: AI-powered Dynamic Time Blocker.

## Fitur

- **Auth** — Login & Register
- **Schedule** — Timeline harian, tambah/edit/hapus jadwal
- **AI Assistant** — Buat jadwal dari deskripsi natural language
- **AI Optimize** — Optimasi jadwal otomatis
- **Settings** — Buffer waktu, timezone, jam tidur
- **Burnout Warnings** — Peringatan overload & saran triage

## Setup

```bash
bun install
```

Salin `.env.example` ke `.env.local` dan sesuaikan `NEXT_PUBLIC_API_URL` jika backend berjalan di port lain.

## Menjalankan

```bash
# Development (frontend di port 3001)
bun run dev

# Build
bun run build

# Production
bun run start
```

Pastikan backend `time-flow` berjalan di port 3000.
