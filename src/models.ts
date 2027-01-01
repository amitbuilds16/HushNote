export type TagId = string;
export type TabId = 'tasks' | 'notes' | 'focus';
export type PaletteId = 'paper' | 'sage' | 'midnight';

export type DomainItem = {
  id: TagId;
  label: string;
  colorIdx: number;
  builtIn?: boolean;
};

export type TaskItem = {
  id: string;
  text: string;
  tag: TagId;
  done: boolean;
  createdAt: string;
  reminderAt?: string; // ISO timestamp
  reminderId?: string; // expo-notifications identifier
};

export type NoteItem = {
  id: string;
  title: string;
  body: string;
  tag: TagId;
  updatedAt: string;
  hidden?: boolean;
};

export type NotifyOffset = 0 | 1 | 3 | 7; // days before event (0 = same morning 9 AM)

export type EventItem = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  note?: string;
  colorIdx: number;
  notifyOffsets: NotifyOffset[];
  notificationIds?: string[];
};

export const DEFAULT_DOMAINS: DomainItem[] = [
  { id: 'study', label: 'Study', colorIdx: 0, builtIn: true },
];

export const getDomainLabel = (domains: DomainItem[], id: TagId): string => {
  const found = domains.find((d) => d.id === id);
  return found ? found.label : id.charAt(0).toUpperCase() + id.slice(1);
};
