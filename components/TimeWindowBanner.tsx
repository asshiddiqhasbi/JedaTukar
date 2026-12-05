'use client';

import { useState } from 'react';
import { JedaTukarSettings, SystemMode } from '@/types/jedaTukar';

interface TimeWindowBannerProps {
  mode: SystemMode;
  settings: JedaTukarSettings;
  entertainmentRemainingSeconds: number;
  onUpdateSettings: (next: Partial<JedaTukarSettings>) => void;
  onStopEntertainment: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TimeWindowBanner({
  mode,
  settings,
  entertainmentRemainingSeconds,
  onUpdateSettings,
  onStopEntertainment,
}: TimeWindowBannerProps) {
  const [showSettings, setShowSettings] = useState(false);

  const modeConfig = {
    focus: {
      badge: 'Mode Fokus',
      title: 'Jalur Fokus Aktif',
      desc: 'Di luar Jam Rawan. Jaga ritme kerja dan jeda terukur.',
      containerClass:
        'border-teal-500/25 bg-[#0c161d]/90 text-slate-100 shadow-[0_0_24px_-12px_rgba(20,184,166,0.35)]',
      badgeClass: 'border border-teal-400/30 bg-teal-500/15 text-teal-300',
      dotClass: 'bg-teal-400',
    },
    jam_rawan: {
      badge: 'Peringatan Jam Rawan',
      title: 'Masuk Jam Rawan',
      desc: `Rentang ${settings.jamRawanStart} - ${settings.jamRawanEnd}. Lewati Swap Gate sebelum membuka hiburan.`,
      containerClass:
        'border-amber-500/30 bg-[#17120c]/90 text-amber-50 shadow-[0_0_24px_-12px_rgba(245,158,11,0.35)]',
      badgeClass: 'border border-amber-400/30 bg-amber-500/15 text-amber-300',
      dotClass: 'bg-amber-400 animate-pulse',
    },
    entertainment: {
      badge: 'Jendela Hiburan Aktif',
      title: `Sisa Waktu: ${formatCountdown(entertainmentRemainingSeconds)}`,
      desc: 'Nikmati hiburan terukur tanpa rasa bersalah. Kembali fokus saat waktu habis.',
      containerClass:
        'border-sky-500/30 bg-[#0c1522]/90 text-sky-50 shadow-[0_0_24px_-12px_rgba(56,189,248,0.35)]',
      badgeClass: 'border border-sky-400/30 bg-sky-500/15 text-sky-300',
      dotClass: 'bg-sky-400 animate-pulse',
    },
  }[mode];

  return (
    <section
      aria-label="Status Waktu dan Jam Rawan"
      className={`rounded-2xl border p-4 backdrop-blur-md transition-colors ${modeConfig.containerClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${modeConfig.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${modeConfig.dotClass}`} />
            {modeConfig.badge}
          </span>
          <h2 className="font-mono text-lg font-bold tracking-tight tabular-nums">
            {modeConfig.title}
          </h2>
          <p className="text-xs leading-relaxed text-slate-300">{modeConfig.desc}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
        >
          {showSettings ? 'Tutup' : 'Atur Jam'}
        </button>
      </div>

      {mode === 'entertainment' && (
        <div className="mt-3.5 flex items-center justify-between rounded-xl border border-sky-400/20 bg-sky-950/40 px-3 py-2 text-xs">
          <span className="font-medium text-sky-100">
            Ingin kembali fokus lebih cepat?
          </span>
          <button
            type="button"
            onClick={onStopEntertainment}
            className="rounded-lg bg-sky-500/20 border border-sky-400/30 px-2.5 py-1 font-semibold text-sky-200 hover:bg-sky-500/30 transition"
          >
            Akhiri Hiburan
          </button>
        </div>
      )}

      {showSettings && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#080c14]/80 p-3.5 text-slate-200 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400">
            Mulai Jam Rawan
            <input
              type="time"
              value={settings.jamRawanStart}
              onChange={(e) => onUpdateSettings({ jamRawanStart: e.target.value })}
              className="rounded-lg border border-white/10 bg-[#0f1623] px-2.5 py-1.5 text-sm font-normal text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400">
            Selesai Jam Rawan
            <input
              type="time"
              value={settings.jamRawanEnd}
              onChange={(e) => onUpdateSettings({ jamRawanEnd: e.target.value })}
              className="rounded-lg border border-white/10 bg-[#0f1623] px-2.5 py-1.5 text-sm font-normal text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400">
            Durasi Hiburan (menit)
            <input
              type="number"
              min={5}
              max={120}
              step={5}
              value={settings.entertainmentDurationMinutes}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val >= 1 && val <= 180) {
                  onUpdateSettings({ entertainmentDurationMinutes: val });
                }
              }}
              className="rounded-lg border border-white/10 bg-[#0f1623] px-2.5 py-1.5 text-sm font-normal text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </label>
        </div>
      )}
    </section>
  );
}
