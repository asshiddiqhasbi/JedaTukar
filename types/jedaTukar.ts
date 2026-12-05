export type TriggerType = 'doom_scrolling' | 'game' | 'pmo' | 'procrastination';

export type LogOutcome =
  | 'swapped_to_focus'
  | 'swapped_to_entertainment'
  | 'slipped_reset';

export type SystemMode = 'focus' | 'entertainment' | 'jam_rawan';

export type DayStatus = 'swapped' | 'reset' | 'mixed' | 'empty';

export interface JedaTukarSettings {
  jamRawanStart: string; // Format "HH:mm", default "21:00"
  jamRawanEnd: string;   // Format "HH:mm", default "01:00"
  entertainmentDurationMinutes: number; // Default 20
}

export interface JedaTukarLogEntry {
  id: string;
  timestamp: string; // ISO string
  trigger: TriggerType | 'slip';
  microAction: string;
  durationMinutes: number;
  outcome: LogOutcome;
}

export interface ActiveEntertainmentWindow {
  endsAt: number; // Unix timestamp in ms
}

export interface ActiveSwapSession {
  trigger: TriggerType;
  microAction: string;
  durationMinutes: number;
  startedAt: number;    // Unix timestamp in ms
  targetEndAt: number;  // Unix timestamp in ms
  confirmed: boolean;   // True setelah konfirmasi 1-klik pasca waktu habis
}

export interface DailyProgressSummary {
  dateKey: string;      // YYYY-MM-DD local date
  shortDay: string;     // Sen, Sel, Rab, dst.
  dayNumber: string;    // Tanggal (1-31)
  fullDateLabel: string;
  isToday: boolean;
  status: DayStatus;
  swapsCount: number;
  resetsCount: number;
  logs: JedaTukarLogEntry[];
}

export const TRIGGER_LABELS: Record<TriggerType | 'slip', string> = {
  doom_scrolling: 'Doom Scrolling',
  game: 'Main Game',
  pmo: 'Pemicu PMO',
  procrastination: 'Malas Mulai Tugas',
  slip: 'Terpeleset (Reset)',
};

export const OUTCOME_LABELS: Record<LogOutcome, string> = {
  swapped_to_focus: 'Lanjut Fokus',
  swapped_to_entertainment: 'Jendela Hiburan',
  slipped_reset: 'Reset Netral',
};

export const DAY_STATUS_LABELS: Record<DayStatus, string> = {
  swapped: 'Tukar Tercatat',
  reset: 'Catatan Reset',
  mixed: 'Campuran (Reset + Tukar)',
  empty: 'Tanpa Aktivitas',
};

export const PRESET_MICRO_ACTIONS: { label: string; minutes: number }[] = [
  { label: 'Kerjakan 1 sub-tugas 10 menit', minutes: 10 },
  { label: 'Gerak fisik atau push-up 5 menit', minutes: 5 },
  { label: 'Baca materi atau buku 5 menit', minutes: 5 },
  { label: 'Jauhkan HP dan minum air 5 menit', minutes: 5 },
];
