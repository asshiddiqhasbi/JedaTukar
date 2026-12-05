# JedaTukar - Project Context & Progress

Dokumen ini merangkum arsitektur, aturan desain, progres saat ini, dan langkah lanjutan agar pengembangan **JedaTukar** bisa langsung dilanjutkan di perangkat baru.

## 1. Ringkasan Produk
**JedaTukar** adalah web app (Next.js App Router, TypeScript, Tailwind CSS) untuk membantu pengguna memutus kebiasaan doom scrolling, main game berlebihan, pemicu PMO, dan menunda tugas melalui intervensi cepat berbasis waktu dan aksi mikro (5 atau 10 menit).

## 2. Tech Stack & Struktur File
- **Framework**: Next.js 16 (App Router, Turbopack, React 19, TypeScript)
- **Styling**: Tailwind CSS v4 (`app/globals.css`, tema gelap arang/navy `#070b12`)
- **Penyimpanan Saat Ini**: `localStorage` (terisolasi di custom hook agar mudah dimigrasi ke Supabase nanti)

Struktur file utama:
- `types/jedaTukar.ts`: Tipe data (`TriggerType`, `LogOutcome`, `SystemMode`, `DayStatus`, `ActiveSwapSession`, `DailyProgressSummary`, `JedaTukarSettings`, `JedaTukarLogEntry`) dan preset aksi mikro.
- `hooks/useJedaTukarState.ts`: Custom hook utama untuk manajemen state, sinkronisasi `localStorage`, deteksi Jam Rawan, countdown Jendela Hiburan, timer Swap Gate berbasis timestamp sistem, dan ringkasan 7 hari terakhir.
- `components/TimeWindowBanner.tsx`: Banner status otomatis (Mode Fokus, Peringatan Jam Rawan, atau Jendela Hiburan Aktif dengan countdown) dan panel pengaturan jam serta durasi hiburan.
- `components/SwapGateCard.tsx`: Alur interaktif 3 langkah (Pilih Pemicu, Pilih/Ketik Aksi Mikro, Timer Terkunci + Konfirmasi 1-klik sebelum opsi Lanjut Fokus / Ambil Hiburan).
- `components/NonGuiltReset.tsx`: Tombol netral "Terpeleset? Reset Langkah" dengan aksi pemulihan 5 menit, strip penanda 7 hari terakhir yang bisa diklik, dan insight jam paling rawan.
- `app/page.tsx`: Halaman dashboard utama (mobile-first).
- `app/layout.tsx` & `app/globals.css`: Konfigurasi font (`Geist` & `Geist Mono`), metadata, dan tema gelap.

## 3. Aturan & Keputusan Desain Penting
1. **Copywriting**: Jangan gunakan karakter em dash atau en dash pada seluruh teks UI, label, tombol, deskripsi, atau komentar kode. Gunakan koma, titik, atau tanda hubung biasa (`-`).
2. **Desain Visual**: Tema gelap bersih dan modern dengan sentuhan futuristik tipis (latar `#070b12`, panel `#0d131f` dengan border `border-white/[0.08]`, aksen teal untuk fokus/selesai, aksen amber untuk Jam Rawan, dan aksen sky untuk Jendela Hiburan).
3. **Logika Timer Swap Gate**:
   - Sisa waktu dihitung dari `targetEndAt - nowMs` menggunakan `Date.now()` dan disimpan di `localStorage` (`jedatukar_active_swap_v1`), sehingga tetap akurat saat refresh/re-render.
   - Tidak ada tombol pause atau reset bebas saat timer berjalan.
   - Tombol selesai hanya aktif saat sisa waktu `00:00`, diikuti 1 klik konfirmasi sebelum membuka opsi Jendela Hiburan Terukur.
4. **Penanda Harian Netral (7 Hari Terakhir)**:
   - Menghindari label menghakimi seperti "Gagal".
   - Status hari dibagi menjadi: `swapped` (Tukar Tercatat), `reset` (Catatan Reset), `mixed` (Campuran Reset + Tukar), dan `empty` (Tanpa Aktivitas).

## 4. Storage Keys (`localStorage`)
- `jedatukar_settings_v1`: Pengaturan jam mulai/selesai Jam Rawan (default `21:00` - `01:00`) dan durasi hiburan (default `20` menit).
- `jedatukar_logs_v1`: Array `JedaTukarLogEntry`.
- `jedatukar_entertainment_v1`: `{ endsAt: number }` untuk Jendela Hiburan yang sedang aktif.
- `jedatukar_active_swap_v1`: `ActiveSwapSession` untuk timer Swap Gate yang sedang berjalan.

## 5. Status Progres Terakhir (5 Desember 2026)
- [x] Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS).
- [x] Implementasi 3 fitur inti (`TimeWindowBanner`, `SwapGateCard`, `NonGuiltReset`) + `useJedaTukarState`.
- [x] Redesign tema gelap modern, timer Swap Gate berbasis timestamp sistem (`startedAt`, `targetEndAt`), dan strip progres 7 hari terakhir yang bisa diklik.
- [x] Verifikasi `npm run build` lulus tanpa error.

## 6. Rencana Langkah Berikutnya
- [ ] Migrasi layer penyimpanan dari `localStorage` ke **Supabase** (auth + tabel `settings` dan `logs`) dengan tetap mempertahankan antarmuka `useJedaTukarState.ts`.
- [ ] Opsional: Notifikasi audio/browser ringan saat timer aksi mikro atau Jendela Hiburan berakhir.
- [ ] Opsional: Tambah halaman/modal analisis pola mingguan yang lebih detail.

## 7. Cara Menjalankan di Device Baru
```bash
git clone <url-repo-anda>
cd JedaTukar
npm install
npm run dev
```
Buka `http://localhost:3000`.
