'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActiveEntertainmentWindow,
  ActiveSwapSession,
  DailyProgressSummary,
  DayStatus,
  JedaTukarLogEntry,
  JedaTukarSettings,
  LogOutcome,
  SystemMode,
  TriggerType,
} from '@/types/jedaTukar';

// Storage keys dipisahkan agar mudah dimigrasi ke Supabase atau API service nanti
const STORAGE_KEYS = {
  SETTINGS: 'jedatukar_settings_v1',
  LOGS: 'jedatukar_logs_v1',
  ENTERTAINMENT: 'jedatukar_entertainment_v1',
  ACTIVE_SWAP: 'jedatukar_active_swap_v1',
};

const DEFAULT_SETTINGS: JedaTukarSettings = {
  jamRawanStart: '21:00',
  jamRawanEnd: '01:00',
  entertainmentDurationMinutes: 20,
};

/**
 * Mengecek apakah waktu saat ini (HH:mm) berada di dalam rentang Jam Rawan.
 * Mendukung rentang lintas tengah malam (misal 21:00 - 01:00).
 */
function isWithinTimeWindow(now: Date, startHHmm: string, endHHmm: string): boolean {
  const [startH, startM] = startHHmm.split(':').map(Number);
  const [endH, endM] = endHHmm.split(':').map(Number);

  if (
    Number.isNaN(startH) ||
    Number.isNaN(startM) ||
    Number.isNaN(endH) ||
    Number.isNaN(endM)
  ) {
    return false;
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }
  return currentMinutes >= startMinutes || currentMinutes < endMinutes;
}

/**
 * Menghasilkan kunci tanggal lokal YYYY-MM-DD agar pengelompokan log harian akurat.
 */
function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useJedaTukarState() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [settings, setSettings] = useState<JedaTukarSettings>(DEFAULT_SETTINGS);
  const [logs, setLogs] = useState<JedaTukarLogEntry[]>([]);
  const [entertainmentWindow, setEntertainmentWindow] =
    useState<ActiveEntertainmentWindow | null>(null);
  const [activeSwap, setActiveSwap] = useState<ActiveSwapSession | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);

  // 1. Muat seluruh state dari localStorage saat client mount
  useEffect(() => {
    setNowMs(Date.now());
    try {
      const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (rawSettings) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
      }

      const rawLogs = localStorage.getItem(STORAGE_KEYS.LOGS);
      if (rawLogs) {
        setLogs(JSON.parse(rawLogs));
      }

      const rawEnt = localStorage.getItem(STORAGE_KEYS.ENTERTAINMENT);
      if (rawEnt) {
        const parsed: ActiveEntertainmentWindow = JSON.parse(rawEnt);
        if (parsed && parsed.endsAt > Date.now()) {
          setEntertainmentWindow(parsed);
        } else {
          localStorage.removeItem(STORAGE_KEYS.ENTERTAINMENT);
        }
      }

      const rawSwap = localStorage.getItem(STORAGE_KEYS.ACTIVE_SWAP);
      if (rawSwap) {
        const parsedSwap: ActiveSwapSession = JSON.parse(rawSwap);
        if (parsedSwap && parsedSwap.startedAt && parsedSwap.targetEndAt) {
          setActiveSwap(parsedSwap);
        } else {
          localStorage.removeItem(STORAGE_KEYS.ACTIVE_SWAP);
        }
      }
    } catch {
      // Abaikan error parsing storage agar aplikasi tetap berjalan
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // 2. Ticker 1 detik untuk sinkronisasi waktu sistem (Jam Rawan, Jendela Hiburan, dan Swap Gate)
  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      setEntertainmentWindow((prev) => {
        if (prev && prev.endsAt <= current) {
          localStorage.removeItem(STORAGE_KEYS.ENTERTAINMENT);
          return null;
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // 3. Update pengaturan Jam Rawan dan durasi hiburan
  const updateSettings = useCallback((next: Partial<JedaTukarSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...next };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // 4. Mulai Jendela Hiburan Terukur
  const startEntertainmentWindow = useCallback(
    (customMinutes?: number) => {
      const duration = customMinutes ?? settings.entertainmentDurationMinutes;
      const windowData: ActiveEntertainmentWindow = {
        endsAt: Date.now() + duration * 60 * 1000,
      };
      setEntertainmentWindow(windowData);
      localStorage.setItem(STORAGE_KEYS.ENTERTAINMENT, JSON.stringify(windowData));
    },
    [settings.entertainmentDurationMinutes]
  );

  // 5. Hentikan Jendela Hiburan lebih awal
  const stopEntertainmentWindow = useCallback(() => {
    setEntertainmentWindow(null);
    localStorage.removeItem(STORAGE_KEYS.ENTERTAINMENT);
  }, []);

  // 6. Mulai sesi timer Swap Gate berbasis timestamp sistem (startedAt & targetEndAt)
  const startSwapSession = useCallback(
    (trigger: TriggerType, microAction: string, durationMinutes: number) => {
      const startedAt = Date.now();
      const targetEndAt = startedAt + durationMinutes * 60 * 1000;
      const session: ActiveSwapSession = {
        trigger,
        microAction,
        durationMinutes,
        startedAt,
        targetEndAt,
        confirmed: false,
      };
      setNowMs(startedAt);
      setActiveSwap(session);
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SWAP, JSON.stringify(session));
    },
    []
  );

  // 7. Konfirmasi 1-klik setelah timer Swap Gate mencapai 0 detik
  const confirmSwapSession = useCallback(() => {
    setActiveSwap((prev) => {
      if (!prev) return null;
      if (Date.now() < prev.targetEndAt) return prev;
      const updated: ActiveSwapSession = { ...prev, confirmed: true };
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SWAP, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // 8. Selesaikan Swap Gate dan catat hasilnya ke log
  const completeSwapSession = useCallback(
    (outcome: Extract<LogOutcome, 'swapped_to_focus' | 'swapped_to_entertainment'>) => {
      if (!activeSwap || !activeSwap.confirmed) return;

      const entry: JedaTukarLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        trigger: activeSwap.trigger,
        microAction: activeSwap.microAction,
        durationMinutes: activeSwap.durationMinutes,
        outcome,
      };

      setLogs((prev) => {
        const updated = [entry, ...prev];
        localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(updated));
        return updated;
      });

      setActiveSwap(null);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SWAP);

      if (outcome === 'swapped_to_entertainment') {
        startEntertainmentWindow();
      }
    },
    [activeSwap, startEntertainmentWindow]
  );

  // 9. Catat Non-Guilt Reset tanpa menghukum progres
  const recordSlip = useCallback((recoveryAction: string) => {
    const entry: JedaTukarLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      trigger: 'slip',
      microAction: recoveryAction,
      durationMinutes: 5,
      outcome: 'slipped_reset',
    };

    setLogs((prev) => {
      const updated = [entry, ...prev];
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Hitung status mode saat ini
  const currentMode: SystemMode = useMemo(() => {
    if (entertainmentWindow && entertainmentWindow.endsAt > nowMs) {
      return 'entertainment';
    }
    if (
      nowMs > 0 &&
      isWithinTimeWindow(new Date(nowMs), settings.jamRawanStart, settings.jamRawanEnd)
    ) {
      return 'jam_rawan';
    }
    return 'focus';
  }, [entertainmentWindow, nowMs, settings.jamRawanStart, settings.jamRawanEnd]);

  const entertainmentRemainingSeconds = useMemo(() => {
    if (!entertainmentWindow || nowMs === 0) return 0;
    return Math.max(0, Math.ceil((entertainmentWindow.endsAt - nowMs) / 1000));
  }, [entertainmentWindow, nowMs]);

  // Sisa waktu Swap Gate dihitung langsung dari targetEndAt - nowMs
  const swapRemainingSeconds = useMemo(() => {
    if (!activeSwap || nowMs === 0) return 0;
    return Math.max(0, Math.ceil((activeSwap.targetEndAt - nowMs) / 1000));
  }, [activeSwap, nowMs]);

  const todayKey = useMemo(() => {
    if (nowMs === 0) return '';
    return toLocalDateKey(new Date(nowMs));
  }, [nowMs]);

  const todayLogs = useMemo(() => {
    if (!todayKey) return [];
    return logs.filter((log) => toLocalDateKey(new Date(log.timestamp)) === todayKey);
  }, [logs, todayKey]);

  const todaySwapsCount = useMemo(() => {
    return todayLogs.filter(
      (log) =>
        log.outcome === 'swapped_to_focus' ||
        log.outcome === 'swapped_to_entertainment'
    ).length;
  }, [todayLogs]);

  // Penanda harian ringkas untuk 7 hari terakhir (dari 6 hari lalu hingga hari ini)
  const last7DaysSummary: DailyProgressSummary[] = useMemo(() => {
    if (nowMs === 0) return [];

    const logsByDate = new Map<string, JedaTukarLogEntry[]>();
    for (const log of logs) {
      const key = toLocalDateKey(new Date(log.timestamp));
      const existing = logsByDate.get(key) ?? [];
      existing.push(log);
      logsByDate.set(key, existing);
    }

    const result: DailyProgressSummary[] = [];
    const baseDate = new Date(nowMs);

    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - offset);
      const dateKey = toLocalDateKey(d);
      const dayLogs = logsByDate.get(dateKey) ?? [];

      const swapsCount = dayLogs.filter(
        (l) =>
          l.outcome === 'swapped_to_focus' ||
          l.outcome === 'swapped_to_entertainment'
      ).length;
      const resetsCount = dayLogs.filter((l) => l.outcome === 'slipped_reset').length;

      let status: DayStatus = 'empty';
      if (swapsCount > 0 && resetsCount > 0) {
        status = 'mixed';
      } else if (swapsCount > 0) {
        status = 'swapped';
      } else if (resetsCount > 0) {
        status = 'reset';
      }

      result.push({
        dateKey,
        shortDay: d.toLocaleDateString('id-ID', { weekday: 'short' }),
        dayNumber: String(d.getDate()),
        fullDateLabel: d.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        }),
        isToday: offset === 0,
        status,
        swapsCount,
        resetsCount,
        logs: dayLogs,
      });
    }

    return result;
  }, [logs, nowMs]);

  // Insight jam paling rawan berdasarkan seluruh riwayat log
  const mostVulnerableHourInsight = useMemo(() => {
    if (logs.length === 0) return null;

    const hourCounts: Record<number, number> = {};
    for (const log of logs) {
      const hour = new Date(log.timestamp).getHours();
      hourCounts[hour] = (hourCounts[hour] ?? 0) + 1;
    }

    let peakHour = 0;
    let maxCount = 0;
    for (const [hourStr, count] of Object.entries(hourCounts)) {
      if (count > maxCount) {
        maxCount = count;
        peakHour = Number(hourStr);
      }
    }

    const startLabel = `${String(peakHour).padStart(2, '0')}:00`;
    const endLabel = `${String((peakHour + 1) % 24).padStart(2, '0')}:00`;
    return {
      range: `${startLabel} - ${endLabel}`,
      count: maxCount,
    };
  }, [logs]);

  return {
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
  };
}
