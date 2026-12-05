'use client';

import { useState } from 'react';
import {
  DAY_STATUS_LABELS,
  DailyProgressSummary,
  DayStatus,
  JedaTukarLogEntry,
  OUTCOME_LABELS,
  TRIGGER_LABELS,
} from '@/types/jedaTukar';

interface NonGuiltResetProps {
  todaySwapsCount: number;
  todayLogs: JedaTukarLogEntry[];
  last7DaysSummary: DailyProgressSummary[];
  mostVulnerableHourInsight: { range: string; count: number } | null;
  onRecordSlip: (recoveryAction: string) => void;
}

const RECOVERY_SUGGESTION = 'Tarik napas 1 menit, minum air, dan jauhkan HP 5 menit';

function getDayIndicatorStyle(status: DayStatus) {
  switch (status) {
    case 'swapped':
      return {
        dot: 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.6)]',
        badge: 'border-teal-400/30 bg-teal-500/15 text-teal-300',
      };
    case 'mixed':
      return {
        dot: 'bg-gradient-to-r from-teal-400 to-amber-400',
        badge: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
      };
    case 'reset':
      return {
        dot: 'bg-indigo-400',
        badge: 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200',
      };
    case 'empty':
    default:
      return {
        dot: 'bg-slate-700',
        badge: 'border-white/10 bg-white/5 text-slate-400',
      };
  }
}

export function NonGuiltReset({
  todaySwapsCount,
  todayLogs,
  last7DaysSummary,
  mostVulnerableHourInsight,
  onRecordSlip,
}: NonGuiltResetProps) {
  const [recoveryOffered, setRecoveryOffered] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const handleSlipClick = () => {
    onRecordSlip(RECOVERY_SUGGESTION);
    setRecoveryOffered(true);
  };

  // Default ke hari ini bila belum ada hari lain yang dipilih
  const activeDaySummary =
    last7DaysSummary.find((d) => d.dateKey === selectedDateKey) ??
    last7DaysSummary[last7DaysSummary.length - 1] ??
    null;

  const displayedLogs = activeDaySummary ? activeDaySummary.logs : todayLogs;

  return (
    <section
      aria-label="Reset Tanpa Rasa Bersalah dan Log Harian"
      className="space-y-4"
    >
      {/* Non-Guilt Reset Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0d131f]/90 p-5 backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-100">
              Non-Guilt Reset
            </h2>
            <p className="text-xs text-slate-400">
              Terpeleset bukan berarti gagal. Catat netral, lalu pulihkan ritme.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSlipClick}
            className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 active:scale-[0.99] transition"
          >
            Terpeleset? Reset Langkah
          </button>
        </div>

        {recoveryOffered && (
          <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-3 text-xs text-indigo-100">
            <div>
              <p className="font-semibold text-indigo-200">
                Langkah Pemulihan 5 Menit:
              </p>
              <p className="mt-0.5 text-slate-300">{RECOVERY_SUGGESTION}</p>
            </div>
            <button
              type="button"
              onClick={() => setRecoveryOffered(false)}
              className="shrink-0 rounded-lg border border-indigo-400/30 bg-indigo-500/20 px-3 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/30 transition"
            >
              Siap
            </button>
          </div>
        )}
      </div>

      {/* Penanda 7 Hari Terakhir & Ringkasan Harian */}
      <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0d131f]/90 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-slate-100">
            Jejak 7 Hari Terakhir
          </h2>
          <span className="text-[11px] text-slate-400">
            Klik hari untuk detail
          </span>
        </div>

        {/* Baris 7 Hari */}
        <div className="grid grid-cols-7 gap-1.5">
          {last7DaysSummary.map((day) => {
            const isSelected = activeDaySummary?.dateKey === day.dateKey;
            const style = getDayIndicatorStyle(day.status);

            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(day.dateKey)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border py-2.5 px-1 transition ${
                  isSelected
                    ? 'border-teal-400/50 bg-teal-500/10'
                    : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]'
                }`}
              >
                <span className="text-[10px] font-medium uppercase text-slate-400">
                  {day.shortDay}
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    day.isToday ? 'text-teal-300' : 'text-slate-200'
                  }`}
                >
                  {day.dayNumber}
                </span>
                <span className={`h-2 w-2 rounded-full ${style.dot}`} />
              </button>
            );
          })}
        </div>

        {/* Ringkasan Singkat Hari Terpilih */}
        {activeDaySummary && (
          <div className="rounded-xl border border-white/10 bg-[#080c14]/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-200">
                  {activeDaySummary.isToday
                    ? `Hari Ini (${activeDaySummary.fullDateLabel})`
                    : activeDaySummary.fullDateLabel}
                </p>
                <p className="text-[11px] text-slate-400">
                  {activeDaySummary.swapsCount} tukar dorongan,{' '}
                  {activeDaySummary.resetsCount} reset langkah
                </p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  getDayIndicatorStyle(activeDaySummary.status).badge
                }`}
              >
                {DAY_STATUS_LABELS[activeDaySummary.status]}
              </span>
            </div>

            {displayedLogs.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 py-3 text-center text-xs text-slate-500">
                Belum ada catatan pada hari ini.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {displayedLogs.slice(0, 6).map((log) => {
                  const timeStr = new Date(log.timestamp).toLocaleTimeString(
                    'id-ID',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  );
                  return (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-200">
                          {TRIGGER_LABELS[log.trigger]}
                        </p>
                        <p className="truncate text-slate-400">
                          {log.microAction}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            log.outcome === 'swapped_to_focus'
                              ? 'bg-teal-500/15 text-teal-300'
                              : log.outcome === 'swapped_to_entertainment'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-indigo-500/15 text-indigo-300'
                          }`}
                        >
                          {OUTCOME_LABELS[log.outcome]}
                        </span>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                          {timeStr}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Metrik Ringkas */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-[11px] text-slate-400">Dorongan Ditukar Hari Ini</p>
            <p className="mt-1 font-mono text-2xl font-bold text-teal-300">
              {todaySwapsCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-[11px] text-slate-400">Jam Paling Rawan</p>
            <p className="mt-1 font-mono text-sm font-bold text-amber-300">
              {mostVulnerableHourInsight
                ? `${mostVulnerableHourInsight.range} (${mostVulnerableHourInsight.count}x)`
                : 'Belum ada data'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
