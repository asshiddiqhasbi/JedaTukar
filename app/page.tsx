'use client';

import { NonGuiltReset } from '@/components/NonGuiltReset';
import { SwapGateCard } from '@/components/SwapGateCard';
import { TimeWindowBanner } from '@/components/TimeWindowBanner';
import { useJedaTukarState } from '@/hooks/useJedaTukarState';

export default function HomePage() {
  const {
    isHydrated,
    settings,
    currentMode,
    entertainmentRemainingSeconds,
    activeSwap,
    swapRemainingSeconds,
    todayLogs,
    todaySwapsCount,
    last7DaysSummary,
    mostVulnerableHourInsight,
    updateSettings,
    startSwapSession,
    confirmSwapSession,
    completeSwapSession,
    recordSlip,
    stopEntertainmentWindow,
  } = useJedaTukarState();

  return (
    <main className="min-h-screen text-slate-100">
      <div className="mx-auto max-w-xl px-4 py-6 sm:py-10 space-y-5">
        <header className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.8)]" />
              <h1 className="text-xl font-extrabold tracking-tight text-slate-100">
                JedaTukar
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Intervensi cepat berbasis waktu dan aksi mikro
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-300">
            LOCAL MVP
          </span>
        </header>

        {!isHydrated ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 rounded-2xl border border-white/5 bg-white/[0.03]" />
            <div className="h-36 rounded-2xl border border-white/5 bg-white/[0.03]" />
            <div className="h-44 rounded-2xl border border-white/5 bg-white/[0.03]" />
          </div>
        ) : (
          <div className="space-y-4">
            <TimeWindowBanner
              mode={currentMode}
              settings={settings}
              entertainmentRemainingSeconds={entertainmentRemainingSeconds}
              onUpdateSettings={updateSettings}
              onStopEntertainment={stopEntertainmentWindow}
            />

            <SwapGateCard
              activeSwap={activeSwap}
              swapRemainingSeconds={swapRemainingSeconds}
              entertainmentDurationMinutes={settings.entertainmentDurationMinutes}
              onStartSwap={startSwapSession}
              onConfirmSwap={confirmSwapSession}
              onCompleteSwap={completeSwapSession}
            />

            <NonGuiltReset
              todaySwapsCount={todaySwapsCount}
              todayLogs={todayLogs}
              last7DaysSummary={last7DaysSummary}
              mostVulnerableHourInsight={mostVulnerableHourInsight}
              onRecordSlip={recordSlip}
            />
          </div>
        )}
      </div>
    </main>
  );
}
