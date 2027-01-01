import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_DOMAINS, DomainItem, EventItem, NoteItem, PaletteId, TaskItem } from './models';

const TASKS_KEY = '@hushnote/tasks';
const NOTES_KEY = '@hushnote/notes';
const PALETTE_KEY = '@hushnote/palette';
const SESSIONS_KEY = '@hushnote/focus-sessions';
const DOMAINS_KEY = '@hushnote/domains';
const CUSTOM_FOCUS_MIN_KEY = '@hushnote/focus-custom-min';
const NOTES_PIN_KEY = '@hushnote/notes-pin';
const EVENTS_KEY = '@hushnote/events';

export const DEFAULT_TASKS: TaskItem[] = [];

export const DEFAULT_NOTES: NoteItem[] = [];

// Lightweight offline hash for local vault PIN storage.
export function hashPin(pin: string): string {
  const salted = `hushnote::v2::${pin}::vault`;
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i += 1) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function loadTasks(): Promise<TaskItem[]> {
  try {
    const raw = await AsyncStorage.getItem(TASKS_KEY);
    return raw ? (JSON.parse(raw) as TaskItem[]) : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

export async function saveTasks(tasks: TaskItem[]): Promise<void> {
  await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks)).catch(() => undefined);
}

export async function loadNotes(): Promise<NoteItem[]> {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    return raw ? (JSON.parse(raw) as NoteItem[]) : DEFAULT_NOTES;
  } catch {
    return DEFAULT_NOTES;
  }
}

export async function saveNotes(notes: NoteItem[]): Promise<void> {
  await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes)).catch(() => undefined);
}

export async function loadDomains(): Promise<DomainItem[]> {
  try {
    const raw = await AsyncStorage.getItem(DOMAINS_KEY);
    if (!raw) return DEFAULT_DOMAINS;
    const parsed = JSON.parse(raw) as DomainItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DOMAINS;
  } catch {
    return DEFAULT_DOMAINS;
  }
}

export async function saveDomains(domains: DomainItem[]): Promise<void> {
  await AsyncStorage.setItem(DOMAINS_KEY, JSON.stringify(domains)).catch(() => undefined);
}

export async function loadPalette(): Promise<PaletteId> {
  try {
    const raw = await AsyncStorage.getItem(PALETTE_KEY);
    if (raw === 'paper' || raw === 'sage' || raw === 'midnight') return raw;
    return 'paper';
  } catch {
    return 'paper';
  }
}

export async function savePalette(id: PaletteId): Promise<void> {
  await AsyncStorage.setItem(PALETTE_KEY, id).catch(() => undefined);
}

export async function loadFocusSessions(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export async function saveFocusSessions(count: number): Promise<void> {
  await AsyncStorage.setItem(SESSIONS_KEY, String(count)).catch(() => undefined);
}

export async function loadCustomFocusMin(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(CUSTOM_FOCUS_MIN_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= 180 ? Math.round(parsed) : 45;
  } catch {
    return 45;
  }
}

export async function saveCustomFocusMin(minutes: number): Promise<void> {
  await AsyncStorage.setItem(CUSTOM_FOCUS_MIN_KEY, String(minutes)).catch(() => undefined);
}

export async function loadNotesPin(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(NOTES_PIN_KEY);
    return raw || null;
  } catch {
    return null;
  }
}

export async function saveNotesPin(hash: string | null): Promise<void> {
  if (!hash) {
    await AsyncStorage.removeItem(NOTES_PIN_KEY).catch(() => undefined);
    return;
  }
  await AsyncStorage.setItem(NOTES_PIN_KEY, hash).catch(() => undefined);
}

export async function loadEvents(): Promise<EventItem[]> {
  try {
    const raw = await AsyncStorage.getItem(EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EventItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveEvents(events: EventItem[]): Promise<void> {
  await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events)).catch(() => undefined);
}
