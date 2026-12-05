'use client';

import { useState } from 'react';
import {
  ActiveSwapSession,
  PRESET_MICRO_ACTIONS,
  TRIGGER_LABELS,
  TriggerType,
} from '@/types/jedaTukar';

interface SwapGateCardProps {
  activeSwap: ActiveSwapSession | null;
  swapRemainingSeconds: number;
  entertainmentDurationMinutes: number;
  onStartSwap: (trigger: TriggerType, microAction: string, durationMinutes: number) => void;
  onConfirmSwap: () => void;
  onCompleteSwap: (outcome: 'swapped_to_focus' | 'swapped_to_entertainment') => void;
}

type IdleStep = 'idle' | 'select_trigger' | 'select_action';

const TRIGGERS: { id: TriggerType; label: string; hint: string }[] = [
  { id: 'doom_scrolling', label: TRIGGER_LABELS.doom_scrolling, hint: 'Buka medsos tanpa tujuan' },
  { id: 'game', label: TRIGGER_LABELS.game, hint: 'Main game berlebih' },
  { id: 'pmo', label: TRIGGER_LABELS.pmo, hint: 'Dorongan impulsif' },
  { id: 'procrastination', label: TRIGGER_LABELS.procrastination, hint: 'Menunda tugas penting' },
];

export function SwapGateCard({
  activeSwap,
  swapRemainingSeconds,
  entertainmentDurationMinutes,
  onStartSwap,
  onConfirmSwap,
  onCompleteSwap,
}: SwapGateCardProps) {
  const [idleStep, setIdleStep] = useState<IdleStep>('idle');
  const [selectedTrigger, setSelectedTrigger] = useState<TriggerType | null>(null);
  const [customAction, setCustomAction] = useState('');
  const [customMinutes, setCustomMinutes] = useState(5);

  const resetSelection = () => {
    setIdleStep('idle');
    setSelectedTrigger(null);
    setCustomAction('');
    setCustomMinutes(5);
  };

  const handleLaunchTimer = (actionText: string, mins: number) => {
    const trimmed = actionText.trim();
    if (!trimmed || !selectedTrigger) return;
    onStartSwap(selectedTrigger, trimmed, mins);
    resetSelection();
  };

  const formatTimer = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Hitung persentase progres timer berbasis startedAt dan targetEndAt
  const progressPercent = activeSwap
    ? Math.min(
        100,
        Math.max(
          0,
          ((activeSwap.durationMinutes * 60 - swapRemainingSeconds) /
            (activeSwap.durationMinutes * 60)) *
            100
        )
      )
    : 0;

  const isTimerFinished = activeSwap !== null && swapRemainingSeconds === 0;

  return (
    <section
      aria-label="Swap Gate"
      className="rounded-2xl border border-white/[0.08] bg-[#0d131f]/90 p-5 backdrop-blur-md shadow-[0_12px_32px_-16px_rgba(0,0,0,0.8)]"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-100">
            Swap Gate
          </h2>
          <p className="text-xs text-slate-400">
            Tukar dorongan sesaat dengan 1 aksi mikro 5 sampai 10 menit.
          </p>
        </div>
        {!activeSwap && idleStep !== 'idle' && (
          <button
            type="button"
            onClick={resetSelection}
            className="text-xs font-medium text-slate-400 hover:text-slate-200 transition"
          >
            Batal
          </button>
        )}
      </div>

      {/* Mode 1: Timer Swap Gate sedang berjalan atau menunggu konfirmasi 1-klik */}
      {activeSwap && !activeSwap.confirmed && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">
              Langkah 3/3. Jalankan Aksi Mikro
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
              {TRIGGER_LABELS[activeSwap.trigger]}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#080c14] p-5 text-center space-y-3">
            <p className="text-sm font-medium text-slate-200">
              {activeSwap.microAction}
            </p>
            <p
              className={`font-mono text-4xl font-bold tracking-tight tabular-nums ${
                isTimerFinished ? 'text-teal-400' : 'text-slate-100'
              }`}
            >
              {formatTimer(swapRemainingSeconds)}
            </p>

            {/* Progress bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full transition-all duration-500 ${
                  isTimerFinished ? 'bg-teal-400' : 'bg-teal-500/80'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              {isTimerFinished
                ? 'Waktu selesai. Klik konfirmasi di bawah untuk lanjut.'
                : 'Timer terkunci mengikuti waktu sistem hingga 00:00.'}
            </p>
          </div>

          {/* Tombol konfirmasi hanya aktif setelah sisa waktu 0 detik */}
          <button
            type="button"
            disabled={!isTimerFinished}
            onClick={onConfirmSwap}
            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
              isTimerFinished
                ? 'bg-teal-500 text-slate-950 hover:bg-teal-400 shadow-[0_0_20px_-6px_rgba(20,184,166,0.6)]'
                : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
            }`}
          >
            {isTimerFinished
              ? 'Konfirmasi Aksi Selesai'
              : `Tunggu Timer Selesai (${formatTimer(swapRemainingSeconds)})`}
          </button>
        </div>
      )}

      {/* Mode 2: Sudah dikonfirmasi 1-klik, pilih lanjut fokus atau hiburan terukur */}
      {activeSwap && activeSwap.confirmed && (
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-4 text-center">
            <p className="text-sm font-bold text-teal-300">
              Aksi mikro terkonfirmasi selesai
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Pilih langkah berikutnya secara sadar:
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onCompleteSwap('swapped_to_focus')}
              className="rounded-xl bg-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400 transition"
            >
              Lanjut Fokus
            </button>
            <button
              type="button"
              onClick={() => onCompleteSwap('swapped_to_entertainment')}
              className="rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-3 text-sm font-semibold text-sky-200 hover:bg-sky-500/25 transition"
            >
              Ambil Hiburan ({entertainmentDurationMinutes}m)
            </button>
          </div>
        </div>
      )}

      {/* Mode 3: Belum ada sesi aktif (Idle / Pilih Pemicu / Pilih Aksi) */}
      {!activeSwap && idleStep === 'idle' && (
        <button
          type="button"
          onClick={() => setIdleStep('select_trigger')}
          className="w-full rounded-xl border border-teal-400/30 bg-gradient-to-r from-teal-500/20 via-teal-500/15 to-sky-500/15 px-4 py-4 text-center text-sm font-semibold text-teal-100 hover:border-teal-400/50 hover:from-teal-500/30 hover:to-sky-500/25 active:scale-[0.99] transition"
        >
          Dorongan Muncul / Mau Buka Hiburan
        </button>
      )}

      {!activeSwap && idleStep === 'select_trigger' && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Langkah 1/3. Apa pemicunya?
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TRIGGERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedTrigger(item.id);
                  setIdleStep('select_action');
                }}
                className="flex flex-col items-start rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left hover:border-teal-400/40 hover:bg-white/[0.06] transition"
              >
                <span className="text-sm font-semibold text-slate-100">
                  {item.label}
                </span>
                <span className="text-xs text-slate-400">{item.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!activeSwap && idleStep === 'select_action' && (
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Langkah 2/3. Pilih 1 aksi mikro pengganti
          </p>

          <div className="grid grid-cols-1 gap-2">
            {PRESET_MICRO_ACTIONS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleLaunchTimer(preset.label, preset.minutes)}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left text-sm font-medium text-slate-200 hover:border-teal-400/40 hover:bg-white/[0.06] transition"
              >
                <span>{preset.label}</span>
                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs font-semibold text-teal-300">
                  {preset.minutes}m
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-2.5 rounded-xl border border-dashed border-white/15 bg-[#080c14]/60 p-3.5">
            <label className="block text-xs font-medium text-slate-400">
              Atau tulis aksi mikro sendiri:
            </label>
            <input
              type="text"
              value={customAction}
              onChange={(e) => setCustomAction(e.target.value)}
              placeholder="Contoh: Rapikan meja kerja"
              className="w-full rounded-lg border border-white/10 bg-[#0f1623] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[5, 10].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setCustomMinutes(mins)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      customMinutes === mins
                        ? 'bg-teal-500 text-slate-950'
                        : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {mins} menit
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!customAction.trim()}
                onClick={() => handleLaunchTimer(customAction, customMinutes)}
                className="rounded-lg bg-teal-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40 transition"
              >
                Mulai Timer
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
