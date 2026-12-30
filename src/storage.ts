import AsyncStorage from '@react-native-async-storage/async-storage';
import { NoteItem, PaletteId, TaskItem } from './models';

const TASKS_KEY = '@hushnote/tasks';
const NOTES_KEY = '@hushnote/notes';
const PALETTE_KEY = '@hushnote/palette';
const SESSIONS_KEY = '@hushnote/focus-sessions';

export const DEFAULT_TASKS: TaskItem[] = [
  { id: 't1', text: 'Finish 20 binomial theorem problems', tag: 'study', done: false, createdAt: new Date().toISOString() },
  { id: 't2', text: 'Review chemistry short notes', tag: 'study', done: true, createdAt: new Date().toISOString() },
  { id: 't3', text: 'Push clean README to GitHub', tag: 'code', done: false, createdAt: new Date().toISOString() },
  { id: 't4', text: 'Drink water & take a 15 min walk', tag: 'life', done: false, createdAt: new Date().toISOString() },
];

export const DEFAULT_NOTES: NoteItem[] = [];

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
