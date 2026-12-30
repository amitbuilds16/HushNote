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
};

export type NoteItem = {
  id: string;
  title: string;
  body: string;
  tag: TagId;
  updatedAt: string;
  hidden?: boolean;
};

export const DEFAULT_DOMAINS: DomainItem[] = [
  { id: 'study', label: 'Study', colorIdx: 0, builtIn: true },
];

export const getDomainLabel = (domains: DomainItem[], id: TagId): string => {
  const found = domains.find((d) => d.id === id);
  return found ? found.label : id.charAt(0).toUpperCase() + id.slice(1);
};
